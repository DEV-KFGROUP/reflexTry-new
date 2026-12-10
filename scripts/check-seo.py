#!/usr/bin/env python3
"""Check rendered SEO contracts against a running production server.
Usage: python3 scripts/check-seo.py http://localhost:3100
Only fetches public sitemap pages and explicit public regression probes.
"""
import concurrent.futures
import json
import datetime
import pathlib
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3100').rstrip('/')
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
XHTML = '{http://www.w3.org/1999/xhtml}'
LOCALES = {'en', 'es', 'pt', 'de', 'fr', 'ja', 'ko', 'ru', 'it', 'pl', 'tr', 'id', 'vi', 'zh-CN', 'zh-TW', 'nl'}

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ''
        self.h1 = 0
        self.canonicals = []
        self.links = []
        self.languages = {}
        self.html_lang = None
        self.robots = []
        self.descriptions = []
        self.text = []
        self.schemas = []
        self.hidden = 0
        self.in_title = False
        self.in_schema = False
        self.schema = ''
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'a' and a.get('href'): self.links.append(a['href'])
        if tag == 'html': self.html_lang = a.get('lang')
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.in_title = True
        if tag in ('script', 'style'): self.hidden += 1
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_schema = True
            self.schema = ''
        if tag == 'link' and a.get('rel') == 'canonical': self.canonicals.append(a.get('href'))
        if tag == 'link' and a.get('hreflang'): self.languages[a['hreflang']] = a.get('href')
        if tag == 'meta' and a.get('name') in ('robots', 'googlebot'): self.robots.append(a.get('content', ''))
        if tag == 'meta' and a.get('name') == 'description': self.descriptions.append(a.get('content', ''))
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        if tag in ('script', 'style'): self.hidden = max(0, self.hidden - 1)
        if tag == 'script' and self.in_schema:
            self.schemas.append(json.loads(self.schema))
            self.in_schema = False
    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.in_schema: self.schema += data
        if not self.hidden: self.text.append(data)

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl): return None

opener = urllib.request.build_opener(NoRedirect)
def fetch(path):
    try: response = opener.open(BASE + path, timeout=30)
    except urllib.error.HTTPError as error: response = error
    return response.code, response.headers, response.read().decode('utf-8')

failures = []
def check(condition, message):
    if not condition: failures.append(message)

status, _, xml = fetch('/sitemap.xml')
check(status == 200, 'sitemap must return 200')
root = ET.fromstring(xml)
entries = root.findall(NS + 'url')
urls = [entry.find(NS + 'loc').text for entry in entries]
check(len(urls) == len(set(urls)), 'duplicate sitemap URLs')
check(bool(urls), 'sitemap must contain public URLs')
url_set = {url.rstrip('/') for url in urls}
sitemap_languages = {}
for entry, url in zip(entries, urls):
    sitemap_languages[url] = {link.attrib['hreflang']: link.attrib['href']
                             for link in entry.findall(XHTML + 'link')}
    for alternate in sitemap_languages[url].values():
        check(alternate.rstrip('/') in url_set, f'{url}: hreflang target missing from sitemap: {alternate}')
    lastmod = entry.find(NS + 'lastmod')
    if '/blog/' not in url:
        check(lastmod is None, 'unverified non-blog lastmod: ' + url)
    if lastmod is not None:
        try:
            date = datetime.datetime.fromisoformat(lastmod.text.replace('Z', '+00:00'))
            if date.tzinfo is None: date = date.replace(tzinfo=datetime.timezone.utc)
            check(date <= datetime.datetime.now(datetime.timezone.utc), 'future lastmod: ' + url)
        except ValueError:
            check(False, 'invalid lastmod: ' + url)

def inspect(url):
    path = urllib.parse.urlsplit(url).path or '/'
    page = Page()
    try:
        status, headers, body = fetch(path)
        page.feed(body)
        return url, path, status, headers, page, None
    except Exception as error:
        return url, path, 0, {}, page, str(error)

with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    pages = list(pool.map(inspect, urls))
for url, path, status, headers, page, error in pages:
    if error:
        check(False, f'{path}: {error}')
        continue
    first_segment = path.split('/')[1]
    expected_locale = first_segment if first_segment in LOCALES else 'en'
    check(page.html_lang == expected_locale, f'{path}: HTML language {page.html_lang}, expected {expected_locale}')
    check('text/html' in headers.get('Content-Type', ''), f'{path}: response is not HTML')
    check('noindex' not in headers.get('X-Robots-Tag', '').lower(), f'{path}: noindex HTTP header')
    check(status == 200, f'{path}: HTTP {status}')
    check(page.h1 == 1, f'{path}: {page.h1} H1 elements')
    check(bool(page.title) and 'Reflextry' in page.title and page.title.count('| Reflextry') <= 1, f'{path}: missing title or repeated brand')
    check(len(page.descriptions) == 1 and bool(page.descriptions[0]), f'{path}: missing/duplicate description')
    check(len(page.canonicals) == 1 and page.canonicals[0].rstrip('/') == url.rstrip('/'), f'{path}: incorrect canonical {page.canonicals}')
    check(not any('noindex' in r.lower() or r.strip().lower() == 'none' for r in page.robots), f'{path}: sitemap contains noindex page')
    expected_languages = sitemap_languages[url]
    if expected_languages:
        check(page.languages == expected_languages, f'{path}: HTML/sitemap hreflang mismatch')
    else:
        check(set(page.languages) <= {'en', 'x-default'}, f'{path}: unexpected translated hreflang')
    for alternate in page.languages.values():
        check(alternate.rstrip('/') in url_set, f'{path}: hreflang target outside sitemap: {alternate}')
    visible = ' '.join(' '.join(page.text).split())
    for schema in page.schemas:
        if schema.get('@type') == 'FAQPage' and path in ('/', '/tools'):
            for question in schema['mainEntity']:
                for content in [question['name'], question['acceptedAnswer']['text']]:
                    check(' '.join(content.split()) in visible, f'{path}: FAQ markup not visible: {content[:60]}')

