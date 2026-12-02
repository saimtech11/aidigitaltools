import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const root = process.cwd();
const force = process.argv.includes('--force');
const dataDir = path.join(root, 'data/products');
const imgDir = path.join(root, 'public/images');
const ogDir = path.join(root, 'public/og');
fs.mkdirSync(imgDir, { recursive: true });
fs.mkdirSync(ogDir, { recursive: true });

const font = (file, name, weight) => ({ name, weight, style: 'normal', data: fs.readFileSync(path.join(root, 'assets/fonts', file)) });
const FONTS = [font('sora-600.ttf', 'Sora', 600), font('sora-700.ttf', 'Sora', 700), font('inter-400.ttf', 'Inter', 400), font('inter-600.ttf', 'Inter', 600)];

const h = (type, style, children) => ({ type, props: { style, children } });
const txt = (value) => String(value ?? '');

async function toPng(node, width, height) {
  const svg = await satori(node, { width, height, fonts: FONTS });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
  return png;
}

const gradient = 'linear-gradient(135deg, #0b0b0b 0%, #7a0b12 55%, #e10600 100%)';

function backdrop(width, height, children) {
  return h(
    'div',
    {
      width: `${width}px`,
      height: `${height}px`,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: width > 1200 ? '64px 72px' : '48px 56px',
      backgroundImage: gradient,
      color: '#ffffff',
      fontFamily: 'Inter',
      position: 'relative',
      overflow: 'hidden',
    },
    children,
  );
}

const wordmark = (dark = false) =>
  h('div', { display: 'flex', alignItems: 'center', gap: '14px' }, [
    h('div', { width: '34px', height: '34px', borderRadius: '999px', border: '4px solid #ffffff', display: 'flex' }, []),
    h('div', { display: 'flex', fontSize: '20px', letterSpacing: '4px', fontWeight: 600, color: dark ? '#141414' : '#ffffff' }, 'AI DIGITAL TOOLS'),
  ]);

function tile(product) {
  const price = product.price_pkr === null ? 'Live PKR quote' : `Rs. ${new Intl.NumberFormat('en-PK').format(product.price_pkr)}`;
  const nameSize = product.name.length > 62 ? 46 : product.name.length > 44 ? 54 : 62;
  return backdrop(1214, 750, [
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
      wordmark(),
      h('div', { display: 'flex', fontSize: '18px', letterSpacing: '3px', opacity: 0.75, textTransform: 'uppercase' }, product.brand),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1030px' }, [
      h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 600, fontSize: `${nameSize}px`, lineHeight: 1.12, letterSpacing: '-0.02em' }, txt(product.name).slice(0, 140)),
      h('div', { display: 'flex', fontSize: '24px', opacity: 0.8 }, `${product.spec.Duration ?? ''}${product.spec.Warranty ? ` · ${product.spec.Warranty} warranty` : ''}`),
    ]),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }, [
      h('div', { display: 'flex', flexDirection: 'column' }, [
        h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 700, fontSize: '58px', lineHeight: 1.1 }, price),
        h('div', { display: 'flex', fontSize: '20px', opacity: 0.75, marginTop: '8px' }, 'Pay in PKR · JazzCash · EasyPaisa'),
      ]),
      h('div', { display: 'flex', padding: '10px 22px', border: '2px solid rgba(255,255,255,0.5)', borderRadius: '999px', fontSize: '18px' }, 'Order on WhatsApp'),
    ]),
  ]);
}

function ogProduct(product) {
  const price = product.price_pkr === null ? 'Live PKR quote on WhatsApp' : `Rs. ${new Intl.NumberFormat('en-PK').format(product.price_pkr)}`;
  return backdrop(1200, 630, [
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
      wordmark(),
      h('div', { display: 'flex', fontSize: '18px', letterSpacing: '3px', opacity: 0.75, textTransform: 'uppercase' }, product.brand),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1050px' }, [
      h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 600, fontSize: product.name.length > 66 ? '42px' : '50px', lineHeight: 1.14, letterSpacing: '-0.02em' }, txt(product.name).slice(0, 130)),
      h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 700, fontSize: '40px' }, price),
    ]),
    h('div', { display: 'flex', gap: '28px', fontSize: '20px', opacity: 0.85 }, [
      h('div', { display: 'flex' }, product.spec.Duration ?? ''),
      h('div', { display: 'flex' }, product.spec.Warranty ? `${product.spec.Warranty} warranty` : ''),
      h('div', { display: 'flex' }, 'Pay in PKR'),
    ]),
  ]);
}

