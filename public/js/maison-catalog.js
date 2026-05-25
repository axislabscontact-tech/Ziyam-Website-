/**
 * Maison de Luxe — shared product catalog (localStorage).
 * Shop, product detail, and admin dashboard read/write through this module.
 */
(function (global) {
  const STORAGE_KEY = 'maison_products_catalog';
  const STORAGE_VERSION = 1;

  const CATEGORY_MATERIALS = {
    rings:
      'Handcrafted in our Place Vendôme atelier in 18k gold with GIA-certified stones. Each ring requires approximately 80–120 hours of master artisan labor.',
    necklaces:
      'Handcrafted in our Place Vendôme atelier. 18k gold, ethically sourced gemstones, and hand-finished clasps for seamless wear.',
    earrings:
      'Handcrafted in our Place Vendôme atelier. Posts and backs in 18k gold with comfort-fit engineering for extended wear.',
    bracelets:
      'Handcrafted in our Place Vendôme atelier. Articulated links, hidden clasps, and hand-set stones throughout.',
    gemstones:
      'Certified loose stones selected by our gemologists. Each arrives with full provenance documentation and Maison presentation.',
  };

  const DEFAULT_DESCRIPTIONS = {
    1: 'A masterpiece of shadow and light. Sculpted in 18k blackened gold and set with a singular emerald-cut onyx, surrounded by a pavé of hidden white diamonds.',
    2: 'An uninterrupted river of light — round brilliant diamonds set in 18k gold links, designed to catch every gesture.',
    3: 'Minimal constellations for the ear. VVS diamonds in mirror-polished gold settings, balanced for everyday radiance.',
    4: 'Deep noir brilliance — a cushion-cut black diamond held in platinum with architectural restraint.',
    5: 'Sapphires the colour of midnight ocean, suspended in gold with a soft articulation that moves with you.',
    6: 'A rigid cuff of pure luminosity — pavé diamonds encircle the wrist in a single continuous line of fire.',
    7: 'Imperial green at its centre — a vivid emerald framed in a gold halo of micro-set diamonds.',
    8: 'An oval sapphire pendant on a whisper-thin chain — colour and clarity in perfect equilibrium.',
    9: 'Medium gold hoops scattered with diamonds — classic silhouette, contemporary proportion.',
    10: 'A tennis bracelet in the truest sense — each stone hand-selected for matched fire and flow.',
    11: 'An oval sapphire crowned in warm gold — evening elegance with Parisian restraint.',
    12: 'A cascade of emeralds and diamonds — movement, depth, and a neckline transformed.',
    13: 'A polished onyx signet in gold — bold geometry for the modern collector.',
    14: 'A pear diamond drop that catches the light with every turn — refined, never loud.',
    15: 'Round sapphires in gold — saturated blue in a stud format of quiet confidence.',
    16: 'A wide gold cuff set with emeralds — sculptural presence for the wrist.',
    17: 'A round brilliant solitaire on a fine gold band — timeless, distilled, unmistakably Maison.',
    18: 'A geometric diamond pendant — architectural lines on an almost invisible chain.',
    19: 'A museum-quality emerald crystal — colour and clarity reserved for the connoisseur.',
    20: 'Midnight onyx in its purest form — a rare stone for bespoke settings.',
    21: 'A celestial sapphire of exceptional depth — the foundation of a bespoke jewel.',
  };

  const DEFAULT_PRODUCTS = [
    { id: 1, name: "L'Eclipsé Ring", category: 'rings', gemstone: 'onyx', price: '€18.400', numericPrice: 18400, img: 'shop1' },
    { id: 2, name: 'Riveria Necklace', category: 'necklaces', gemstone: 'diamond', price: '€12.500', numericPrice: 12500, img: 'shop2' },
    { id: 3, name: 'Astral Studs', category: 'earrings', gemstone: 'diamond', price: '€4.800', numericPrice: 4800, img: 'shop3' },
    { id: 4, name: 'Diamant Noir', category: 'rings', gemstone: 'onyx', price: '€8.200', numericPrice: 8200, img: 'shop4' },
    { id: 5, name: 'Océan Earrings', category: 'earrings', gemstone: 'sapphire', price: '€6.100', numericPrice: 6100, img: 'shop5' },
    { id: 6, name: 'Lumière Bangle', category: 'bracelets', gemstone: 'diamond', price: '€22.000', numericPrice: 22000, img: 'shop6' },
    { id: 7, name: 'Emerald Glaze', category: 'rings', gemstone: 'emerald', price: '€24.500', numericPrice: 24500, img: 'shop7' },
    { id: 8, name: 'Starlet Pendant', category: 'necklaces', gemstone: 'sapphire', price: '€9.300', numericPrice: 9300, img: 'shop8' },
    { id: 9, name: 'Moonlit Hoops', category: 'earrings', gemstone: 'diamond', price: '€3.900', numericPrice: 3900, img: 'shop9' },
    { id: 10, name: 'Solaris Bracelet', category: 'bracelets', gemstone: 'diamond', price: '€15.200', numericPrice: 15200, img: 'shop10' },
    { id: 11, name: 'Vesper Ring', category: 'rings', gemstone: 'sapphire', price: '€7.400', numericPrice: 7400, img: 'shop11' },
    { id: 12, name: 'Iris Necklace', category: 'necklaces', gemstone: 'emerald', price: '€32.000', numericPrice: 32000, img: 'shop13' },
    { id: 13, name: 'Midnight Band', category: 'rings', gemstone: 'onyx', price: '€5.600', numericPrice: 5600, img: 'shop14' },
    { id: 14, name: 'Celestial Drop', category: 'necklaces', gemstone: 'diamond', price: '€21.000', numericPrice: 21000, img: 'shop15' },
    { id: 15, name: 'Azure Studs', category: 'earrings', gemstone: 'sapphire', price: '€4.200', numericPrice: 4200, img: 'shop16' },
    { id: 16, name: 'Verdant Cuff', category: 'bracelets', gemstone: 'emerald', price: '€19.800', numericPrice: 19800, img: 'shop17' },
    { id: 17, name: 'Nova Ring', category: 'rings', gemstone: 'diamond', price: '€11.500', numericPrice: 11500, img: 'shop18' },
    { id: 18, name: 'Glacier Pendant', category: 'necklaces', gemstone: 'diamond', price: '€14.300', numericPrice: 14300, img: 'shop19' },
    { id: 19, name: 'Imperial Emerald', category: 'gemstones', gemstone: 'emerald', price: '€42.000', numericPrice: 42000, img: 'gem1' },
    { id: 20, name: 'Midnight Onyx', category: 'gemstones', gemstone: 'onyx', price: '€3.500', numericPrice: 3500, img: 'gem2' },
    { id: 21, name: 'Celestial Sapphire', category: 'gemstones', gemstone: 'sapphire', price: '€28.000', numericPrice: 28000, img: 'gem3' },
  ].map((p) => enrichProduct(p, DEFAULT_DESCRIPTIONS[p.id]));

  function enrichProduct(raw, descriptionOverride) {
    const category = raw.category || 'rings';
    const desc =
      raw.description ||
      descriptionOverride ||
      `A one-of-a-kind ${raw.gemstone || 'fine'} piece from the Maison archive.`;
    return {
      id: Number(raw.id),
      name: String(raw.name || 'Untitled Piece'),
      category,
      gemstone: raw.gemstone || 'diamond',
      price: raw.price || formatPrice(raw.numericPrice || 0),
      numericPrice: Number(raw.numericPrice) || 0,
      img: raw.img || '',
      description: desc,
      materials: raw.materials || CATEGORY_MATERIALS[category] || CATEGORY_MATERIALS.rings,
      inStock: raw.inStock !== false,
      stockQty: raw.stockQty == null ? null : Number(raw.stockQty),
      featured: Boolean(raw.featured),
      sku: raw.sku || `MDL-${String(raw.id).padStart(4, '0')}`,
      tags: Array.isArray(raw.tags) ? raw.tags : [],
      updatedAt: raw.updatedAt || new Date().toISOString(),
    };
  }

  function formatPrice(amount) {
    const n = Number(amount) || 0;
    const whole = Math.round(n).toString();
    const withDots = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `€${withDots}`;
  }

  function parsePriceInput(value) {
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    const digits = String(value || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function productImg(src) {
    if (!src) return '';
    if (src.startsWith('data:') || src.startsWith('http') || src.includes('/') || src.endsWith('.png')) {
      return src;
    }
    return `images/shop/${src}.png`;
  }

  function readStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.products)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeStorage(products) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STORAGE_VERSION,
        updatedAt: new Date().toISOString(),
        products,
      })
    );
    try {
      global.dispatchEvent(new CustomEvent('maison-catalog-updated', { detail: { products } }));
    } catch {
      /* ignore */
    }
  }

  function getProducts() {
    const stored = readStorage();
    if (stored && stored.products.length) {
      return stored.products.map((p) => enrichProduct(p, DEFAULT_DESCRIPTIONS[p.id]));
    }
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  }

  function saveProducts(products) {
    const normalized = products.map((p) => enrichProduct(p, DEFAULT_DESCRIPTIONS[p.id]));
    writeStorage(normalized);
    return normalized;
  }

  function getProductById(id) {
    return getProducts().find((p) => String(p.id) === String(id));
  }

  function getNextId(products) {
    const ids = products.map((p) => Number(p.id)).filter((n) => !Number.isNaN(n));
    return ids.length ? Math.max(...ids) + 1 : 1;
  }

  function upsertProduct(product) {
    const products = getProducts();
    const idx = products.findIndex((p) => String(p.id) === String(product.id));
    const payload = enrichProduct(
      {
        ...product,
        numericPrice: parsePriceInput(product.numericPrice ?? product.price),
        price: product.price || formatPrice(parsePriceInput(product.numericPrice)),
        updatedAt: new Date().toISOString(),
      },
      DEFAULT_DESCRIPTIONS[product.id]
    );
    if (idx >= 0) products[idx] = payload;
    else products.push(payload);
    return saveProducts(products);
  }

  function deleteProduct(id) {
    const products = getProducts().filter((p) => String(p.id) !== String(id));
    return saveProducts(products);
  }

  function resetToDefaults() {
    localStorage.removeItem(STORAGE_KEY);
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  }

  function exportCatalog() {
    return JSON.stringify({ version: STORAGE_VERSION, products: getProducts() }, null, 2);
  }

  function importCatalog(jsonString) {
    const parsed = JSON.parse(jsonString);
    const list = Array.isArray(parsed) ? parsed : parsed.products;
    if (!Array.isArray(list)) throw new Error('Invalid catalog format');
    return saveProducts(list);
  }

  const CATEGORY_LABELS = {
    rings: 'Les Bagues',
    necklaces: 'Les Colliers',
    earrings: 'Les Boucles',
    bracelets: 'Les Bracelets',
    gemstones: 'Gemstones',
    all: 'All',
  };

  global.MaisonCatalog = {
    STORAGE_KEY,
    DEFAULT_PRODUCTS,
    CATEGORY_LABELS,
    CATEGORY_MATERIALS,
    getProducts,
    saveProducts,
    getProductById,
    upsertProduct,
    deleteProduct,
    resetToDefaults,
    exportCatalog,
    importCatalog,
    enrichProduct,
    formatPrice,
    parsePriceInput,
    productImg,
    getNextId,
  };
})(typeof window !== 'undefined' ? window : globalThis);
