import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'assets/fonts');
fs.mkdirSync(DIR, { recursive: true });

const UA = 'Mozilla/4.0';
const cssUrl = 'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;500;600';

const css = await (await fetch(cssUrl, { headers: { 'User-Agent': UA } })).text();
const faces = [...css.matchAll(/font-family: '([^']+)';[\s\S]*?font-weight: (\d+);[\s\S]*?src: url\(([^)]+)\)/g)];

for (const [, family, weight, url] of faces) {
  const name = `${family.toLowerCase()}-${weight}.ttf`;
  const target = path.join(DIR, name);
  if (fs.existsSync(target)) continue;
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  fs.writeFileSync(target, buf);
  console.log('saved', name, buf.length);
}