function ogHub(hub) {
  const price = hub.minPrice === null ? 'Live PKR quote' : `From Rs. ${new Intl.NumberFormat('en-PK').format(hub.minPrice)}`;
  const titleSize = hub.name.length > 26 ? '46px' : hub.name.length > 18 ? '56px' : '64px';
  return backdrop(1200, 630, [
    wordmark(),
    h('div', { display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '1020px' }, [
      h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 700, fontSize: titleSize, lineHeight: 1.12, letterSpacing: '-0.02em' }, `${hub.name} Price in Pakistan`),
      h('div', { display: 'flex', fontSize: '30px', opacity: 0.9 }, price),
    ]),
    h('div', { display: 'flex', gap: '28px', fontSize: '20px', opacity: 0.85 }, [
      h('div', { display: 'flex' }, `${hub.products.length} plans`),
      h('div', { display: 'flex' }, 'JazzCash · EasyPaisa · SadaPay · Raast'),
      h('div', { display: 'flex' }, 'Delivery on WhatsApp'),
    ]),
  ]);
}

function ogSimple(kicker, title, subtitle, footer = 'JazzCash · EasyPaisa · Raast · Delivery on WhatsApp') {
  const titleSize = title.length > 58 ? '42px' : title.length > 42 ? '52px' : title.length > 30 ? '58px' : '66px';
  return backdrop(1200, 630, [
    wordmark(),
    h('div', { display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1040px' }, [
      h('div', { display: 'flex', fontSize: '20px', letterSpacing: '4px', textTransform: 'uppercase', opacity: 0.8 }, kicker),
      h('div', { display: 'flex', fontFamily: 'Sora', fontWeight: 700, fontSize: titleSize, lineHeight: 1.1, letterSpacing: '-0.02em' }, txt(title).slice(0, 110)),
      h('div', { display: 'flex', fontSize: '26px', opacity: 0.88 }, subtitle),
    ]),
    h('div', { display: 'flex', fontSize: '19px', opacity: 0.8 }, footer),
  ]);
}

async function writeTile(product) {
  const file = product.images[0].file;
  const webp = path.join(imgDir, file);
  const avif = path.join(imgDir, file.replace(/\.webp$/, '.avif'));
  if (!force && fs.existsSync(webp) && fs.existsSync(avif)) return;
  const png = await toPng(tile(product), 1214, 750);
  await sharp(png).webp({ quality: 82 }).toFile(webp);
  await sharp(png).avif({ quality: 50, effort: 3 }).toFile(avif);
}

async function writeOg(slug, node) {
  const out = path.join(ogDir, `${slug}.png`);
  if (!force && fs.existsSync(out)) return;
  const png = await toPng(node, 1200, 630);
  await sharp(png).png({ compressionLevel: 9, palette: true }).toFile(out);
}

const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
const products = files.map((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));

const hubs = new Map();
for (const product of products) {
  if (!hubs.has(product.hub_slug)) {
    hubs.set(product.hub_slug, { slug: product.hub_slug, name: product.hub_name, products: [], minPrice: null });
  }
  const hub = hubs.get(product.hub_slug);
  hub.products.push(product);
  if (product.price_pkr !== null && (hub.minPrice === null || product.price_pkr < hub.minPrice)) hub.minPrice = product.price_pkr;
}

console.log(`Media: ${products.length} products, ${hubs.size} hubs`);
for (const product of products) {
  await writeTile(product);
  await writeOg(`product-${product.id}`, ogProduct(product));
}
for (const hub of hubs.values()) {
  await writeOg(`hub-${hub.slug}`, ogHub(hub));
}

