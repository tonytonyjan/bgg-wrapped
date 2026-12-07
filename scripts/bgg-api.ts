import { XMLParser } from 'fast-xml-parser';

export interface RawBggPlay {
  id: number;
  date: string;
  quantity: number;
  length: number;
  location: string;
  objectId: number;
  name: string;
  isExpansion: boolean;
}

export interface BggGameMetadata {
  id: number;
  name: string;
  thumbnail: string | null;
  image: string | null;
  yearPublished: number;
  playingTime: number;
  weight: number;
  categories: string[];
  mechanics: string[];
  designers: string[];
}

const BGG_BASE_URL = 'https://boardgamegeek.com/xmlapi2';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseAttributeValue: false,
  trimValues: true,
  isArray: (tagName) =>
    ['play', 'subtype', 'item', 'name', 'link'].includes(tagName),
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchXmlWithRetry(
  url: string,
  token: string,
  maxAttempts = 8,
): Promise<string> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/xml, text/xml',
      },
    });

    if (res.status === 200) {
      return await res.text();
    }

    if (res.status === 202 || res.status === 429 || res.status >= 500) {
      const waitMs = Math.min(1500 * Math.pow(1.6, attempt - 1), 15000);
      console.log(
        `[BGG API] HTTP ${res.status} for ${url} (attempt ${attempt}/${maxAttempts}), retrying in ${Math.round(waitMs)}ms...`,
      );
      await sleep(waitMs);
      continue;
    }

    const body = await res.text().catch(() => '');
    throw new Error(`BGG API error ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }

  throw new Error(`BGG API timed out after ${maxAttempts} attempts for ${url}`);
}

interface ParsedPlayNode {
  '@_id': string;
  '@_date': string;
  '@_quantity'?: string;
  '@_length'?: string;
  '@_location'?: string;
  item?: Array<{
    '@_name': string;
    '@_objectid': string;
    subtypes?: {
      subtype?: Array<{ '@_value': string }>;
    };
  }>;
}

export async function fetchPlays(
  username: string,
  token: string,
  options: { mindate?: string; maxdate?: string } = {},
): Promise<RawBggPlay[]> {
  const allPlays: RawBggPlay[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const params = new URLSearchParams({
      username,
      page: String(page),
    });
    if (options.mindate) params.set('mindate', options.mindate);
    if (options.maxdate) params.set('maxdate', options.maxdate);

    const url = `${BGG_BASE_URL}/plays?${params.toString()}`;
    const xml = await fetchXmlWithRetry(url, token);
    const parsed = xmlParser.parse(xml);

    const playsRoot = parsed?.plays;
    if (!playsRoot) break;

    const total = Number(playsRoot['@_total'] ?? 0);
    totalPages = Math.max(1, Math.ceil(total / 100));

    const playNodes: ParsedPlayNode[] = playsRoot.play ?? [];
    for (const node of playNodes) {
      const item = node.item?.[0];
      if (!item) continue;

      const subtypes = (item.subtypes?.subtype ?? []).map((s) => s['@_value']);
      const isExpansion = subtypes.includes('boardgameexpansion');

      allPlays.push({
        id: Number(node['@_id']),
        date: String(node['@_date'] ?? ''),
        quantity: Math.max(1, Number(node['@_quantity'] ?? 1)),
        length: Math.max(0, Number(node['@_length'] ?? 0)),
        location: String(node['@_location'] ?? '').trim(),
        objectId: Number(item['@_objectid']),
        name: String(item['@_name'] ?? 'Unknown Game'),
        isExpansion,
      });
    }

    page += 1;
    if (page <= totalPages) {
      await sleep(700);
    }
  }

  return allPlays;
}

export async function fetchOwnedCollection(
  username: string,
  token: string,
): Promise<Set<number>> {
  const params = new URLSearchParams({
    username,
    own: '1',
    brief: '1',
  });
  const url = `${BGG_BASE_URL}/collection?${params.toString()}`;
  const xml = await fetchXmlWithRetry(url, token, 10);
  const parsed = xmlParser.parse(xml);

  const owned = new Set<number>();
  const items: Array<{ '@_objectid': string }> = parsed?.items?.item ?? [];
  for (const item of items) {
    const id = Number(item['@_objectid']);
    if (!Number.isNaN(id) && id > 0) {
      owned.add(id);
    }
  }
  return owned;
}

interface ParsedThingNode {
  '@_id': string;
  thumbnail?: string;
  image?: string;
  name?: Array<{ '@_type': string; '@_value': string }>;
  yearpublished?: { '@_value': string };
  playingtime?: { '@_value': string };
  link?: Array<{ '@_type': string; '@_value': string }>;
  statistics?: {
    ratings?: {
      averageweight?: { '@_value': string };
    };
  };
}

export async function fetchThings(
  ids: number[],
  token: string,
): Promise<Map<number, BggGameMetadata>> {
  const result = new Map<number, BggGameMetadata>();
  const uniqueIds = Array.from(new Set(ids)).filter((id) => id > 0);
  const batchSize = 20;

  for (let i = 0; i < uniqueIds.length; i += batchSize) {
    const batch = uniqueIds.slice(i, i + batchSize);
    const url = `${BGG_BASE_URL}/thing?id=${batch.join(',')}&stats=1`;
    const xml = await fetchXmlWithRetry(url, token);
    const parsed = xmlParser.parse(xml);

    const items: ParsedThingNode[] = parsed?.items?.item ?? [];
    for (const item of items) {
      const id = Number(item['@_id']);
      const names = item.name ?? [];
      const primaryName =
        names.find((n) => n['@_type'] === 'primary')?.['@_value'] ??
        names[0]?.['@_value'] ??
        `Game #${id}`;

      const links = item.link ?? [];
      const categories = links
        .filter((l) => l['@_type'] === 'boardgamecategory')
        .map((l) => l['@_value']);
      const mechanics = links
        .filter((l) => l['@_type'] === 'boardgamemechanic')
        .map((l) => l['@_value']);
      const designers = links
        .filter((l) => l['@_type'] === 'boardgamedesigner')
        .map((l) => l['@_value']);

      const weight = Number(
        item.statistics?.ratings?.averageweight?.['@_value'] ?? 0,
      );
      const yearPublished = Number(item.yearpublished?.['@_value'] ?? 0);
      const playingTime = Number(item.playingtime?.['@_value'] ?? 0);

      result.set(id, {
        id,
        name: primaryName,
        thumbnail: typeof item.thumbnail === 'string' ? item.thumbnail : null,
        image: typeof item.image === 'string' ? item.image : null,
        yearPublished: Number.isFinite(yearPublished) ? yearPublished : 0,
        playingTime: Number.isFinite(playingTime) ? playingTime : 0,
        weight: Number.isFinite(weight) ? Math.round(weight * 100) / 100 : 0,
        categories,
        mechanics,
        designers,
      });
    }

    if (i + batchSize < uniqueIds.length) {
      await sleep(800);
    }
  }

  return result;
}
