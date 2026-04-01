import type { ExtractedOrder, OrderLine, LineStatus } from '@/types/order';

// Fabric → Price group mapping
const FABRIC_PRICE_GROUPS: Record<string, number> = {
  'Cara': 1,
  'Event Screen+': 1,
  'Remix': 3,
  'Blazer': 3,
  'Steelcut Trio': 4,
  'Divina': 4,
  'Hallingdal': 2,
  'Fiord': 2,
};

// Article number lookup table
const AI_TABLE = [
  { product_family: 'Optima Floor', width_mm: 840, height_mm: 1900, base_article: '08419', variants: ['R'] },
  { product_family: 'Optima Floor', width_mm: 680, height_mm: 1600, base_article: '06816', variants: ['R'] },
  { product_family: 'Optima Wall',  width_mm: 600, height_mm: 900,  base_article: '06009', variants: [] },
  { product_family: 'Optima Wall',  width_mm: 800, height_mm: 1200, base_article: '08012', variants: [] },
];

const PREFIX = '27';

function resolvePriceGroup(fabric: string): number | null {
  for (const [key, pg] of Object.entries(FABRIC_PRICE_GROUPS)) {
    if (fabric.toLowerCase().startsWith(key.toLowerCase())) return pg;
  }
  return null;
}

function parseDimensions(dim: string): { width: number; height: number } | null {
  const match = dim.match(/(\d+)\s*[x×]\s*(\d+)/i);
  if (!match) return null;
  return { width: parseInt(match[1]), height: parseInt(match[2]) };
}

function suggestsRemovableCover(name: string): boolean {
  return /remov|avtagbar|with cover|löst/i.test(name);
}

export function enrichOrderData(order: ExtractedOrder): ExtractedOrder {
  const enrichedLines: OrderLine[] = order.lines.map((line) => {
    const pg = resolvePriceGroup(line.fabric);

    if (pg === null) {
      return {
        ...line,
        status: 'FABRIC_UNKNOWN' as LineStatus,
        notes: `Okänt tyg: "${line.fabric}" — prisgrupp kunde inte bestämmas.`,
      };
    }

    const dims = parseDimensions(line.dimensions);
    const hasRemovable = suggestsRemovableCover(line.product_name);

    if (line.article_number === 'ARTICLE_MISSING') {
      // Try to find in AI_TABLE
      const match = dims
        ? AI_TABLE.find(
            (entry) =>
              line.product_name.toLowerCase().includes(entry.product_family.toLowerCase()) &&
              entry.width_mm === dims.width &&
              entry.height_mm === dims.height
          )
        : null;

      if (match) {
        const variantCode = hasRemovable && match.variants.includes('R') ? '-R' : '';
        const article = `${PREFIX}-${match.base_article}${variantCode}-${pg}`;
        return {
          ...line,
          article_number: article,
          status: 'ARTICLE_RESOLVED' as LineStatus,
          notes: `Artikelnummer genererat automatiskt från produkttabell.`,
        };
      }

      return {
        ...line,
        status: 'ARTICLE_NOT_FOUND' as LineStatus,
        notes: `Ingen matchning hittades i produkttabellen. Ange artikelnummer manuellt.`,
      };
    }

    // Article number exists — check price group suffix
    const suffixMatch = line.article_number.match(/-(\d+)$/);
    if (suffixMatch) {
      const existingSuffix = parseInt(suffixMatch[1]);
      if (existingSuffix !== pg) {
        const corrected = line.article_number.replace(/-\d+$/, `-${pg}`);
        return {
          ...line,
          article_number: corrected,
          status: 'PG_CORRECTED' as LineStatus,
          notes: `Prisgrupp korrigerad från -${existingSuffix} till -${pg} baserat på tyg "${line.fabric}".`,
        };
      }
    }

    return { ...line, status: 'OK' as LineStatus, notes: line.notes ?? '' };
  });

  return { ...order, lines: enrichedLines };
}
