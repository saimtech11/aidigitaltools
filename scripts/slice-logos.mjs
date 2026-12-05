/**
 * Slices `reference/logo-sheet.png` into 128×128 brand tiles.
 *
 * The sheet is a 10 × 9 grid (the last row holds five tiles). Each tile is a
 * rounded white square with the brand name printed underneath, so this script
 * finds the logo content inside each cell and re-composites it on a clean white
 * square. That removes the sheet's border, shadow and label without guessing a
 * single pixel position by hand.
 *
 * Outputs:
 *   public/logos/{slug}.webp  (128 × 128)
 *   public/logos/{slug}.png   (128 × 128 fallback)
 *   public/logos/{slug}-48.webp (96 × 96 for cards / retina)
 *   src/data/logos.json       (hub slug → files)
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sheetPath = path.join(root, 'reference', 'logo-sheet.png');
const outDir = path.join(root, 'public', 'logos');
const dataFile = path.join(root, 'src', 'data', 'logos.json');

/** Tile order in the sheet, left to right, top to bottom. `null` = never use. */
const TILES = [
  'altt',
  'adguard-vpn',
  'adobe',
  'alight-motion',
  'prime-video',
  'claude-api',
  'apple-icloud',
  'apple-music',
  'autodesk',
  'avira-phantom-vpn',
  'brain-fm',
  'canva',
  'capcut',
  'chaupal',
  'coursera',
  'crunchyroll',
  'cursor',
  'deepseek-api',
  'dreamina',
  'duolingo',
  'elevenlabs',
  'expressvpn',
  'fpt-play',
  'figma',
  'gpm-login',
  'galaxy-play',
  'gamma-app',
  'google-gemini',
  'google-veo',
  'hbo-max',
  'hma-vpn',
  'higgsfield',
  'hotspot-shield',
  'jetbrains',
  'kahoot',
  'kaspersky',
  'kimi-ai',
  'kling-ai',
  'linkedin-premium',
  'manus-ai',
  'meitu',
  'meshy-ai',
  'meta-muse-ai',
  ['microsoft-365', 'windows'],
  ['minimax', 'minimax-voice'],
  'muse-video-api',
  'netflix',
  'nordvpn',
  'norton-vpn',
  'notion',
  'chatgpt',
  'openart',
  null, // 53 — PakAITools AI Suite (another store's branding)
  null, // 54 — PakAITools APIs
  null, // 55 — PakAITools Bundles
  null, // 56 — PakAITools Travel
  'paramount-plus',
  'pia-vpn',
  'proton',
  'proxyscrape',
  'purevpn',
  'quizlet',
  'chinese-ai-models-api',
  'replit',
  'runway',
  'scribd',
  'skillshare',
  'spotify',
  'studocu',
  'suno-ai',
  'surfshark',
  'tv360',
  'udemy',
  'vtv-prime',
  'vieon',
  'wink',
  'wispr-flow',
  'xbox-game-pass',
  'xingtu',
  ['youtube-premium', 'youtube-subscribers'],
  'youku',
  'zoom',
  'ilovepdf',
  'iqiyi',
  ['grok', 'grok-api'],
];

const SIZE = 128;
const SMALL = 96;
const PADDING = 10; // keeps the logo away from the tile edge, like the sheet

/**
 * Brand marks that are not on the supplied sheet. `from` copies an existing
 * generated tile (the Claude mark already exists for claude-api); `file` is an
 * SVG/PNG downloaded into reference/brand-logos.
 */
const MANUAL = [
  { slugs: ['claude', 'all-in-one-ai-extension'], from: 'claude-api' },
  {
    slugs: ['tiktok-views', 'tiktok-likes', 'tiktok-followers', 'tiktok-coins'],
    file: 'reference/brand-logos/tiktok.svg',
    padding: 14,
  },
  { slugs: ['bigo-live'], file: 'reference/brand-logos/bigo-live.png', padding: 12 },
  { slugs: ['pakistan-esim'], file: 'reference/brand-logos/travel-sim.svg', padding: 8 },
  {
    slugs: ['whatsapp-channel-followers'],
    file: 'reference/brand-logos/whatsapp.svg',
    padding: 14,
  },
  {
    slugs: ['multi-model-api-gateway'],
    file: 'reference/brand-logos/multi-model-gateway.svg',
    padding: 12,
  },
];