# All published URLs must be reachable through ordinary anchors from the homepage.
def normalized_url(url):
    parts = urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path.rstrip('/'), '', ''))

graph = {}
internal_unknown = set()
site_origin = urllib.parse.urlsplit(urls[0]).netloc
for url, path, status, headers, page, error in pages:
    linked = set()
    for href in page.links:
        target = normalized_url(urllib.parse.urljoin(url, href))
        parts = urllib.parse.urlsplit(target)
        if parts.scheme not in ('http', 'https') or parts.netloc != site_origin:
            continue
        if target in url_set:
            linked.add(target)
        elif not parts.path.startswith(('/api/', '/_next/')) and '.' not in parts.path.split('/')[-1]:
            internal_unknown.add(parts.path or '/')
    graph[normalized_url(url)] = linked
    for alternate in sitemap_languages[url].values():
        check(normalized_url(alternate) in linked, f'{path}: translation missing a crawlable body link: {alternate}')

site_scheme = urllib.parse.urlsplit(urls[0]).scheme
home = urllib.parse.urlunsplit((site_scheme, site_origin, '', '', ''))
reachable = {home}
frontier = [home]
while frontier:
    current = frontier.pop()
    for target in graph.get(current, set()) - reachable:
        reachable.add(target)
        frontier.append(target)
for missing in sorted(url_set - reachable):
    check(False, 'orphan sitemap URL: ' + missing)
for target in sorted(internal_unknown):
    status, _, _ = fetch(target)
    check(status < 400, f'broken internal link: {target} returns {status}')

# Explicit locale URLs must preserve published translations and consolidate fallbacks.
for language in sorted(LOCALES):
    for path in ['', '/reflex/reaction', '/about']:
        probe = '/' + language + path
        status, headers, _ = fetch(probe + '?audit=1')
        published = any(urllib.parse.urlsplit(url).path.rstrip('/') == probe for url in urls)
        if language != 'en' and published:
            check(status == 200, f'{probe}: published translation must return 200')
        else:
            target = urllib.parse.urlsplit(headers.get('Location', ''))
            check(status == 308 and target.path == (path or '/') and target.query == 'audit=1', f'{probe}: wrong canonical redirect')
for source, destination in [
    ('/blog/how-why-we-score-reflextry-tests', '/blog/how-we-score-reflextry-tests'),
    ('/memory/memory/chimp-test', '/memory/chimp-test'),
]:
    status, headers, _ = fetch(source + '?audit=1')
    target = urllib.parse.urlsplit(headers.get('Location', ''))
    check(status == 308 and target.path == destination and target.query == 'audit=1', source + ': historical typo redirect failed')

status, _, _ = fetch('/seo-regression-nonexistent-page')
check(status == 404, 'unknown URL must be 404')
for path in ['/llms.txt', '/llms-full.txt', '/ai.txt']:
    status, headers, body = fetch(path)
    check(status == 200 and 'text/plain' in headers.get('Content-Type', ''), path + ': invalid discovery response')
    check('1,450,000' not in body and '1.45M' not in body and 'Farnsworth' not in body, path + ': stale claims')
check('1,450,000' not in fetch('/')[2], 'homepage retains unsupported global data')

report = {
    'base': BASE,
    'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'sitemapPages': len(urls),
    'reachablePages': len(reachable & url_set),
    'failures': failures,
    'pages': [{'url': url, 'status': status, 'title': page.title, 'language': page.html_lang,
               'h1Count': page.h1, 'canonical': page.canonicals, 'links': page.links, 'error': error}
              for url, path, status, headers, page, error in pages],
}
if len(sys.argv) > 2:
    pathlib.Path(sys.argv[2]).write_text(json.dumps(report, indent=2, ensure_ascii=False))
if failures:
    print('\n'.join(failures[:80]))
    print(f'FAIL: {len(failures)} issues across {len(urls)} sitemap pages.')
    sys.exit(1)
print(f'PASS: {len(urls)} sitemap pages; metadata, headings, languages, reciprocal hreflang, schema, redirects, discovery files, indexing and 404 checks.')
