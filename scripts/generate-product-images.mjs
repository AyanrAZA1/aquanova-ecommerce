// Generates a realistic studio photo for every catalog product with Hugging Face (FLUX.1-schnell),
// uploads it to Cloudinary and records productId -> URL in scripts/product-images.json.
//
// Setup: copy scripts/.env.example -> scripts/.env and fill HF_TOKEN + Cloudinary keys.
// Run:   node scripts/generate-product-images.mjs            (only products without an image)
//        node scripts/generate-product-images.mjs WP001 FL010 (regenerate specific products)
// Then:  node scripts/generate-catalog.mjs  and  "Seed catalog (overwrite)" in the admin panel.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

// tiny .env loader (no dependency)
const envFile = join(here, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const { HF_TOKEN, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
const HF_MODEL = process.env.HF_MODEL || 'black-forest-labs/FLUX.1-schnell';
for (const [k, v] of Object.entries({ HF_TOKEN, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET })) {
  if (!v) {
    console.error(`Missing ${k} - add it to scripts/.env`);
    process.exit(1);
  }
}

const catalog = JSON.parse(readFileSync(join(root, 'backend/src/main/resources/seed/catalog.json'), 'utf8'));
const mapFile = join(here, 'product-images.json');
const map = existsSync(mapFile) ? JSON.parse(readFileSync(mapFile, 'utf8')) : {};
const only = process.argv.slice(2);
const localDir = join(here, '.generated-images');
mkdirSync(localDir, { recursive: true });

async function generate(prompt) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(`https://router.huggingface.co/hf-inference/models/${HF_MODEL}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${HF_TOKEN}`, 'Content-Type': 'application/json', Accept: 'image/jpeg' },
      body: JSON.stringify({ inputs: prompt, parameters: { width: 768, height: 768, num_inference_steps: 4 } }),
    });
    if (res.ok && (res.headers.get('content-type') || '').startsWith('image/')) {
      return Buffer.from(await res.arrayBuffer());
    }
    const text = await res.text();
    console.warn(`  HF attempt ${attempt} failed (${res.status}): ${text.slice(0, 160)}`);
    await new Promise((r) => setTimeout(r, 4000 * attempt));
  }
  throw new Error('Image generation failed');
}

async function upload(buffer, publicId) {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'aquanova/products';
  const toSign = `folder=${folder}&overwrite=true&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash('sha1').update(toSign + CLOUDINARY_API_SECRET).digest('hex');
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'image/jpeg' }), `${publicId}.jpg`);
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('overwrite', 'true');
  form.append('timestamp', String(timestamp));
  form.append('api_key', CLOUDINARY_API_KEY);
  form.append('signature', signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(`Cloudinary: ${json.error?.message || res.status}`);
  // f_auto,q_auto = Cloudinary serves WebP/AVIF at the right quality automatically
  return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_800/');
}

let done = 0;
for (const p of catalog.products) {
  if (only.length ? !only.includes(p.productId) : map[p.productId]) continue;
  process.stdout.write(`${p.productId} ${p.name} ... `);
  try {
    const image = await generate(p.imagePrompt);
    writeFileSync(join(localDir, `${p.productId}.jpg`), image);
    map[p.productId] = await upload(image, p.productId);
    writeFileSync(mapFile, JSON.stringify(map, null, 2));
    done++;
    console.log('ok');
  } catch (e) {
    console.log(`FAILED: ${e.message}`);
  }
}
console.log(`\n${done} image(s) uploaded. ${Object.keys(map).length}/${catalog.products.length} products have images.`);
console.log('Next: node scripts/generate-catalog.mjs, then re-seed from the admin panel.');
