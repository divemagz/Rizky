import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_BRANDS_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'brands');

const REQUIRED_COLORS = ['bg', 'surface', 'primary', 'accent', 'text', 'muted'];

export function listBrands(root = DEFAULT_BRANDS_ROOT) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && existsSync(join(root, d.name, 'brand.json')))
    .map((d) => d.name)
    .sort();
}

/** Baca studio/brands/<slug>/brand.json dan validasi field wajib. */
export function loadBrand(slug, root = DEFAULT_BRANDS_ROOT) {
  const file = join(root, slug, 'brand.json');
  if (!existsSync(file)) {
    throw new Error(`Brand "${slug}" tidak ditemukan. Tersedia: ${listBrands(root).join(', ') || '(belum ada)'}`);
  }
  let brand;
  try {
    brand = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`brand.json milik "${slug}" bukan JSON yang valid: ${e.message}`);
  }
  const missing = REQUIRED_COLORS.filter((k) => !brand.colors?.[k]);
  if (missing.length) throw new Error(`brand.json "${slug}": colors belum lengkap (kurang: ${missing.join(', ')})`);
  return {
    slug,
    name: brand.name ?? slug,
    handle: brand.handle ?? '',
    tagline: brand.tagline ?? '',
    logoText: brand.logoText ?? (brand.name ?? slug).slice(0, 2).toUpperCase(),
    colors: brand.colors,
    fonts: { heading: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', arabic: 'Noto Naskh Arabic', ...brand.fonts },
    contact: brand.contact ?? {},
    legal: brand.legal ?? '',
    music: brand.music ?? 'tanpa-musik',
    style: brand.style ?? 'elegan-gelap',
  };
}
