/**
 * Converts data_raw/AI_Digital_Tools_Catalogue.txt + .csv into data/products/NNN.json
 * Source copy is preserved verbatim; this script only restructures it.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TXT = path.join(ROOT, 'data_raw/AI_Digital_Tools_Catalogue.txt');
const CSV = path.join(ROOT, 'data_raw/AI_Digital_Tools_Catalogue.csv');
const OUT = path.join(ROOT, 'data/products');

const CATEGORY_MAP = {
  'Design, Photo & Video Editing': 'design-editing',
  'Streaming, Music & Gaming': 'streaming-entertainment',
  'AI Chat Assistants': 'ai-chat-assistants',
  'AI API & Developer Credits': 'ai-api-credits',
  'Online Learning': 'online-learning',
  'Developer Tools & IDEs': 'developer-tools',
  'AI Video & Image Studios': 'ai-video-image',
  'AI Voice & Music': 'ai-voice-music',
  'VPN, Antivirus & Privacy': 'vpn-security',
  'AI Productivity & Writing': 'ai-productivity',
  'Software, Cloud & Office': 'software-cloud',
  'Social Media Growth & Top-Ups': 'social-growth',
  'Pakistan eSIM & Travel Data': 'esim-travel',
};

const HUB_NAME_OVERRIDES = {
  'claude-api': 'Claude API',
  'deepseek-api': 'DeepSeek API',
  'grok-api': 'Grok API',
  'chinese-ai-models-api': 'Chinese AI Models API',
  'multi-model-api-gateway': 'Multi-Model API Gateway',
  'prime-video': 'Amazon Prime Video',
  'apple-music': 'Apple Music',
  'apple-icloud': 'iCloud+',
  'google-gemini': 'Google Gemini',
  'google-veo': 'Google Veo',
  'youtube-premium': 'YouTube Premium',
  'youtube-subscribers': 'YouTube Subscribers',
  'whatsapp-channel-followers': 'WhatsApp Channel Followers',
  'tiktok-followers': 'TikTok Followers',
  'tiktok-likes': 'TikTok Likes',
  'tiktok-views': 'TikTok Views',
  'tiktok-coins': 'TikTok Coins',
  'microsoft-365': 'Microsoft 365',
  'pakistan-esim': 'Pakistan eSIM',
  'all-in-one-ai-extension': 'All-in-One AI Extension',
  'minimax-voice': 'MiniMax Voice',
  'gpm-login': 'GPM Login',
  'pia-vpn': 'Private Internet Access',
  'proxyscrape': 'ProxyScrape',
  'hbo-max': 'HBO Max',
  'altt': 'ALTBalaji (ALTT)',
  'vtv-prime': 'VTV Prime',
  'galaxy-play': 'Galaxy Play',
  'fpt-play': 'FPT Play',
  'iqiyi': 'iQIYI',
  'bigo-live': 'Bigo Live',
  'meshy-ai': 'Meshy AI',
  'kimi-ai': 'Kimi AI',
  'manus-ai': 'Manus AI',
  'suno-ai': 'Suno AI',
  'muse-video-api': 'Muse Video API',
  'gamma-app': 'Gamma',
  'minimax': 'MiniMax',
  'ilovepdf': 'iLovePDF',
  'brain-fm': 'Brain.fm',
  'kahoot': 'Kahoot!',
  'linkedin-premium': 'LinkedIn Premium',
  'alight-motion': 'Alight Motion',
  'wispr-flow': 'Wispr Flow',
  'avira-phantom-vpn': 'Avira Phantom VPN',
  'norton-vpn': 'Norton VPN',
  'adguard-vpn': 'AdGuard VPN',
  'hotspot-shield': 'Hotspot Shield',
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function splitChunks(part) {
  const chunks = part.split(/\r?\n\u25b8 /);
  const header = chunks.shift();
  const out = {};
  for (const chunk of chunks) {
    const nl = chunk.indexOf('\n');
    let label = (nl === -1 ? chunk : chunk.slice(0, nl)).replace(/:\s*$/, '').trim();
    const content = nl === -1 ? '' : chunk.slice(nl + 1).trim();
    out[label] = content;
  }
  return { header, out };
}

function pick(obj, prefix) {
  const key = Object.keys(obj).find((k) => k.startsWith(prefix));
  return key ? obj[key] : '';
}

function splitBlocks(lines) {
  const blocks = [];
  let i = 0;
  const isTable = (l) => /^\s*\|/.test(l);
  const isOl = (l) => /^\s*\d+\.\s/.test(l);
  const isUl = (l) => /^\s*[-*]\s/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (isTable(line)) {
      const rows = [];
      while (i < lines.length && isTable(lines[i])) {
        const raw = lines[i].trim();
        const cells = raw.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      if (rows.length) blocks.push({ kind: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    if (isUl(line) || isOl(line)) {
      const ordered = isOl(line);
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        if (ordered ? isOl(l) : isUl(l)) {
          items.push(l.replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/, '').trim());
          i++;
        } else if (l.trim() && /^\s{2,}\S/.test(l) && !isTable(l) && !isUl(l) && !isOl(l)) {
          items[items.length - 1] += '\n' + l.trim();
          i++;
        } else break;
      }
      blocks.push({ kind: ordered ? 'ol' : 'ul', items });
      continue;
    }
    if (/^\*\*[^*]+\*\*$/.test(line.trim())) {
      blocks.push({ kind: 'p', text: line.trim() });
      i++;
      continue;
    }
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !isTable(lines[i]) &&
      !isUl(lines[i]) &&
      !isOl(lines[i]) &&
      !/^\*\*[^*]+\*\*$/.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ kind: 'p', text: para.join(' ') });
  }
  return blocks;
}

const stripEmoji = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim();

function boldLabel(item) {
  const m = item.match(/^\*\*([^*\n]{1,70})\*\*\s*(?:[:\u2014\u2013-]\s*)?([\s\S]*)$/);
  if (!m) return null;
  return { label: m[1].trim().replace(/:$/, ''), text: m[2].trim() };
}

function parseSection(heading, content) {
  const lines = content.split(/\r?\n/);
  const blocks = splitBlocks(lines);
  const ps = blocks.filter((b) => b.kind === 'p');
  const uls = blocks.filter((b) => b.kind === 'ul');
  const ols = blocks.filter((b) => b.kind === 'ol');
  const tables = blocks.filter((b) => b.kind === 'table');
  const flatUl = uls.flatMap((b) => b.items);

  const intro = ps[0]?.text || '';
  const section = { type: 'text', heading };

  const fitMarker = /perfect for you|good fit|best for|works well for/i;
  const noMarker = /look elsewhere|not for you|not ideal|skip it if/i;
  if (fitMarker.test(content) && noMarker.test(content)) {
    const idxYes = ps.findIndex((p) => fitMarker.test(p.text));
    const idxNo = ps.findIndex((p) => noMarker.test(p.text));
    const yes = [];
    const no = [];
    const yesUl = uls.find((u) => idxYes > -1 && blocks.indexOf(u) > blocks.indexOf(ps[idxYes]));
    const noUl = uls.find((u) => idxNo > -1 && blocks.indexOf(u) > blocks.indexOf(ps[idxNo]));
    (yesUl?.items || []).forEach((it) => yes.push(stripEmoji(it)));
    (noUl?.items || []).forEach((it) => no.push(stripEmoji(it)));
    if (yes.length && no.length) {
      return { type: 'fit', heading, intro: ps.slice(0, idxYes).map((p) => p.text).join(' ').trim(), yes, no };
    }
  }

  if (flatUl.some((it) => /^\*\*myth/i.test(it))) {
    const items = [];
    for (const raw of flatUl) {
      const parts = raw.split(/\n/);
      const mythLine = parts.find((p) => /^\*\*myth/i.test(p));
      const factLine = parts.find((p) => /^\*\*reality/i.test(p));
      if (mythLine && factLine) {
        items.push({ myth: mythLine.replace(/^\*\*myth\s*:?\s*\*\*\s*/i, '').trim(), fact: factLine.replace(/^\*\*reality\s*:?\s*\*\*\s*/i, '').trim() });
      }
    }
    if (items.length) return { type: 'myths', heading, intro, items };
  }

  if (ols.length === 1 && uls.length === 0 && tables.length === 0) {
    const items = ols[0].items.map((it) => {
      const m = it.match(/^\*\*([^*]+?)\*\*\s*(?:[\u2014\u2013:-]\s*)?([\s\S]*)$/);
      if (m) return { when: m[1].trim(), what: m[2].trim() };
      const m2 = it.match(/^([^.:\u2014\u2013]{2,40})[\u2014\u2013:]\s*([\s\S]*)$/);
      if (m2) return { when: m2[1].trim(), what: m2[2].trim() };
      return { when: '', what: it };
    });
    const withWhen = items.filter((i) => i.when).length;
    if (withWhen >= Math.ceil(items.length / 2) && items.length >= 2) {
      return { type: 'timeline', heading, intro, items };
    }
  }

  if (tables.length === 1 && uls.length === 0 && ols.length === 0) {
    const table = tables[0];
    const tIdx = blocks.indexOf(table);
    const before = blocks.slice(0, tIdx).filter((b) => b.kind === 'p').map((b) => b.text);
    const after = blocks.slice(tIdx + 1).filter((b) => b.kind === 'p').map((b) => b.text);
    return { type: 'table', heading, intro: before[0] || '', note: after.join('\n\n'), head: table.head, rows: table.rows };
  }

  if (flatUl.length >= 2) {
    const labeled = flatUl.map((it) => boldLabel(it));
    const good = labeled.filter(Boolean);
    if (good.length >= Math.ceil(flatUl.length * 0.6)) {
      return { type: 'labeled', heading, intro, items: good.map((g) => ({ label: g.label, text: g.text })) };
    }
    return { type: 'bullets', heading, intro, items: flatUl, note: ps.slice(1).map((p) => p.text).join('\n\n') };
  }

  // mixed fallback keeps every block in order
  if (blocks.filter((b) => b.kind !== 'p').length > 1 || (tables.length && (uls.length || ols.length))) {
    return { type: 'mixed', heading, blocks };
  }

  if (ps.length) return { type: 'text', heading, paragraphs: ps.map((p) => p.text) };
  if (flatUl.length) return { type: 'bullets', heading, intro: '', items: flatUl };
  return section;
}

