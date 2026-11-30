import type { GiftProduct } from '../types';

// Hinglish & natural-language synonym dictionary so search understands user intent
const SYNONYM_GROUPS: Record<string, string[]> = {
  kapde: ['clothing', 'apparel', 'shirt', 'kurta', 'hoodie', 'sweater', 'silk', 'sneaker', 'dress'],
  kapda: ['clothing', 'apparel', 'shirt', 'kurta', 'hoodie', 'sweater', 'silk'],
  clothes: ['clothing', 'apparel', 'shirt', 'kurta', 'hoodie', 'sweater', 'silk'],
  cloth: ['clothing', 'apparel', 'shirt', 'kurta', 'hoodie', 'sweater'],
  joota: ['sneakers', 'footwear', 'shoes', 'loafers'],
  shoes: ['sneakers', 'footwear', 'loafers'],
  ghadi: ['watch', 'timepiece', 'chronograph'],
  gahna: ['jewellery', 'jewelry', 'necklace', 'pearl', 'earrings', 'bracelet'],
  jewellery: ['jewelry', 'necklace', 'pearl', 'earrings', 'bracelet', 'pendant'],
  jewelry: ['jewellery', 'necklace', 'pearl', 'earrings', 'bracelet', 'pendant'],
  phool: ['flowers', 'bouquet', 'peonies', 'roses', 'floral', 'orchid'],
  guldasta: ['flowers', 'bouquet', 'peonies', 'roses'],
  paudha: ['plant', 'jade', 'bonsai', 'planter', 'succulent'],
  itr: ['perfume', 'parfum', 'fragrance', 'oud', 'scent'],
  khushboo: ['perfume', 'parfum', 'candle', 'diffuser', 'fragrance', 'scent'],
  scent: ['perfume', 'parfum', 'candle', 'diffuser', 'fragrance'],
  mithai: ['chocolate', 'truffle', 'hamper', 'macaron', 'cake'],
  chai: ['tea', 'matcha', 'mug', 'hamper'],
  husband: ['for him', 'watch', 'shirt', 'wallet', 'perfume', 'kurta'],
  wife: ['for her', 'jewellery', 'pearl', 'silk', 'stole', 'perfume', 'flowers'],
  mom: ['for parents', 'for her', 'silk', 'tea', 'plant', 'candle', 'peonies'],
  dad: ['for parents', 'for him', 'watch', 'kurta', 'leather', 'wallet', 'shirt'],
  maa: ['for parents', 'for her', 'silk', 'stole', 'jewellery', 'plant'],
  papa: ['for parents', 'for him', 'watch', 'kurta', 'wallet', 'shirt'],
  bhai: ['for him', 'hoodie', 'sneakers', 'headphones', 'watch', 'wallet'],
  behen: ['for her', 'jewellery', 'cake', 'perfume', 'stole', 'headphones'],
  sister: ['for her', 'jewellery', 'cake', 'perfume', 'stole'],
  brother: ['for him', 'hoodie', 'sneakers', 'headphones', 'watch'],
  friend: ['for friends', 'cake', 'hoodie', 'headphones', 'mug', 'plant'],
  diwali: ['festive', 'kurta', 'hamper', 'candle', 'silk'],
  shaadi: ['wedding', 'silk', 'kurta', 'jewellery', 'watch'],
};

export interface ParsedSearchQuery {
  maxPrice?: number;
  minPrice?: number;
  tokens: string[];
  detectedHints: string[];
}

export function parseSmartQuery(rawQuery: string): ParsedSearchQuery {
  let text = rawQuery.trim().toLowerCase();
  const detectedHints: string[] = [];
  let maxPrice: number | undefined;
  let minPrice: number | undefined;

  // Detect budget phrases like "under 2000", "below 1500", "above 3000"
  const underMatch = text.match(/(?:under|below|less than|upto|within)\s*₹?\s*(\d{3,5})/);
  if (underMatch) {
    maxPrice = Number(underMatch[1]);
    detectedHints.push(`Under ₹${maxPrice}`);
    text = text.replace(underMatch[0], ' ');
  }

  const aboveMatch = text.match(/(?:above|over|more than)\s*₹?\s*(\d{3,5})/);
  if (aboveMatch) {
    minPrice = Number(aboveMatch[1]);
    detectedHints.push(`Above ₹${minPrice}`);
    text = text.replace(aboveMatch[0], ' ');
  }

  const stopWords = new Set(['for', 'gift', 'gifts', 'with', 'and', 'in', 'the', 'a', 'to', 'ke', 'liye', 'ka']);
  const rawTokens = text
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  // Check multi-word phrase matches like "for him" / "for her"
  const fullNormalized = rawQuery.toLowerCase();
  if (fullNormalized.includes('for her')) detectedHints.push('For Her');
  if (fullNormalized.includes('for him')) detectedHints.push('For Him');

  return {
    maxPrice,
    minPrice,
    tokens: rawTokens,
    detectedHints,
  };
}

export function matchesSmartSearch(product: GiftProduct, parsed: ParsedSearchQuery): boolean {
  if (parsed.maxPrice !== undefined && product.price > parsed.maxPrice) return false;
  if (parsed.minPrice !== undefined && product.price < parsed.minPrice) return false;

  if (parsed.tokens.length === 0) return true;

  const haystack = [
    product.name,
    product.subtitle,
    product.category,
    product.material,
    product.description,
    ...product.occasions,
    ...product.audience,
    ...(product.searchKeywords ?? []),
    ...product.colors.map((c) => c.name),
  ]
    .join(' ')
    .toLowerCase();

  return parsed.tokens.every((token) => {
    if (haystack.includes(token)) return true;
    const synonyms = SYNONYM_GROUPS[token];
    if (synonyms) {
      return synonyms.some((syn) => haystack.includes(syn));
    }
    return false;
  });
}
