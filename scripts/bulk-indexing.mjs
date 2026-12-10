#!/usr/bin/env node
/**
 * Google Search Console sitemap submission and URL Inspection CLI
 * 
 * Supports:
 *  1. Canonical sitemap URLs with language filtering
 *  2. Service Account (service_account.json) or OAuth 2.0 (oauth_credentials.json)
 *  3. Search Console sitemap submission
 *  4. Google Search Console URL Inspection API (Index verdicts & crawl dates)
 *  5. Quota monitoring & detailed reporting
 * 
 * Zero external dependencies (uses Node.js native fetch, http, and crypto).
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_BASE_URL = 'https://www.reflextry.com';
const DEFAULT_PROPERTY = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || 'sc-domain:reflextry.com';
const INSPECTION_API_ENDPOINT = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const OAUTH_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

const TOKEN_CACHE_FILE = path.join(ROOT_DIR, '.google-token.json');

const SCOPES = [
  'https://www.googleapis.com/auth/webmasters',
  'https://www.googleapis.com/auth/webmasters.readonly',
];

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', region: 'Global', isDefault: true },
  { code: 'es', name: 'Spanish', region: 'Spain & Latin America' },
  { code: 'pt', name: 'Portuguese', region: 'Brazil & Portugal' },
  { code: 'de', name: 'German', region: 'Germany' },
  { code: 'fr', name: 'French', region: 'France' },
  { code: 'ja', name: 'Japanese', region: 'Japan' },
  { code: 'ko', name: 'Korean', region: 'South Korea' },
  { code: 'ru', name: 'Russian', region: 'Russia' },
  { code: 'it', name: 'Italian', region: 'Italy' },
  { code: 'pl', name: 'Polish', region: 'Poland' },
  { code: 'tr', name: 'Turkish', region: 'Turkey' },
  { code: 'id', name: 'Indonesian', region: 'Indonesia' },
  { code: 'vi', name: 'Vietnamese', region: 'Vietnam' },
  { code: 'zh-CN', name: 'Simplified Chinese', region: 'China' },
  { code: 'zh-TW', name: 'Traditional Chinese', region: 'Taiwan' },
  { code: 'nl', name: 'Dutch', region: 'Netherlands' },
];

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
};

function log(msg, color = '') {
  console.log(`${color}${msg}${colors.reset}`);
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  const options = {
    action: 'inspect',
    type: 'URL_UPDATED',
    lang: null, // e.g. 'es' or 'en,es' or 'all'
    keyPath: null,
    sitemap: null,
    file: null,
    url: null,
    siteUrl: null,
    limit: 200,
    offset: 0,
    delay: 250,
    concurrency: 20,
    resume: null,
    dryRun: false,
    authMode: 'auto',
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h' || arg === 'help') {
      options.help = true;
    } else if (arg === 'languages' || arg === 'langs' || arg === '--list-languages') {
      options.action = 'languages';
    } else if (arg === 'performance') {
      options.action = 'performance';
    } else if (arg === 'sites') {
      options.action = 'sites';
    } else if (arg === 'sitemap-submit') {
      options.action = 'sitemap-submit';
    } else if (arg === 'submit' || arg === 'publish') {
      options.action = 'submit';
      options.type = 'URL_UPDATED';
    } else if (arg === 'delete' || arg === 'remove') {
      options.action = 'delete';
      options.type = 'URL_DELETED';
    } else if (arg === 'inspect') {
      options.action = 'inspect';
    } else if (arg === 'status') {
      options.action = 'status';
    } else if (arg.startsWith('--lang=')) {
      options.lang = arg.split('=')[1];
    } else if (arg === '--lang' || arg === '-l') {
      options.lang = args[++i];
    } else if (arg === '--oauth') {
      options.authMode = 'oauth';
    } else if (arg === '--service-account') {
      options.authMode = 'service-account';
    } else if (arg.startsWith('--action=')) {
      options.action = arg.split('=')[1];
    } else if (arg === '--action') {
      options.action = args[++i];
    } else if (arg.startsWith('--key=')) {
      options.keyPath = arg.split('=')[1];
    } else if (arg === '--key') {
      options.keyPath = args[++i];
    } else if (arg.startsWith('--sitemap=')) {
      options.sitemap = arg.split('=')[1];
    } else if (arg === '--sitemap') {
      options.sitemap = args[++i];
    } else if (arg.startsWith('--file=')) {
      options.file = arg.split('=')[1];
    } else if (arg === '--file') {
      options.file = args[++i];
    } else if (arg.startsWith('--url=')) {
      options.url = arg.split('=')[1];
    } else if (arg === '--url') {
      options.url = args[++i];
    } else if (arg.startsWith('--site-url=')) {
      options.siteUrl = arg.split('=')[1];
    } else if (arg === '--site-url') {
      options.siteUrl = args[++i];
    } else if (arg.startsWith('--limit=')) {
      options.limit = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--limit') {
      options.limit = parseInt(args[++i], 10);
    } else if (arg.startsWith('--offset=')) {
      options.offset = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--offset') {
      options.offset = parseInt(args[++i], 10);
    } else if (arg.startsWith('--delay=')) {
      options.delay = parseInt(arg.split('=')[1], 10);
    } else if (arg === '--delay') {
      options.delay = parseInt(args[++i], 10);
    } else if (arg === '--concurrency') {
      options.concurrency = Number(args[++i]);
    } else if (arg === '--resume') {
      options.resume = args[++i];
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    }
  }

  return options;
}

function printHelp() {
  console.log(`Google Search Console CLI

Usage: node scripts/bulk-indexing.mjs <action> [options]

Actions:
  inspect          Inspect Google's stored indexing status (default; does not request indexing)
  sitemap-submit   Submit the public sitemap through the Search Console API
  sites            List accessible Search Console properties
  performance      Save page and query metrics for the last 28 complete days
  languages        Count published canonical URLs by locale in the sitemap

Options:
  --sitemap <URL or local XML file>  Source of canonical URLs (default: production sitemap)
  --lang <code,codes or all>        Filter sitemap URLs by locale
  --url <URL>                      Inspect a single URL
  --file <path>                    Inspect URLs from a text file
  --site-url <property>            Verified property, e.g. sc-domain:reflextry.com
  --key <path>                     Service account credentials
  --limit <count> --offset <count> --delay <milliseconds>
  --concurrency <1-100>            Bounded inspection workers (default 20)
  --resume <report.json>           Skip URLs successfully inspected in a saved report
  --dry-run                       Preview without authentication or API writes

Examples:
  node scripts/bulk-indexing.mjs sitemap-submit --dry-run
  node scripts/bulk-indexing.mjs inspect --lang es --limit 20
  node scripts/bulk-indexing.mjs languages

Google's Indexing API is restricted to JobPosting and livestream BroadcastEvent pages.
Reflextry games, tools and articles use sitemap submission instead.
`);
}

function filterSitemapUrls(urls, langFilter) {
  if (!langFilter || langFilter === 'all') return urls;
  const requested = langFilter.split(',').map(code => code.trim().toLowerCase());
  const valid = new Set(SUPPORTED_LANGUAGES.map(lang => lang.code.toLowerCase()));
  if (requested.some(code => !valid.has(code))) throw new Error(`Invalid language filter: ${langFilter}`);
  return urls.filter(url => {
    const prefix = new URL(url).pathname.split('/')[1].toLowerCase();
    const locale = valid.has(prefix) ? prefix : 'en';
    return requested.includes(locale);
  });
}

async function printLanguagesTable(source) {
  const urls = await parseSitemap(source);
  console.log('Published canonical URLs from ' + source);
  for (const lang of SUPPORTED_LANGUAGES) {
    console.log(`${lang.code.padEnd(6)} ${lang.name.padEnd(22)} ${filterSitemapUrls(urls, lang.code).length}`);
  }
  console.log(`Total: ${urls.length}`);
}

/**
 * Service Account Loader
 */
