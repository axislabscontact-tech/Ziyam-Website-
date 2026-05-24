/**
 * Generate shop product images via Gemini Imagen.
 * Usage: GEMINI_API_KEY=... node scripts/generate-shop-images.mjs
 */
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const outDir = path.join(root, 'images', 'shop');

const PRODUCTS = [
  { file: 'shop1.png', prompt: 'Luxury ring L Eclipse, 18k blackened gold band, emerald-cut black onyx center, pavé white diamonds, plain pure white background #FFFFFF, studio product photography, centered, soft shadow, no hands, no props' },
  { file: 'shop2.png', prompt: 'Diamond Riviera necklace, 18k gold links with round brilliant diamonds, plain pure white background, studio jewelry product shot, centered' },
  { file: 'shop3.png', prompt: 'Pair of diamond stud earrings, round brilliant diamonds in gold settings, plain pure white background, studio product photography' },
  { file: 'shop4.png', prompt: 'Black diamond solitaire ring, platinum band, cushion black diamond, plain pure white background, studio product shot' },
  { file: 'shop5.png', prompt: 'Sapphire drop earrings, deep blue sapphires in gold, plain pure white background, studio jewelry photography' },
  { file: 'shop6.png', prompt: 'Diamond bangle bracelet, rigid gold cuff pavé diamonds, plain pure white background, studio product shot' },
  { file: 'shop7.png', prompt: 'Emerald cocktail ring, vivid green emerald in gold halo setting, plain pure white background, studio product photography' },
  { file: 'shop8.png', prompt: 'Sapphire pendant necklace on fine gold chain, oval sapphire, plain pure white background, studio shot' },
  { file: 'shop9.png', prompt: 'Diamond hoop earrings, medium gold hoops with diamonds, plain pure white background, studio product photography' },
  { file: 'shop10.png', prompt: 'Diamond tennis bracelet, line of round diamonds in gold, plain pure white background, studio shot' },
  { file: 'shop11.png', prompt: 'Sapphire ring, oval blue sapphire in gold, plain pure white background, studio jewelry product photography' },
  { file: 'shop13.png', prompt: 'Emerald necklace, cascade of emeralds and diamonds on gold, plain pure white background, studio product shot' },
  { file: 'shop14.png', prompt: 'Onyx signet band ring, polished black onyx in gold, plain pure white background, studio photography' },
  { file: 'shop15.png', prompt: 'Diamond drop pendant necklace, pear diamond on gold chain, plain pure white background, studio shot' },
  { file: 'shop16.png', prompt: 'Sapphire stud earrings, round blue sapphires in gold, plain pure white background, studio product photography' },
  { file: 'shop17.png', prompt: 'Emerald cuff bracelet, wide gold cuff with emeralds, plain pure white background, studio shot' },
  { file: 'shop18.png', prompt: 'Diamond solitaire ring, round brilliant on thin gold band, plain pure white background, studio product photography' },
  { file: 'shop19.png', prompt: 'Diamond pendant necklace, geometric diamond on gold chain, plain pure white background, studio shot' },
  { file: 'gem1.png', prompt: 'Loose imperial emerald gemstone, cushion cut, deep green, plain pure white background, gemology product photography, centered' },
  { file: 'gem2.png', prompt: 'Loose midnight onyx gemstone, polished cabochon black, plain pure white background, gemology product shot' },
  { file: 'gem3.png', prompt: 'Loose celestial sapphire gemstone, oval cut vivid blue, plain pure white background, gemology product photography' },
];

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Set GEMINI_API_KEY');
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });
  const ai = new GoogleGenAI({ apiKey });

  for (const item of PRODUCTS) {
    const dest = path.join(outDir, item.file);
    if (fs.existsSync(dest)) {
      console.log('Skip (exists):', item.file);
      continue;
    }
    console.log('Generating:', item.file);
    const res = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: item.prompt,
      config: { numberOfImages: 1, aspectRatio: '3:4' },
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
