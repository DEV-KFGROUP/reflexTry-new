import { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/base-url';

const BASE_URL = getBaseUrl();

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                // Allow all public pages, CSS/JS chunks, images, and Next.js rendering payloads
                // so Googlebot Smartphone (WRS) renders every mobile page with zero blocked resources.
                allow: [
                    '/',
                    '/_next/static/',
                    '/_next/image',
                ],
                disallow: [
                    '/api/',      // API endpoints (private)
                    '/admin/',    // Admin routes (if any)
                ],
            },
            {
                // AI / LLM crawlers — explicit allow for maximum discoverability
                userAgent: [
                    'GPTBot',
                    'ChatGPT-User',
                    'Google-Extended',
                    'PerplexityBot',
                    'anthropic-ai',
                    'ClaudeBot',
                    'Cohere-AI',
                    'Applebot-Extended',
                    'YouBot',
                    'CCBot',
                ],
                allow: [
                    '/',
                    '/_next/static/',
                    '/_next/image',
                    '/llms.txt',
                    '/llms-full.txt',
                    '/ai.txt',
                ],
                disallow: [
                    '/api/',
                    '/admin/',
                ],
            },
        ],
        sitemap: `${BASE_URL}/sitemap.xml`,
    };
}

