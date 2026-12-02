import { SITE } from '@/config/site';

export const dynamic = 'force-static';

export function GET() {
  const body = `# ${SITE.name} — robots.txt
User-agent: *
Allow: /
Disallow: /pagefind/
Disallow: /*?*

# AI crawlers are welcome
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${SITE.url}/sitemap-index.xml
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