function extractFaqs(sections) {
  const candidates = sections
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => /faq|question|sawal|puchh|poochh/i.test(s.heading));
  let chosen = null;
  for (const c of candidates) {
    const content = c.s.paragraphs?.join('\n\n') || '';
    const boldLines = (content.match(/\*\*[^*\n]+\*\*/g) || []).length;
    if (boldLines >= 2) {
      chosen = c;
      break;
    }
  }
  if (!chosen) {
    // fallback: any section with 2+ bold-only paragraphs
    for (let i = sections.length - 1; i >= 0; i--) {
      const content = sections[i].paragraphs?.join('\n\n') || '';
      const boldOnly = content.split(/\n\n/).filter((p) => /^\*\*[^*]+\*\*$/.test(p.trim())).length;
      if (boldOnly >= 2) {
        chosen = { s: sections[i], i };
        break;
      }
    }
  }
  if (!chosen) return { faqHeading: '', faqs: [] };
  const paras = (chosen.s.paragraphs || []).join('\n\n').split(/\n{2,}/);
  const faqs = [];
  let current = null;
  for (const raw of paras) {
    const p = raw.trim();
    if (!p) continue;
    const m = p.match(/^\*\*([^*]+)\*\*$/);
    if (m) {
      if (current) faqs.push(current);
      current = { q: m[1].trim(), a: '' };
    } else if (current) {
      current.a = current.a ? current.a + '\n\n' + p : p;
    }
  }
  if (current) faqs.push(current);
  const cleaned = faqs
    .map((f) => ({ q: f.q, a: f.a.trim() }))
    .filter((f) => f.q && f.a);
  return { faqHeading: chosen.s.heading, faqs: cleaned, index: chosen.i };
}

