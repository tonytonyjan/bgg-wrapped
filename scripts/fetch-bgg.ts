import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  fetchOwnedCollection,
  fetchPlays,
  fetchThings,
  type BggGameMetadata,
} from './bgg-api.ts';
import { computeWrappedStats } from './compute-stats.ts';

async function downloadGameImage(
  game: BggGameMetadata,
  outputDir: string,
): Promise<string | null> {
  const sourceUrl = game.image ?? game.thumbnail;
  if (!sourceUrl) return null;

  const extMatch = sourceUrl.match(/\.(jpg|jpeg|png|webp)(\?|$)/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const fileName = `${game.id}.${ext}`;
  const absolutePath = path.join(outputDir, fileName);
  const relativePublicPath = `images/games/${fileName}`;

  try {
    await fs.access(absolutePath);
    return relativePublicPath;
  } catch {
    // Not cached yet
  }

  try {
    const res = await fetch(sourceUrl);
    if (!res.ok) {
      console.warn(`[Images] Failed to download ${sourceUrl}: HTTP ${res.status}`);
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.writeFile(absolutePath, buf);
    return relativePublicPath;
  } catch (err) {
    console.warn(`[Images] Error downloading ${sourceUrl}:`, err);
    return null;
  }
}

async function main() {
  const token = process.env.BGG_TOKEN;
  if (!token) {
    throw new Error('Missing BGG_TOKEN environment variable (check .env or GitHub Secrets).');
  }

  const username = process.env.BGG_USERNAME || 'tonytonyjan';
  const year = Number(process.env.WRAPPED_YEAR || 2026);
  const prevYear = year - 1;

  console.log(`Fetching BGG Wrapped data for "${username}" (${year})...`);

  const playsThisYear = await fetchPlays(username, token, {
    mindate: `${year}-01-01`,
    maxdate: `${year}-12-31`,
  });
  console.log(`- Fetched ${playsThisYear.length} play entries in ${year}`);

  const priorPlays = await fetchPlays(username, token, {
    maxdate: `${prevYear}-12-31`,
  });
  const priorPlayedIds = new Set(priorPlays.map((p) => p.objectId));
  console.log(
    `- Fetched ${priorPlays.length} prior play entries (${priorPlayedIds.size} previously played games)`,
  );

  const ownedIds = await fetchOwnedCollection(username, token);
  console.log(`- Fetched ${ownedIds.size} owned games in collection`);

  const baseGameIds = Array.from(
    new Set(playsThisYear.filter((p) => !p.isExpansion).map((p) => p.objectId)),
  );
  console.log(`- Fetching metadata for ${baseGameIds.length} unique base games...`);
  const gamesById = await fetchThings(baseGameIds, token);

  // First pass without local images to identify featured games (or download for all played base games)
  const imageDir = path.resolve(process.cwd(), 'public/images/games');
  await fs.mkdir(imageDir, { recursive: true });

  const localImagePaths = new Map<number, string>();
  const preliminary = computeWrappedStats({
    username,
    year,
    playsThisYear,
    priorPlayedIds,
    ownedIds,
    gamesById,
  });

  const featuredIds = new Set<number>();
  for (const g of preliminary.topGames.byPlays) featuredIds.add(g.id);
  for (const g of preliminary.topGames.byHours) featuredIds.add(g.id);
  for (const g of preliminary.milestones.hIndexGames) featuredIds.add(g.id);
  if (preliminary.weightSpectrum.lightestGame)
    featuredIds.add(preliminary.weightSpectrum.lightestGame.id);
  if (preliminary.weightSpectrum.heaviestGame)
    featuredIds.add(preliminary.weightSpectrum.heaviestGame.id);
  if (preliminary.milestones.topNewDiscovery)
    featuredIds.add(preliminary.milestones.topNewDiscovery.id);
  if (preliminary.designersAndEras.oldestGame)
    featuredIds.add(preliminary.designersAndEras.oldestGame.id);
  if (preliminary.designersAndEras.newestGame)
    featuredIds.add(preliminary.designersAndEras.newestGame.id);

  console.log(`- Caching box art locally for ${featuredIds.size} featured games...`);
  for (const id of featuredIds) {
    const meta = gamesById.get(id);
    if (!meta) continue;
    const rel = await downloadGameImage(meta, imageDir);
    if (rel) {
      localImagePaths.set(id, rel);
    }
  }

  const wrappedData = computeWrappedStats({
    username,
    year,
    playsThisYear,
    priorPlayedIds,
    ownedIds,
    gamesById,
    localImagePaths,
  });

  const dataPath = path.resolve(process.cwd(), 'src/data/wrapped.json');
  await fs.mkdir(path.dirname(dataPath), { recursive: true });
  await fs.writeFile(dataPath, JSON.stringify(wrappedData, null, 2), 'utf-8');

  console.log(`\nDone! Wrote ${dataPath}`);
  console.log(
    `Summary: ${wrappedData.overview.totalPlays} plays, ${wrappedData.overview.uniqueGames} unique games, ${wrappedData.overview.totalHours}h total (${wrappedData.meta.expansionsExcludedCount} expansion entries excluded).`,
  );
  if (wrappedData.topGames.byPlays[0]) {
    console.log(
      `#1 by Plays: ${wrappedData.topGames.byPlays[0].name} (${wrappedData.topGames.byPlays[0].plays} plays)`,
    );
  }
  if (wrappedData.topGames.byHours[0]) {
    console.log(
      `#1 by Hours: ${wrappedData.topGames.byHours[0].name} (${wrappedData.topGames.byHours[0].hours}h)`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
