/**
 * Centralized asset registry for T.S Power Tools.
 *
 * - Files in `public/` are served from root URLs (e.g. `/images/ts-power-tools-logo.png`)
 *   without Vite filename hashing — ideal for favicons, manifests, and drop-in branding.
 * - Files placed inside `src/assets/` can be imported directly via ES modules
 *   so Vite bundles & hashes them.
 */
export const PUBLIC_ASSETS = {
  logo: '/images/ts-power-tools-logo.png',
  brushCutterShowcase: '/images/brush-cutter-showcase.png',
  earthAugerShowcase: '/images/earth-auger-showcase.png',
  brushCutterGif: '/images/categories/brush-cutter.gif',
  earthAugerGif: '/images/categories/earth-auger.gif',
  chainSawGif: '/images/categories/chain-saw.gif',
  miniTillerGif: '/images/categories/mini-tiller.gif',
  hedgeTrimmerGif: '/images/categories/hedge-trimmer.gif',
  petrolBlowerGif: '/images/categories/petrol-blower.gif',
  sprayerGif: '/images/categories/sprayer.gif',
  nylonTrimmerLineGif: '/images/categories/nylon-trimmer-line.gif',
  sparePartsGif: '/images/categories/spare-parts.gif',
  accessoriesGif: '/images/categories/accessories.gif',
  whyOemBrands: '/images/why/oem-brands.jpg',
  whyCertifiedRepair: '/images/why/certified-repair.jpg',
  whySpareParts: '/images/why/spare-parts.jpg',
  whyFieldSupport: '/images/why/field-support.jpg',
  manifest: '/site.webmanifest',
} as const;

export const HERO_SEQUENCE_CONFIG = {
  frameCount: 228,
  basePath: '/assets/hero_section_frm',
  extension: 'jpg',
  padLength: 4,
} as const;

export function getHeroFrameUrl(frameIndex: number): string {
  const clamped = Math.min(
    HERO_SEQUENCE_CONFIG.frameCount,
    Math.max(1, frameIndex)
  );
  const padded = String(clamped).padStart(HERO_SEQUENCE_CONFIG.padLength, '0');
  return `${HERO_SEQUENCE_CONFIG.basePath}/frame-${padded}.${HERO_SEQUENCE_CONFIG.extension}`;
}

export function getCategoryDefaultMedia(slugOrName?: string): string | null {
  const normalized = (slugOrName || '').toLowerCase().trim();
  if (normalized.includes('chain-saw') || normalized.includes('chain saw')) {
    return PUBLIC_ASSETS.chainSawGif;
  }
  if (normalized.includes('brush-cutter') || normalized.includes('brush cutter')) {
    return PUBLIC_ASSETS.brushCutterGif;
  }
  if (normalized.includes('earth-auger') || normalized.includes('earth auger')) {
    return PUBLIC_ASSETS.earthAugerGif;
  }
  if (normalized.includes('mini-tiller') || normalized.includes('mini tiller')) {
    return PUBLIC_ASSETS.miniTillerGif;
  }
  if (normalized.includes('hedge-trimmer') || normalized.includes('hedge trimmer')) {
    return PUBLIC_ASSETS.hedgeTrimmerGif;
  }
  if (normalized.includes('petrol-blower') || normalized.includes('petrol blower')) {
    return PUBLIC_ASSETS.petrolBlowerGif;
  }
  if (normalized.includes('sprayer')) {
    return PUBLIC_ASSETS.sprayerGif;
  }
  if (normalized.includes('nylon-trimmer') || normalized.includes('nylon trimmer')) {
    return PUBLIC_ASSETS.nylonTrimmerLineGif;
  }
  if (normalized.includes('spare-parts') || normalized.includes('spare parts')) {
    return PUBLIC_ASSETS.sparePartsGif;
  }
  if (normalized.includes('accessories')) {
    return PUBLIC_ASSETS.accessoriesGif;
  }
  return null;
}
