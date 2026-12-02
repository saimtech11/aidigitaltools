/**
 * Minimal .env loader for the plain Node scripts (sitemaps, IndexNow, config).
 * Astro loads .env for import.meta.env on its own; this keeps process.env in
 * sync so canonicals, sitemaps and robots.txt always agree on SITE_URL.
 */
import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), '.env');

if (fs.existsSync(file)) {
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = raw.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rest] = match;
    if (process.env[key] !== undefined) continue;
    let value = rest.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}