const categories = [...new Set(products.map((p) => p.category))];
const CATEGORY_LABELS = {
  'ai-chat-assistants': 'AI Chatbots',
  'ai-video-image': 'AI Video & Image',
  'ai-voice-music': 'AI Voice & Music',
  'ai-productivity': 'AI Productivity',
  'ai-api-credits': 'AI API Credits',
  'developer-tools': 'Developer Tools',
  'design-editing': 'Design & Editing',
  'streaming-entertainment': 'Streaming',
  'vpn-security': 'VPN & Security',
  'online-learning': 'Online Learning',
  'software-cloud': 'Software & Cloud',
  'social-growth': 'Social Growth',
  'esim-travel': 'eSIM & Travel',
};
for (const slug of categories) {
  const items = products.filter((p) => p.category === slug);
  const prices = items.map((p) => p.price_pkr).filter((v) => v !== null);
  const label = CATEGORY_LABELS[slug] ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const from = prices.length ? `From Rs. ${new Intl.NumberFormat('en-PK').format(Math.min(...prices))} · ${items.length} plans` : `${items.length} plans · Live PKR quotes`;
  await writeOg(`category-${slug}`, ogSimple('Category', label, from));
}

await writeOg('home', ogSimple('Pakistan', 'Premium AI tools & subscriptions in Pakistan', 'Pay in PKR. No international card. 266 plans, 94 brands.'));
await writeOg('tools', ogSimple('Catalogue', 'All AI & digital tools in Pakistan', '266 plans · 94 brands · Prices in PKR'));
await writeOg('page', ogSimple('AI Digital Tools', 'AI tools & subscriptions in Pakistan', 'Pay with JazzCash or EasyPaisa. Delivery on WhatsApp.'));

// Brand assets ------------------------------------------------------------
const logoBuf = await sharp(path.join(root, 'logo.jpeg')).trim({ threshold: 12 }).toBuffer();
const meta = await sharp(logoBuf).metadata();
const side = Math.min(meta.width ?? 1200, meta.height ?? 1200);
await sharp(logoBuf).resize(800, 800, { fit: 'inside' }).webp({ quality: 86 }).toFile(path.join(root, 'public/logo-source.webp'));

const circleMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><circle cx="${side / 2}" cy="${side / 2}" r="${side / 2 - 2}" fill="#fff"/></svg>`,
);
const maskBuf = await sharp(circleMask).png().toBuffer();
const markBuf = await sharp(logoBuf)
  .resize(side, side, { fit: 'contain', background: '#ffffff' })
  .ensureAlpha()
  .composite([{ input: maskBuf, blend: 'dest-in' }])
  .png()
  .toBuffer();
await sharp(markBuf).resize(256, 256).png().toFile(path.join(root, 'public/logo-mark.png'));

for (const size of [192, 512]) {
  await sharp(markBuf)
    .resize(size, size)
    .flatten({ background: '#ffffff' })
    .png()
    .toFile(path.join(root, `public/icon-${size}.png`));
}
await sharp(markBuf)
  .resize(180, 180)
  .flatten({ background: '#ffffff' })
  .png()
  .toFile(path.join(root, 'public/apple-touch-icon.png'));

const png32 = await sharp(markBuf).resize(32, 32).flatten({ background: '#ffffff' }).png().toBuffer();
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry[0] = 32;
entry[1] = 32;
entry[2] = 0;
entry[3] = 0;
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(png32.length, 8);
entry.writeUInt32LE(22, 12);
fs.writeFileSync(path.join(root, 'public/favicon.ico'), Buffer.concat([header, entry, png32]));

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b0b0b"/><stop offset=".55" stop-color="#7a0b12"/><stop offset="1" stop-color="#e10600"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="#fff"/><circle cx="32" cy="32" r="26" fill="none" stroke="url(#g)" stroke-width="4"/><text x="32" y="41" text-anchor="middle" font-family="Sora, Arial, sans-serif" font-size="22" font-weight="700" fill="#c8102e">AI</text></svg>`;
fs.writeFileSync(path.join(root, 'public/icon.svg'), iconSvg);

fs.writeFileSync(
  path.join(root, 'public/site.webmanifest'),
  JSON.stringify(
    {
      name: 'AI Digital Tools',
      short_name: 'AI Digital Tools',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#c8102e',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ),
);

console.log('Media done.');