function loadServiceAccount(customPath) {
  const possiblePaths = [
    customPath,
    process.env.GOOGLE_APPLICATION_CREDENTIALS,
    path.join(ROOT_DIR, 'service_account.json'),
    path.join(ROOT_DIR, 'google-credentials.json'),
    path.join(ROOT_DIR, 'config', 'service_account.json'),
  ].filter(Boolean);

  for (const candidate of possiblePaths) {
    if (fs.existsSync(candidate)) {
      try {
        const raw = fs.readFileSync(candidate, 'utf-8');
        const json = JSON.parse(raw);
        if (json.type === 'service_account' && json.client_email && json.private_key) {
          return { key: json, path: candidate };
        }
      } catch {
        // ignore
      }
    }
  }

  return null;
}

/**
 * OAuth Credentials Loader
 */
function loadOAuthCredentials() {
  const candidates = [
    path.join(ROOT_DIR, 'oauth_credentials.json'),
    path.join(ROOT_DIR, 'client_secret.json'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      try {
        const raw = fs.readFileSync(candidate, 'utf-8');
        const json = JSON.parse(raw);
        const creds = json.web || json.installed || json;
        if (creds.client_id && creds.client_secret) {
          return { creds, path: candidate };
        }
      } catch {
        // ignore
      }
    }
  }

  return null;
}

