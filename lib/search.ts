import { artisanDirectory, type ArtisanProfile } from './artisan-directory';
import { exhibits, museumArtisan, museumName, type Exhibit } from './exhibition';
import { products, type Product } from './products';

export function normalizeVietnamese(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ');
}

export function matchesSearch(query: string, ...fields: (string | undefined)[]): boolean {
  const normalizedQuery = normalizeVietnamese(query);
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(' ');
  const haystack = normalizeVietnamese(fields.filter(Boolean).join(' '));
  return tokens.every(token => haystack.includes(token));
}

export function searchProducts(query: string): Product[] {
  return products.filter(product =>
    matchesSearch(query, product.name, product.maker, product.category, product.technique),
  );
}

export function searchArtisans(query: string): ArtisanProfile[] {
  return artisanDirectory.filter(profile =>
    matchesSearch(query, profile.name, profile.specialty, profile.product.technique, profile.status, profile.summary),
  );
}

export function searchExhibits(query: string): Exhibit[] {
  return exhibits.filter(exhibit =>
    matchesSearch(query, exhibit.title, exhibit.technique, exhibit.finish, exhibit.intro, museumName, museumArtisan),
  );
}