function parseTable(content) {
  const rows = [];
  for (const line of content.split(/\r?\n/)) {
    const t = line.trim();
    if (!t.startsWith('|')) continue;
    const cells = t.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
    rows.push(cells);
  }
  return rows;
}

function parseIntent(content) {
  const map = {};
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^-\s*([^:]+):\s*(.+)$/);
    if (m) map[m[1].trim()] = m[2].split(',').map((s) => s.trim()).filter(Boolean);
  }
  return map;
}

function parseImages(content) {
  const images = [];
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^-\s*`([^`]+)`\s*(?:\u2014|-)\s*alt:\s*"([^"]*)"/);
    if (m) images.push({ file: m[1], alt: m[2] });
  }
  return images;
}

function parseShare(content) {
  const share = {};
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^-\s*og:(title|description|type):\s*(.+)$/);
    if (m) share[m[1]] = m[2].trim();
  }
  return share;
}

const txt = fs.readFileSync(TXT, 'utf8');
const SOURCE_UPDATED = fs.statSync(TXT).mtime.toISOString().slice(0, 10);
const csvRows = parseCsv(fs.readFileSync(CSV, 'utf8'));
const csvByUrl = new Map();
for (const r of csvRows.slice(1)) {
  if (!r[0]) continue;
  csvByUrl.set(r[5], { id: +r[0], name: r[1], brand: r[2], category: r[3], price: r[4], url: r[5] });
}

const parts = txt.split(/={80}\r?\nPRODUCT #/).slice(1);
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));

let n = 0;
const report = { bad: [], faqMissing: [], noSections: [] };
for (const part of parts) {
  const { header, out } = splitChunks(part);
  const headerMatch = header.match(/^(\d+):\s*(.+)/);
  const rawUrl = pick(out, 'URL').trim();
  const csv = csvByUrl.get(rawUrl);
  if (!headerMatch || !csv) {
    report.bad.push(rawUrl || header.slice(0, 60));
    continue;
  }
  const id = +headerMatch[1];
  const schemaRaw = pick(out, 'STRUCTURED DATA');
  const jsonText = (schemaRaw.match(/```json\s*([\s\S]*?)```/) || [])[1];
  let graph = [];
  try {
    graph = JSON.parse(jsonText)?.['@graph'] || [];
  } catch {
    report.bad.push('schema ' + id);
  }
  const productNode = graph.find((g) => g['@type'] === 'Product') || null;
  const serviceNode = graph.find((g) => g['@type'] === 'Service') || null;
  const howTo = graph.find((g) => g['@type'] === 'HowTo') || null;
  const links = pick(out, 'INTERNAL LINKS');
  const hubMatch = links.match(/- Brand hub:\s*\/([^/]+)\/([^/]+)\//);
  const catSlug = hubMatch ? hubMatch[1] : CATEGORY_MAP[csv.category];
  const hubSlug = hubMatch ? hubMatch[2] : csv.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const hubName = HUB_NAME_OVERRIDES[hubSlug] || csv.brand;
  const slug = rawUrl.replace(/^\/|\/$/g, '');

  const specTable = parseTable(pick(out, 'SPEC CARD'));
  const spec = {};
  for (const row of specTable) {
    const key = row[0]?.replace(/\*\*/g, '').trim();
    if (key && row.length >= 2) spec[key] = row[1].trim();
  }

  const trust = pick(out, 'TRUST NOTE');
  const ownerMatch = trust.match(/is not affiliated with ([^.]*)\.\./);
  const availability = productNode?.offers?.availability?.split('/').pop() || 'MadeToOrder';

  const body = pick(out, 'PAGE BODY');
  const rawSections = [];
  for (const chunk of body.split(/^## /m).slice(1)) {
    const nl = chunk.indexOf('\n');
    rawSections.push(parseSection(chunk.slice(0, nl).trim(), chunk.slice(nl + 1).trim()));
  }
  // FAQ is a section: parse it, then remove from body sections
  const faqInfo = extractFaqs(rawSections);
  const sections = rawSections.filter((_, i) => i !== faqInfo.index);
  if (!sections.length) report.noSections.push(id);
  if (!faqInfo.faqs.length) report.faqMissing.push(id);

  const priceRaw = csv.price.trim();
  const price = /^\d+$/.test(priceRaw) ? Number(priceRaw) : null;

  const product = {
    id,
    name: productNode?.name || headerMatch[2].trim(),
    brand: csv.brand,
    brand_owner: ownerMatch ? ownerMatch[1].trim() : '',
    group: hubSlug,
    category: catSlug,
    hub_name: hubName,
    hub_slug: hubSlug,
    price_pkr: price,
    availability,
    sku: pick(out, 'SPEC CARD') && productNode?.sku ? productNode.sku : `AIDT-${String(id).padStart(3, '0')}`,
    slug,
    seo_title: pick(out, 'SEO TITLE').trim(),
    meta_description: pick(out, 'META DESCRIPTION').trim(),
    h1: pick(out, 'H1').trim(),
    subheadline: pick(out, 'SUBHEADLINE').trim(),
    one_line_answer: pick(out, 'ONE-LINE ANSWER').trim(),
    spec,
    sections,
    faq_heading: faqInfo.faqHeading,
    faqs: faqInfo.faqs,
    intent_map: parseIntent(pick(out, 'SEARCH INTENT MAP')),
    entities: pick(out, 'ENTITIES').split(/\r?\n/).join(' ').replace(/\.$/, '').split(',').map((s) => s.trim()).filter(Boolean),
    images: parseImages(pick(out, 'IMAGES')).slice(0, 1),
    share: parseShare(pick(out, 'SOCIAL SHARE PREVIEW')),
    schema_description: productNode?.description || serviceNode?.description || '',
    last_updated: SOURCE_UPDATED,
    blog_ideas: pick(out, 'CONTENT CLUSTER IDEAS').split(/\r?\n/).map((l) => l.replace(/^-\s*/, '').trim()).filter(Boolean),
    howto: howTo ? { name: howTo.name, steps: (howTo.step || []).map((s) => ({ name: s.name, text: s.text })) } : null,
  };
  if (!product.images.length) product.images = [{ file: `${slug}.webp`, alt: `${product.name} — price in Pakistan` }];
  if (!product.share.title) product.share.title = product.name;
  if (!product.faqs.length) delete product.faqs;
  if (!product.faq_heading) delete product.faq_heading;
  if (!product.howto) delete product.howto;

  fs.writeFileSync(path.join(OUT, String(id).padStart(3, '0') + '.json'), JSON.stringify(product, null, 2) + '\n');
  n++;
}

/**
 * Curated products that are not in the source catalogue yet. They live in
 * data/extra/ so regenerating from data_raw/ never overwrites them.
 */
const EXTRA = path.join(ROOT, 'data/extra');
let extraCount = 0;
if (fs.existsSync(EXTRA)) {
  for (const file of fs.readdirSync(EXTRA).filter((name) => name.endsWith('.json')).sort()) {
    const extra = JSON.parse(fs.readFileSync(path.join(EXTRA, file), 'utf8'));
    if (!extra.id || !extra.slug || !extra.hub_slug || !extra.category) {
      throw new Error(`data/extra/${file} is missing id, slug, hub_slug or category`);
    }
    const target = path.join(OUT, String(extra.id).padStart(3, '0') + '.json');
    if (fs.existsSync(target)) {
      throw new Error(`data/extra/${file} uses id ${extra.id}, which already exists in the catalogue`);
    }
    fs.writeFileSync(target, JSON.stringify(extra, null, 2) + '\n');
    n++;
    extraCount++;
  }
}
if (extraCount) console.log(`Merged ${extraCount} curated products from data/extra.`);

fs.writeFileSync(path.join(ROOT, 'data/build-report.json'), JSON.stringify(report, null, 2));
console.log(`Wrote ${n} products.`);
console.log(`Bad: ${report.bad.length}`, report.bad.slice(0, 5));
console.log(`FAQ missing: ${report.faqMissing.length}`, report.faqMissing.slice(0, 20));
console.log(`No sections: ${report.noSections.length}`, report.noSections.slice(0, 10));