async function getServiceAccountAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: serviceAccount.client_email,
    scope: SCOPES.join(' '),
    aud: OAUTH_TOKEN_URL,
    exp: now + 3600,
    iat: now,
  };

  const base64Url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const unsignedToken = `${base64Url(header)}.${base64Url(claimSet)}`;

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedToken);
  signer.end();
  const signature = signer.sign(serviceAccount.private_key, 'base64url');
  const jwt = `${unsignedToken}.${signature}`;

  const res = await fetch(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Google OAuth token request failed (${res.status} ${res.statusText}):\n${errorText}`);
  }

  const tokenData = await res.json();
  return tokenData.access_token;
}

async function getOAuthAccessToken(oauthCreds) {
  const clientId = oauthCreds.client_id;
  const clientSecret = oauthCreds.client_secret;

  if (fs.existsSync(TOKEN_CACHE_FILE)) {
    try {
      const cached = JSON.parse(fs.readFileSync(TOKEN_CACHE_FILE, 'utf-8'));
      const now = Date.now();
      if (cached.access_token && cached.expires_at && cached.expires_at > now + 60000) {
        return cached.access_token;
      }
      if (cached.refresh_token) {
        log('Refreshing expired OAuth access token...', colors.dim);
        const refreshRes = await fetch(OAUTH_TOKEN_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: cached.refresh_token,
            grant_type: 'refresh_token',
          }),
        });

        if (refreshRes.ok) {
          const freshData = await refreshRes.json();
          const updatedCache = {
            ...cached,
            access_token: freshData.access_token,
            expires_at: Date.now() + (freshData.expires_in || 3600) * 1000,
          };
          fs.writeFileSync(TOKEN_CACHE_FILE, JSON.stringify(updatedCache, null, 2));
          log('✔ Access token refreshed!', colors.green);
          return freshData.access_token;
        }
      }
    } catch {
      // cache invalid
    }
  }

  const port = 8085;
  const redirectUri = `http://localhost:${port}/callback`;

  return new Promise((resolve, reject) => {
    let resolved = false;

    const server = http.createServer(async (req, res) => {
      try {
        const reqUrl = new URL(req.url, `http://localhost:${port}`);
        if (reqUrl.pathname !== '/callback') {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const code = reqUrl.searchParams.get('code');
        const error = reqUrl.searchParams.get('error');

        if (error) {
          res.writeHead(400, { 'Content-Type': 'text/html' });
          res.end(`<h2>Authentication Failed</h2><p>${error}</p>`);
          server.close();
          resolved = true;
          reject(new Error(`OAuth denied: ${error}`));
          return;
        }

        if (code) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(`
            <html>
              <body style="font-family: sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #10b981;">✔ Authentication Successful!</h2>
                <p>Google Search Console & Indexing API authorized.</p>
                <p style="color: #6b7280;">You can close this tab and return to your terminal.</p>
              </body>
            </html>
          `);
          server.close();
          resolved = true;

          const tokenRes = await fetch(OAUTH_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              code,
              client_id: clientId,
              client_secret: clientSecret,
              redirect_uri: redirectUri,
              grant_type: 'authorization_code',
            }),
          });

          if (!tokenRes.ok) {
            const errBody = await tokenRes.text();
            reject(new Error(`Token exchange failed (${tokenRes.status}): ${errBody}`));
            return;
          }

          const tokenData = await tokenRes.json();
          const cacheData = {
            access_token: tokenData.access_token,
            refresh_token: tokenData.refresh_token,
            expires_at: Date.now() + (tokenData.expires_in || 3600) * 1000,
          };
          fs.writeFileSync(TOKEN_CACHE_FILE, JSON.stringify(cacheData, null, 2));
          resolve(tokenData.access_token);
        }
      } catch (err) {
        if (!resolved) {
          resolved = true;
          server.close();
          reject(err);
        }
      }
    });

    server.listen(port, () => {
      const authUrl = new URL(OAUTH_AUTH_URL);
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', SCOPES.join(' '));
      authUrl.searchParams.set('access_type', 'offline');
      authUrl.searchParams.set('prompt', 'consent');

      log(`\n======================================================`, colors.yellow);
      log(`🔑 ONE-TIME GOOGLE SIGN-IN REQUIRED`, colors.yellow + colors.bright);
      log(`======================================================`, colors.yellow);
      log(`1. Click or open this link in your browser:`, colors.cyan);
      console.log(`\n${authUrl.toString()}\n`);
      log(`2. Sign in with the Google Account that OWNS https://www.reflextry.com`, colors.green);
      log(`3. Grant permissions. You will be redirected back automatically.\n`, colors.dim);
      log(`Waiting for browser sign-in on http://localhost:${port}/callback...`, colors.dim);
    });

    server.on('error', (err) => {
      if (!resolved) {
        resolved = true;
        reject(new Error(`Local server failed on port ${port}: ${err.message}`));
      }
    });
  });
}

