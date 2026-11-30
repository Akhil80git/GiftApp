import type { GiftCategory, GiftProduct } from '../types';

export function getSimilarProducts(
  current: GiftProduct,
  allProducts: GiftProduct[],
  limit = 10
): GiftProduct[] {
  const scored = allProducts
    .filter((p) => p.id !== current.id)
    .map((candidate) => {
      let score = 0;

      if (candidate.category === current.category) score += 50;

      // Boost matching main visual style / keywords
      const sharedKeywords = (candidate.searchKeywords ?? []).filter((kw) =>
        (current.searchKeywords ?? []).includes(kw)
      ).length;
      score += sharedKeywords * 14;

      // Boost overlapping occasions and audience
      const sharedOccasions = candidate.occasions.filter((o) =>
        current.occasions.includes(o)
      ).length;
      score += sharedOccasions * 8;

      const sharedAudience = candidate.audience.filter((a) =>
        current.audience.includes(a)
      ).length;
      score += sharedAudience * 10;

      // Price proximity bonus (within ±45%)
      const priceDiffRatio = Math.abs(candidate.price - current.price) / Math.max(current.price, 1);
      if (priceDiffRatio <= 0.25) score += 16;
      else if (priceDiffRatio <= 0.45) score += 8;

      // Same primary photo style gets mild preference for cohesive lookalike suggestions
      if (candidate.imageSrc === current.imageSrc) score += 12;

      return { product: candidate, score };
    })
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);

  return scored.slice(0, limit).map((s) => s.product);
}

const COMPLEMENTARY_CATEGORIES: Record<
  Exclude<GiftCategory, 'All Gifts'>,
  Exclude<GiftCategory, 'All Gifts'>[]
> = {
  'Clothing & Apparel': ['Flowers & Plants', 'Perfumes & Home', 'Jewellery & Watches'],
  'Jewellery & Watches': ['Flowers & Plants', 'Perfumes & Home', 'Cakes & Hampers'],
  'Bags & Leather': ['Personalized & Tech', 'Perfumes & Home', 'Clothing & Apparel'],
  'Cakes & Hampers': ['Flowers & Plants', 'Perfumes & Home', 'Personalized & Tech'],
  'Flowers & Plants': ['Cakes & Hampers', 'Perfumes & Home', 'Jewellery & Watches'],
  'Perfumes & Home': ['Flowers & Plants', 'Cakes & Hampers', 'Jewellery & Watches'],
  'Personalized & Tech': ['Bags & Leather', 'Cakes & Hampers', 'Clothing & Apparel'],
};

export function getPairedProducts(
  current: GiftProduct,
  allProducts: GiftProduct[],
  limit = 6
): GiftProduct[] {
  const targetCategories = COMPLEMENTARY_CATEGORIES[current.category] ?? [];

  const scored = allProducts
    .filter((p) => p.id !== current.id && targetCategories.includes(p.category))
    .map((candidate) => {
      let score = 0;
      const catPriority = targetCategories.indexOf(candidate.category);
      if (catPriority !== -1) {
        score += (3 - catPriority) * 15;
      }

      const sharedAudience = candidate.audience.filter((a) =>
        current.audience.includes(a)
      ).length;
      score += sharedAudience * 12;

      const sharedOccasions = candidate.occasions.filter((o) =>
        current.occasions.includes(o)
      ).length;
      score += sharedOccasions * 8;

      // Prefer sensible add-on price range
      if (candidate.price <= 2500) score += 10;

      return { product: candidate, score };
    })
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);

  return scored.slice(0, limit).map((s) => s.product);
}