const slugFor = (tile) => (Array.isArray(tile) ? tile : [tile]);

function clusters(flags, maxGap) {
  const runs = [];
  let start = -1;
  for (let i = 0; i < flags.length; i += 1) {
    if (flags[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      runs.push([start, i - 1]);
      start = -1;
    }
  }
  if (start >= 0) runs.push([start, flags.length - 1]);

  const merged = [];
  for (const run of runs) {
    const previous = merged.at(-1);
    if (previous && run[0] - previous[1] <= maxGap) previous[1] = run[1];
    else merged.push([...run]);
  }
  return merged;
}

async function main() {
  if (!fs.existsSync(sheetPath)) {
    console.error(`Missing ${sheetPath}`);
    process.exit(1);
  }

  const { data, info } = await sharp(sheetPath).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  const isContent = (x, y) => {
    const i = (y * W + x) * C;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    return max - min > 25 || max < 190;
  };

  // Row bands: the logo rows are ~75 px tall; the label rows are ~9 px tall.
  const rowFlags = new Array(H).fill(false);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (isContent(x, y)) {
        rowFlags[y] = true;
        break;
      }
    }
  }
  const rowBands = clusters(rowFlags, 0).filter(([a, b]) => b - a >= 40);
  if (rowBands.length !== 9) {
    console.error(`Expected 9 logo rows, found ${rowBands.length}.`);
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });

  const manifest = {};
  const usedTiles = [];
  const missingTiles = [];
  let tileNumber = 0;

  for (const [rowIndex, [y0, y1]] of rowBands.entries()) {
    const colFlags = new Array(W).fill(false);
    for (let y = y0; y <= y1; y += 1) {
      for (let x = 0; x < W; x += 1) {
        if (isContent(x, y)) colFlags[x] = true;
      }
    }
    const colBands = clusters(colFlags, 24);
    const expectedColumns = rowIndex === rowBands.length - 1 ? 5 : 10;
    if (colBands.length !== expectedColumns) {
      console.error(
        `Row ${rowIndex + 1}: expected ${expectedColumns} logo columns, found ${colBands.length}.`,
      );
      process.exit(1);
    }

    for (const [x0, x1] of colBands) {
      tileNumber += 1;
      const tile = TILES[tileNumber - 1];
      if (tile === undefined) {
        console.error(`No slug mapping for tile ${tileNumber}.`);
        process.exit(1);
      }
      if (tile === null) continue;

      // Tight bounding box inside the cell, so the label and tile border never
      // survive the crop.
      let minX = x1;
      let maxX = x0;
      let minY = y1;
      let maxY = y0;
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (!isContent(x, y)) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      const cropWidth = maxX - minX + 1;
      const cropHeight = maxY - minY + 1;

      const logo = await sharp(sheetPath)
        .extract({ left: minX, top: minY, width: cropWidth, height: cropHeight })
        .resize({
          width: SIZE - PADDING * 2,
          height: SIZE - PADDING * 2,
          fit: 'inside',
          withoutEnlargement: false,
        })
        .png()
        .toBuffer();

      const canvas = sharp({
        create: {
          width: SIZE,
          height: SIZE,
          channels: 4,
          background: { r: 255, g: 255, b: 255, alpha: 1 },
        },
      });

      const tileBuffer = await canvas
        .composite([{ input: logo, gravity: 'center' }])
        .png()
        .toBuffer();

      for (const slug of slugFor(tile)) {
        await sharp(tileBuffer).webp({ quality: 92 }).toFile(path.join(outDir, `${slug}.webp`));
        await sharp(tileBuffer).png().toFile(path.join(outDir, `${slug}.png`));
        await sharp(tileBuffer)
          .resize(SMALL, SMALL)
          .webp({ quality: 92 })
          .toFile(path.join(outDir, `${slug}-48.webp`));
        manifest[slug] = {
          webp: `/logos/${slug}.webp`,
          png: `/logos/${slug}.png`,
          small: `/logos/${slug}-48.webp`,
        };
      }
      usedTiles.push({ tile: tileNumber, slugs: slugFor(tile) });
    }
  }

  if (tileNumber !== 85) {
    console.error(`Expected 85 tiles, sliced ${tileNumber}.`);
    process.exit(1);
  }

  // Manual brand marks that are not on the sheet.
  const manualSlugs = [];
  for (const entry of MANUAL) {
    if (entry.from) {
      const source = path.join(outDir, `${entry.from}.png`);
      if (!fs.existsSync(source)) {
        console.error(`Manual logo source tile missing: ${source}`);
        process.exit(1);
      }
      const buffer = fs.readFileSync(source);
      for (const slug of entry.slugs) {
        await sharp(buffer).webp({ quality: 92 }).toFile(path.join(outDir, `${slug}.webp`));
        await sharp(buffer).png().toFile(path.join(outDir, `${slug}.png`));
        await sharp(buffer)
          .resize(SMALL, SMALL)
          .webp({ quality: 92 })
          .toFile(path.join(outDir, `${slug}-48.webp`));
        manifest[slug] = {
          webp: `/logos/${slug}.webp`,
          png: `/logos/${slug}.png`,
          small: `/logos/${slug}-48.webp`,
        };
        manualSlugs.push(slug);
      }
      continue;
    }

    const sourcePath = path.join(root, entry.file);
    if (!fs.existsSync(sourcePath)) {
      console.error(`Manual logo file missing: ${sourcePath}`);
      process.exit(1);
    }
    const pad = entry.padding ?? PADDING;
    const logo = await sharp(sourcePath)
      .resize({ width: SIZE - pad * 2, height: SIZE - pad * 2, fit: 'inside' })
      .png()
      .toBuffer();
    const tileBuffer = await sharp({
      create: {
        width: SIZE,
        height: SIZE,
        channels: 4,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      },
    })
      .composite([{ input: logo, gravity: 'center' }])
      .png()
      .toBuffer();

    for (const slug of entry.slugs) {
      await sharp(tileBuffer).webp({ quality: 92 }).toFile(path.join(outDir, `${slug}.webp`));
      await sharp(tileBuffer).png().toFile(path.join(outDir, `${slug}.png`));
      await sharp(tileBuffer)
        .resize(SMALL, SMALL)
        .webp({ quality: 92 })
        .toFile(path.join(outDir, `${slug}-48.webp`));
      manifest[slug] = {
        webp: `/logos/${slug}.webp`,
        png: `/logos/${slug}.png`,
        small: `/logos/${slug}-48.webp`,
      };
      manualSlugs.push(slug);
    }
  }

  const MONOGRAM_HUBS = [];

  for (const slug of MONOGRAM_HUBS) {
    if (!manifest[slug]) missingTiles.push(slug);
  }

  fs.writeFileSync(dataFile, JSON.stringify(manifest, null, 2) + '\n');

  console.log(`Sliced ${usedTiles.length} usable tiles into ${Object.keys(manifest).length} logo files.`);
  console.log(`Added ${manualSlugs.length} manual tiles: ${manualSlugs.join(', ')}.`);
  console.log(`Skipped ${TILES.filter((tile) => tile === null).length} PakAITools tiles.`);
  console.log(`Monogram fallbacks (${missingTiles.length}): ${missingTiles.join(', ')}`);
  if (usedTiles.length !== 81) {
    console.error(`Expected 81 usable tiles, got ${usedTiles.length}.`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