async function getAuthToken(options) {
  const sa = loadServiceAccount(options.keyPath);
  const oauth = loadOAuthCredentials();

  if (options.authMode === 'service-account') {
    if (!sa) throw new Error('No service_account.json found.');
    log(`• Authenticating via Service Account (${sa.key.client_email})`, colors.blue);
    return getServiceAccountAccessToken(sa.key);
  }

  if (options.authMode === 'oauth') {
    if (!oauth) throw new Error('No oauth_credentials.json found.');
    log(`• Authenticating via OAuth 2.0 User Credentials`, colors.blue);
    return getOAuthAccessToken(oauth.creds);
  }

  // Auto: Prefer Service Account if service_account.json exists
  if (sa) {
    log(`• Using Service Account authentication (${sa.key.client_email})`, colors.blue);
    return getServiceAccountAccessToken(sa.key);
  }

  if (oauth) {
    log(`• Using OAuth 2.0 authentication (${oauth.path})`, colors.blue);
    return getOAuthAccessToken(oauth.creds);
  }

  throw new Error(`No credentials found! Put service_account.json or oauth_credentials.json in the project root.`);
}

async function parseSitemap(source) {
  let xmlContent = '';
  if (source.startsWith('http://') || source.startsWith('https://')) {
    log(`Fetching sitemap from: ${source}...`, colors.dim);
    const res = await fetch(source, { headers: { 'User-Agent': 'ReflexTry-BulkIndexing/1.0' } });
    if (!res.ok) throw new Error(`Failed to fetch sitemap: ${res.status}`);
    xmlContent = await res.text();
  } else {
    const localPath = path.isAbsolute(source) ? source : path.join(ROOT_DIR, source);
    if (!fs.existsSync(localPath)) throw new Error(`Local sitemap not found: ${localPath}`);
    xmlContent = fs.readFileSync(localPath, 'utf-8');
  }

  if (xmlContent.includes('<sitemapindex')) {
    const subSitemaps = [...xmlContent.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map(m => m[1]);
    const allUrls = [];
    for (const sub of subSitemaps) {
      const urls = await parseSitemap(sub);
      allUrls.push(...urls);
    }
    return [...new Set(allUrls)];
  }

  const matches = [...xmlContent.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
  return [...new Set(matches.map(m => m[1].trim()))];
}

function loadUrlsFromFile(filePath) {
  const resolved = path.isAbsolute(filePath) ? filePath : path.join(ROOT_DIR, filePath);
  if (!fs.existsSync(resolved)) throw new Error(`File does not exist: ${resolved}`);
  return fs.readFileSync(resolved, 'utf-8')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith('#'));
}

async function inspectUrlInSearchConsole(inspectionUrl, siteUrl, accessToken) {
  const res = await fetch(INSPECTION_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ inspectionUrl, siteUrl }),
    signal: AbortSignal.timeout(60000),
  });

  const bodyText = await res.text();
  let json = {};
  try { json = JSON.parse(bodyText); } catch { /* ignore */ }

  return { status: res.status, ok: res.ok, data: json, raw: bodyText };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  const options = parseCliArgs();

  if (options.help) {
    printHelp();
    return;
  }

  if (options.action === 'languages') {
    await printLanguagesTable(options.sitemap || `${DEFAULT_BASE_URL}/sitemap.xml`);
    return;
  }

  if (options.action === 'performance') {
    const site = options.siteUrl || DEFAULT_PROPERTY;
    const end = new Date();
    end.setUTCDate(end.getUTCDate() - 3); // Allow for Search Console processing latency.
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 27);
    const range = { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
    if (options.dryRun) { console.log(JSON.stringify({ site, ...range })); return; }
    const accessToken = await getAuthToken(options);
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
    const report = { site, ...range, searchType: 'web', dataState: 'final' };
    for (const dimension of ['page', 'query']) {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...range, dimensions: [dimension], type: 'web', dataState: 'final', rowLimit: 25000 }),
      });
      if (!response.ok) throw new Error(`Search analytics failed (${response.status}): ${await response.text()}`);
      report[dimension] = (await response.json()).rows || [];
      console.log(`${dimension}: ${report[dimension].length} rows`);
    }
    const dir = path.join(ROOT_DIR, 'reports');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `search-performance-${range.endDate}.json`);
    fs.writeFileSync(file, JSON.stringify(report, null, 2));
    console.log(`Performance report saved: ${file}`);
    return;
  }

  if (options.action === 'sites') {
    if (options.dryRun) { console.log('DRY-RUN: list accessible Search Console properties'); return; }
    const accessToken = await getAuthToken(options);
    const response = await fetch('https://www.googleapis.com/webmasters/v3/sites', { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!response.ok) throw new Error(`Could not list properties (${response.status}): ${await response.text()}`);
    console.log(JSON.stringify(await response.json(), null, 2));
    return;
  }

  if (['submit', 'delete', 'status'].includes(options.action)) {
    throw new Error('The Indexing API does not support Reflextry games or articles. Use sitemap-submit for discovery or inspect for stored indexing status.');
  }
  if (!['inspect', 'sitemap-submit'].includes(options.action)) throw new Error('Unknown action: ' + options.action);
  if (!Number.isInteger(options.limit) || options.limit < 1 || !Number.isInteger(options.offset) || options.offset < 0
      || !Number.isFinite(options.delay) || options.delay < 0 || !Number.isInteger(options.concurrency) || options.concurrency < 1 || options.concurrency > 100) throw new Error('Invalid limit, offset or delay');

  if (options.action === 'sitemap-submit') {
    const feed = options.sitemap || `${DEFAULT_BASE_URL}/sitemap.xml`;
    const site = options.siteUrl || DEFAULT_PROPERTY;
    if (!/^https?:\/\//.test(feed)) throw new Error('Sitemap submission requires a public HTTP(S) URL');
    if (options.dryRun) {
      console.log(`DRY-RUN: submit ${feed} to ${site}; no authentication or requests performed.`);
      return;
    }
    const accessToken = await getAuthToken(options);
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(feed)}`;
    const response = await fetch(endpoint, { method: 'PUT', headers: { Authorization: `Bearer ${accessToken}` } });
    if (!response.ok) throw new Error(`Sitemap submission failed (${response.status}): ${await response.text()}`);
    console.log(`Sitemap submitted: ${feed}. Google decides when to crawl and index each URL.`);
    return;
  }

  log(`\n======================================================`, colors.bright);
  log(`🚀 GOOGLE SEARCH CONSOLE CLI`, colors.cyan + colors.bright);
  log(`======================================================\n`, colors.bright);

  // 1. Gather URLs
  let urls = [];

  if (options.url) {
    urls = [options.url];
    log(`• Source: Single URL (${options.url})`, colors.blue);
  } else if (options.file) {
    urls = loadUrlsFromFile(options.file);
    log(`• Source: File [${options.file}] (${urls.length} URLs loaded)`, colors.blue);
  } else if (options.sitemap) {
    urls = await parseSitemap(options.sitemap);
    log(`• Source: Sitemap [${options.sitemap}] (${urls.length} URLs loaded)`, colors.blue);
  } else {
    const source = `${DEFAULT_BASE_URL}/sitemap.xml`;
    urls = await parseSitemap(source);
    log(`• Source: Canonical sitemap (${urls.length} URLs)`, colors.blue);
  }
  urls = filterSitemapUrls(urls, options.lang);

  if (urls.length === 0) {
    log(`❌ No URLs found to process.`, colors.red);
    process.exit(1);
  }

  const originalCount = urls.length;
  if (options.offset > 0) urls = urls.slice(options.offset);
  if (urls.length > options.limit) urls = urls.slice(0, options.limit);

  log(`• Action:             ${options.action.toUpperCase()}`, colors.magenta);
  log(`• Processing:         ${urls.length} URLs (total pool: ${originalCount}, limit=${options.limit}, offset=${options.offset})`, colors.dim);
  log('• URL Inspection reports Google’s stored index state; it does not request a crawl.', colors.dim);

  if (options.dryRun) {
    log(`• MODE:               DRY-RUN (Simulating only - no requests sent)\n`, colors.yellow + colors.bright);
  } else {
    log(`• Request delay:      ${options.delay}ms\n`, colors.dim);
  }

  if (options.dryRun) {
    log('--- Planned URLs (no authentication or API requests) ---', colors.cyan);
    urls.forEach(url => console.log(url));
    return;
  }

  const accessToken = await getAuthToken(options);

  // 3. Execute; persisted successes can be resumed without spending inspection quota twice.
  const requestedUrls = new Set(urls);
  const results = options.resume
    ? JSON.parse(fs.readFileSync(path.resolve(options.resume), 'utf8')).results.filter(item => item.success && requestedUrls.has(item.url))
    : [];
  const completedUrls = new Set(results.map(item => item.url));
  urls = urls.filter(url => !completedUrls.has(url));
  const plannedTotal = urls.length + results.length;
  let successCount = results.length;
  let failCount = 0;
  const siteUrl = options.siteUrl || DEFAULT_PROPERTY;

  const reportsDir = path.join(ROOT_DIR, 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportPath = path.join(reportsDir, `indexing-report-${timestamp}.json`);
  function saveReport() {
    fs.writeFileSync(reportPath, JSON.stringify({
      timestamp: new Date().toISOString(), action: options.action,
      languages: options.lang || 'all', total: plannedTotal,
      completed: results.length, success: successCount, failed: failCount, results,
    }, null, 2));
  }
  let cursor = 0;
  let quotaExhausted = false;
  let nextStart = Date.now();
  async function worker() {
    while (cursor < urls.length && !quotaExhausted) {
      const i = cursor++;
      // At most 8 starts/second across workers, below the 600 requests/minute quota.
      const start = Math.max(Date.now(), nextStart);
      nextStart = start + Math.max(125, options.delay);
      await sleep(Math.max(0, start - Date.now()));
      await inspectOne(i);
    }
  }
  async function inspectOne(i) {
    const url = urls[i];
    const indexTag = `[${i + 1}/${urls.length}]`;

    try {
      if (options.action === 'inspect') {
        const res = await inspectUrlInSearchConsole(url, siteUrl, accessToken);
        if (res.ok) {
          successCount++;
          const idx = res.data?.inspectionResult?.indexStatusResult || {};
          const verdict = idx.verdict || 'UNKNOWN';
          const coverage = idx.coverageState || 'No coverage state';
          const lastCrawl = idx.lastCrawlTime ? new Date(idx.lastCrawlTime).toLocaleDateString() : 'Never';

          const verdictColor = verdict === 'PASS' ? colors.green : colors.yellow;
          log(`${indexTag} ${verdictColor}[${verdict}]${colors.reset} ${url}`, colors.bright);
          log(`    Status: "${coverage}" | Last Crawl: ${lastCrawl}`, colors.dim);
          results.push({ url, action: 'INSPECT', status: res.status, success: true, verdict, coverage, lastCrawl, indexStatus: idx });
        } else {
          failCount++;
          const errMsg = res.data?.error?.message || res.raw;
          if (res.status === 429) quotaExhausted = true;
          log(`${indexTag} ✘ Inspect failed for ${url} -> ${errMsg}`, colors.red);
          results.push({ url, action: 'INSPECT', status: res.status, success: false, error: errMsg });
        }
      }

    } catch (err) {
      failCount++;
      log(`${indexTag} ✘ Error on ${url}: ${err.message}`, colors.red);
      results.push({ url, action: options.action, success: false, error: err.message });
    }
    saveReport();
  }

  await Promise.all(Array.from({ length: Math.min(options.concurrency, urls.length) }, worker));
  saveReport();
  if (quotaExhausted) log(`Quota reached. Resume the saved report after quota resets: ${reportPath}`, colors.yellow);

  log(`\n================== SUMMARY ==================`, colors.bright);
  log(`Total URLs Processed: ${results.length}`);
  log(`Successful:           ${successCount}`, colors.green);
  log(`Failed:               ${failCount}`, failCount > 0 ? colors.red : colors.dim);
  log(`Detailed Report:      ${reportPath}`, colors.cyan);
  log(`=============================================\n`, colors.bright);
  if (failCount) process.exitCode = 1;
}

main().catch(err => {
  log(`Fatal error: ${err.message}`, colors.red);
  process.exit(1);
});
