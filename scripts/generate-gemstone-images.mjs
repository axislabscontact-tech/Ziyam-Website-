/**
 * Generate gemstones page images via Gemini Imagen.
 * Usage: GEMINI_API_KEY=... node scripts/generate-gemstone-images.mjs
 */
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'images', 'gemstones');

const GEMS = [
  {
    file: 'spinel.png',
    prompt:
      'Single loose spinel gemstone, cushion cut, vivid red-pink spinel, gemology studio photography, plain pure white background #FFFFFF, centered, soft shadow, no jewelry setting, no hands',
  },
  {
    file: 'emerald.png',
    prompt:
      'Single loose imperial emerald crystal, emerald cut, deep chrome green, visible natural jardin inclusions, gemology product photography, plain pure white background, centered',
  },
  {
    file: 'sapphire.png',
    prompt:
      'Single loose deep blue sapphire gemstone, oval cut, velvety royal blue, gemology studio shot, plain pure white background #FFFFFF, centered, no setting',
  },
  {
    file: 'onyx.png',
    prompt:
      'Single loose midnight onyx cabochon, mirror polish black, gemology product photography, plain pure white background, centered, soft shadow',
  },
  {
    file: 'hero-mosaic.png',
    prompt:
      'Editorial flat lay of four loose gemstones arranged elegantly: spinel, emerald, sapphire, onyx on pure white background, luxury gemology, soft natural light, Parisian high jewelry aesthetic, no text',
  },
];

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Set GEMINI_API_KEY');
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });
  const ai = new GoogleGenAI({ apiKey });

  for (const item of GEMS) {
    const dest = path.join(outDir, item.file);
    if (fs.existsSync(dest) && process.env.FORCE !== '1') {
      console.log('Skip (exists):', item.file);
      continue;
    }
    console.log('Generating:', item.file);
    const res = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: item.prompt,
      config: { numberOfImages: 1, aspectRatio: item.file === 'hero-mosaic.png' ? '16:9' : '3:4' },
    });
    const bytes = res.generatedImages?.[0]?.image?.imageBytes;
    if (!bytes) {
      console.error('No image for', item.file);
      continue;
    }
    fs.writeFileSync(dest, Buffer.from(bytes, 'base64'));
    console.log('Saved:', dest);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
