import type {
  ArchetypeInfo,
  DailyPlay,
  DesignerStat,
  GameSummary,
  LocationStat,
  MarathonDay,
  MonthStat,
  RankedTag,
  TimeComparison,
  WeekdayStat,
  WeightBucket,
  WrappedData,
} from '../src/types/wrapped.ts';
import type { BggGameMetadata, RawBggPlay } from './bgg-api.ts';

export interface ComputeStatsInput {
  username: string;
  year: number;
  playsThisYear: RawBggPlay[];
  priorPlayedIds: Set<number>;
  ownedIds: Set<number>;
  gamesById: Map<number, BggGameMetadata>;
  localImagePaths?: Map<number, string>;
  generatedAt?: string;
}

const MONTH_LABELS = [
  '1月',
  '2月',
  '3月',
  '4月',
  '5月',
  '6月',
  '7月',
  '8月',
  '9月',
  '10月',
  '11月',
  '12月',
];

const WEEKDAY_LABELS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatDateYmd(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildTimeComparisons(totalHours: number): TimeComparison[] {
  const lotrTrilogies = round1(totalHours / 11.4);
  const tokyoFlights = round1(totalHours / 3.2);
  const workdays = round1(totalHours / 8);

  return [
    {
      label: '《魔戒》加長版三部曲',
      value: `${lotrTrilogies} 遍`,
      emoji: '🧙',
    },
    {
      label: '台北飛東京航程',
      value: `${tokyoFlights} 趟`,
      emoji: '✈️',
    },
    {
      label: '完整 8 小時上班日',
      value: `${workdays} 天`,
      emoji: '⚡',
    },
  ];
}

function determineArchetype(
  avgWeight: number,
  topMechanics: RankedTag[],
  topCategories: RankedTag[],
): ArchetypeInfo {
  const mechNames = topMechanics.map((m) => m.name.toLowerCase());
  const catNames = topCategories.map((c) => c.name.toLowerCase());
  const allTags = [...mechNames, ...catNames];

  const has = (keywords: string[]) =>
    allTags.some((tag) => keywords.some((kw) => tag.includes(kw)));

  if (avgWeight >= 3.2) {
    return {
      title: '重策歐陸建築師',
      tagline: '規則書再厚都不怕，引擎越複雜越上癮。',
      description:
        '你熱愛深度策略沙盒，把每一回合都玩成一場極致的最佳化腦力激盪。',
      emoji: '🧠',
      accentFrom: '#f97316',
      accentTo: '#ec4899',
      topMechanics,
      topCategories,
      avgWeight,
    };
  }

  if (has(['cooperative', 'campaign', 'scenario', 'solo'])) {
    return {
      title: '合作劇本說書人',
      tagline: '大家一條心對抗遊戲，要贏一起贏、要滅一起滅。',
      description:
        '緊湊的劇情張力、默契十足的團隊合作，以及桌邊共享的熱血瞬間，構成了你今年的桌遊主旋律。',
      emoji: '🗺️',
      accentFrom: '#8b5cf6',
      accentTo: '#06b6d4',
      topMechanics,
      topCategories,
      avgWeight,
    };
  }

  if (has(['deck', 'bag', 'pool building', 'hand management', 'drafting'])) {
    return {
      title: '卡牌連技戰術家',
      tagline: '每一次抽牌，都是神級 Combo 的起點。',
      description:
        '你擅長精準的手牌管理與輪抽節奏，總能把起手牌一步步打成華麗連段。',
      emoji: '🃏',
      accentFrom: '#ec4899',
      accentTo: '#eab308',
      topMechanics,
      topCategories,
      avgWeight,
    };
  }

  if (avgWeight > 0 && avgWeight < 2.0) {
    return {
      title: '派對氣氛製造機',
      tagline: '秒懂規則、笑聲不斷，一場接一場停不下來。',
      description:
        '你總能用輕快好上手的遊戲炒熱全場氣氛，讓桌邊每個人都捨不得離席。',
      emoji: '🎉',
      accentFrom: '#10b981',
      accentTo: '#3b82f6',
      topMechanics,
      topCategories,
      avgWeight,
    };
  }

  return {
    title: '全能桌遊策略家',
    tagline: '從輕快小品到燒腦中策，什麼局都接得住。',
    description:
      '你在深度決策與輕鬆互動之間游刃有餘，無論今晚開哪一盒都能玩得盡興。',
    emoji: '🎲',
    accentFrom: '#6366f1',
    accentTo: '#ec4899',
    topMechanics,
    topCategories,
    avgWeight,
  };
}

function computeStreak(datesSet: Set<string>): {
  days: number;
  range: string | null;
} {
  if (datesSet.size === 0) return { days: 0, range: null };

  const sorted = Array.from(datesSet).sort();
  let bestLen = 1;
  let bestStart = sorted[0];
  let bestEnd = sorted[0];

  let currLen = 1;
  let currStart = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    const prevMs = Date.parse(`${sorted[i - 1]}T00:00:00Z`);
    const currMs = Date.parse(`${sorted[i]}T00:00:00Z`);
    const diffDays = Math.round((currMs - prevMs) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currLen += 1;
      if (currLen > bestLen) {
        bestLen = currLen;
        bestStart = currStart;
        bestEnd = sorted[i];
      }
    } else {
      currLen = 1;
      currStart = sorted[i];
    }
  }

  const range = bestLen > 1 ? `${bestStart} → ${bestEnd}` : bestStart;
  return { days: bestLen, range };
}

export function computeWrappedStats(input: ComputeStatsInput): WrappedData {
  const {
    username,
    year,
    playsThisYear,
    priorPlayedIds,
    ownedIds,
    gamesById,
    localImagePaths = new Map<number, string>(),
    generatedAt = new Date().toISOString(),
  } = input;

  const basePlays = playsThisYear.filter((p) => !p.isExpansion);
  const expansionsExcludedCount = playsThisYear.length - basePlays.length;

  // Per-game aggregation
  const gameAgg = new Map<
    number,
    { id: number; name: string; plays: number; minutes: number }
  >();

  // Calendar aggregation
  const monthAgg: MonthStat[] = MONTH_LABELS.map((label, idx) => ({
    month: idx + 1,
    label,
    plays: 0,
    minutes: 0,
  }));
  const weekdayAgg: WeekdayStat[] = WEEKDAY_LABELS.map((label, idx) => ({
    day: idx,
    label,
    plays: 0,
  }));
  const dayAgg = new Map<
    string,
    { plays: number; minutes: number; games: Map<string, number> }
  >();

  // Location aggregation
  const locationAgg = new Map<string, { plays: number; minutes: number }>();
  let loggedLocationPlays = 0;

  let totalPlays = 0;
  let totalMinutes = 0;

  for (const play of basePlays) {
    const meta = gamesById.get(play.objectId);
    const playsCount = Math.max(1, play.quantity);
    const fallbackMinutes = (meta?.playingTime && meta.playingTime > 0 ? meta.playingTime : 30) * playsCount;
    const minutes = play.length > 0 ? play.length : fallbackMinutes;
    const displayName = meta?.name ?? play.name;

    totalPlays += playsCount;
    totalMinutes += minutes;

    // Game totals
    const existing = gameAgg.get(play.objectId);
    if (existing) {
      existing.plays += playsCount;
      existing.minutes += minutes;
    } else {
      gameAgg.set(play.objectId, {
        id: play.objectId,
        name: displayName,
        plays: playsCount,
        minutes,
      });
    }

    // Calendar totals
    if (/^\d{4}-\d{2}-\d{2}$/.test(play.date)) {
      const dt = new Date(`${play.date}T00:00:00Z`);
      const mIdx = dt.getUTCMonth();
      const wIdx = dt.getUTCDay();
      if (monthAgg[mIdx]) {
        monthAgg[mIdx].plays += playsCount;
        monthAgg[mIdx].minutes += minutes;
      }
      if (weekdayAgg[wIdx]) {
        weekdayAgg[wIdx].plays += playsCount;
      }

      const dayEntry = dayAgg.get(play.date);
      if (dayEntry) {
        dayEntry.plays += playsCount;
        dayEntry.minutes += minutes;
        dayEntry.games.set(
          displayName,
          (dayEntry.games.get(displayName) ?? 0) + minutes,
        );
      } else {
        dayAgg.set(play.date, {
          plays: playsCount,
          minutes,
          games: new Map([[displayName, minutes]]),
        });
      }
    }

    // Location totals
    if (play.location) {
      loggedLocationPlays += playsCount;
      const loc = locationAgg.get(play.location);
      if (loc) {
        loc.plays += playsCount;
        loc.minutes += minutes;
      } else {
        locationAgg.set(play.location, { plays: playsCount, minutes });
      }
    }
  }

  // Build GameSummary list
  const gameSummaries: GameSummary[] = Array.from(gameAgg.values()).map((g) => {
    const meta = gamesById.get(g.id);
    const image =
      localImagePaths.get(g.id) ?? meta?.image ?? meta?.thumbnail ?? null;
    return {
      id: g.id,
      name: g.name,
      plays: g.plays,
      minutes: g.minutes,
      hours: round1(g.minutes / 60),
      weight: meta?.weight ?? 0,
      yearPublished: meta?.yearPublished ?? 0,
      image,
      owned: ownedIds.has(g.id),
      isNewToYou: !priorPlayedIds.has(g.id),
      designers: meta?.designers ?? [],
    };
  });

  // Top games
  const byPlays = [...gameSummaries]
    .sort((a, b) => b.plays - a.plays || b.minutes - a.minutes)
    .slice(0, 5);
  const byHours = [...gameSummaries]
    .sort((a, b) => b.minutes - a.minutes || b.plays - a.plays)
    .slice(0, 5);
  const sameTopGame =
    byPlays.length > 0 && byHours.length > 0 && byPlays[0].id === byHours[0].id;

  // Mechanics & Categories weighted by plays
  const mechCounts = new Map<string, number>();
  const catCounts = new Map<string, number>();
  let weightedSum = 0;
  let weightedMinutes = 0;

  const weightBuckets: WeightBucket[] = [
    { label: '輕策', range: '1.0–1.8', minutes: 0, percentage: 0 },
    { label: '中輕', range: '1.8–2.4', minutes: 0, percentage: 0 },
    { label: '中策', range: '2.4–3.1', minutes: 0, percentage: 0 },
    { label: '中重', range: '3.1–3.8', minutes: 0, percentage: 0 },
    { label: '重策', range: '3.8–5.0', minutes: 0, percentage: 0 },
  ];

  for (const g of gameSummaries) {
    const meta = gamesById.get(g.id);
    if (meta) {
      for (const m of meta.mechanics) {
        mechCounts.set(m, (mechCounts.get(m) ?? 0) + g.plays);
      }
      for (const c of meta.categories) {
        catCounts.set(c, (catCounts.get(c) ?? 0) + g.plays);
      }
      if (meta.weight > 0 && g.minutes > 0) {
        weightedSum += meta.weight * g.minutes;
        weightedMinutes += g.minutes;
        if (meta.weight < 1.8) weightBuckets[0].minutes += g.minutes;
        else if (meta.weight < 2.4) weightBuckets[1].minutes += g.minutes;
        else if (meta.weight < 3.1) weightBuckets[2].minutes += g.minutes;
        else if (meta.weight < 3.8) weightBuckets[3].minutes += g.minutes;
        else weightBuckets[4].minutes += g.minutes;
      }
    }
  }

  for (const bucket of weightBuckets) {
    bucket.percentage =
      weightedMinutes > 0
        ? Math.round((bucket.minutes / weightedMinutes) * 100)
        : 0;
  }

  const averageWeight =
    weightedMinutes > 0 ? round2(weightedSum / weightedMinutes) : 0;

  const toRankedTags = (map: Map<string, number>): RankedTag[] =>
    Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, plays]) => ({
        name,
        plays,
        percentage: totalPlays > 0 ? Math.round((plays / totalPlays) * 100) : 0,
      }));

  const topMechanics = toRankedTags(mechCounts);
  const topCategories = toRankedTags(catCounts);
  const archetype = determineArchetype(averageWeight, topMechanics, topCategories);

  // Lightest & heaviest
  const gamesWithWeight = gameSummaries.filter((g) => g.weight > 0);
  const lightestGame =
    [...gamesWithWeight].sort((a, b) => a.weight - b.weight || b.plays - a.plays)[0] ??
    null;
  const heaviestGame =
    [...gamesWithWeight].sort((a, b) => b.weight - a.weight || b.plays - a.plays)[0] ??
    null;

  // Calendar stats
  const busiestMonth = [...monthAgg].sort(
    (a, b) => b.plays - a.plays || b.minutes - a.minutes,
  )[0];
  const favoriteWeekday = [...weekdayAgg].sort((a, b) => b.plays - a.plays)[0];

  const streak = computeStreak(new Set(dayAgg.keys()));

  let marathonDay: MarathonDay | null = null;
  for (const [date, entry] of dayAgg.entries()) {
    if (
      !marathonDay ||
      entry.minutes > marathonDay.minutes ||
      (entry.minutes === marathonDay.minutes && entry.plays > marathonDay.plays)
    ) {
      marathonDay = {
        date,
        plays: entry.plays,
        minutes: entry.minutes,
        hours: round1(entry.minutes / 60),
        games: Array.from(entry.games.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([name]) => name),
      };
    }
  }

  // Full-year daily heatmap
  const dailyHeatmap: DailyPlay[] = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  const endDate = new Date(Date.UTC(year, 11, 31));
  while (cursor <= endDate) {
    const key = formatDateYmd(cursor);
    const entry = dayAgg.get(key);
    dailyHeatmap.push({
      date: key,
      plays: entry?.plays ?? 0,
      minutes: entry?.minutes ?? 0,
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  // Locations
  const topLocations: LocationStat[] = Array.from(locationAgg.entries())
    .sort((a, b) => b[1].plays - a[1].plays || b[1].minutes - a[1].minutes)
    .slice(0, 5)
    .map(([name, val]) => ({
      name,
      plays: val.plays,
      minutes: val.minutes,
      hours: round1(val.minutes / 60),
      percentage:
        loggedLocationPlays > 0
          ? Math.round((val.plays / loggedLocationPlays) * 100)
          : 0,
    }));

  // H-Index
  const sortedByPlays = [...gameSummaries].sort(
    (a, b) => b.plays - a.plays || b.minutes - a.minutes,
  );
  let hIndex = 0;
  for (let i = 0; i < sortedByPlays.length; i++) {
    if (sortedByPlays[i].plays >= i + 1) {
      hIndex = i + 1;
    } else {
      break;
    }
  }
  const hIndexGames = sortedByPlays.slice(0, hIndex);

  // New-to-You & Ownership
  const newGames = gameSummaries.filter((g) => g.isNewToYou);
  const topNewDiscovery =
    [...newGames].sort((a, b) => b.plays - a.plays || b.minutes - a.minutes)[0] ??
    null;

  let ownedPlays = 0;
  let ownedUniqueGames = 0;
  for (const g of gameSummaries) {
    if (g.owned) {
      ownedPlays += g.plays;
      ownedUniqueGames += 1;
    }
  }
  const borrowedPlays = Math.max(0, totalPlays - ownedPlays);
  const ownedPercentage =
    totalPlays > 0 ? Math.round((ownedPlays / totalPlays) * 100) : 0;

  // Designers & Eras (ranked by playing hours)
  const designerAgg = new Map<
    string,
    { plays: number; minutes: number; games: Map<string, number> }
  >();
  for (const g of gameSummaries) {
    for (const designer of g.designers) {
      if (!designer || designer === '(Uncredited)') continue;
      const entry = designerAgg.get(designer);
      if (entry) {
        entry.plays += g.plays;
        entry.minutes += g.minutes;
        entry.games.set(g.name, (entry.games.get(g.name) ?? 0) + g.minutes);
      } else {
        designerAgg.set(designer, {
          plays: g.plays,
          minutes: g.minutes,
          games: new Map([[g.name, g.minutes]]),
        });
      }
    }
  }

  const topDesigners: DesignerStat[] = Array.from(designerAgg.entries())
    .sort((a, b) => b[1].minutes - a[1].minutes || b[1].plays - a[1].plays)
    .slice(0, 5)
    .map(([name, val]) => {
      const topGame =
        Array.from(val.games.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
      return {
        name,
        plays: val.plays,
        minutes: val.minutes,
        hours: round1(val.minutes / 60),
        uniqueGames: val.games.size,
        topGame,
      };
    });

  const gamesWithYear = gameSummaries.filter((g) => g.yearPublished > 0);
  const oldestGame =
    [...gamesWithYear].sort(
      (a, b) => a.yearPublished - b.yearPublished || b.plays - a.plays,
    )[0] ?? null;
  const newestGame =
    [...gamesWithYear].sort(
      (a, b) => b.yearPublished - a.yearPublished || b.plays - a.plays,
    )[0] ?? null;

  let medianReleaseYear: number | null = null;
  if (gamesWithYear.length > 0) {
    const years = gamesWithYear
      .map((g) => g.yearPublished)
      .sort((a, b) => a - b);
    const mid = Math.floor(years.length / 2);
    medianReleaseYear =
      years.length % 2 === 1
        ? years[mid]
        : Math.round((years[mid - 1] + years[mid]) / 2);
  }

  const totalHours = round1(totalMinutes / 60);

  return {
    meta: {
      username,
      year,
      generatedAt,
      expansionsExcludedCount,
    },
    overview: {
      totalPlays,
      uniqueGames: gameSummaries.length,
      totalMinutes,
      totalHours,
      avgPlayMinutes: totalPlays > 0 ? Math.round(totalMinutes / totalPlays) : 0,
      totalDaysPlayed: dayAgg.size,
      timeComparisons: buildTimeComparisons(totalHours),
    },
    topGames: {
      byPlays,
      byHours,
      sameTopGame,
    },
    archetype,
    weightSpectrum: {
      averageWeight,
      distribution: weightBuckets,
      lightestGame,
      heaviestGame,
    },
    calendar: {
      busiestMonth,
      favoriteWeekday,
      longestStreakDays: streak.days,
      longestStreakRange: streak.range,
      marathonDay,
      monthlyPlays: monthAgg,
      weekdayPlays: weekdayAgg,
      dailyHeatmap,
    },
    locations: {
      totalUniqueLocations: locationAgg.size,
      topLocations,
      loggedLocationPlays,
    },
    milestones: {
      hIndex,
      hIndexGames,
      newToYouCount: newGames.length,
      newToYouPercentage:
        gameSummaries.length > 0
          ? Math.round((newGames.length / gameSummaries.length) * 100)
          : 0,
      topNewDiscovery,
      ownedPlays,
      borrowedPlays,
      ownedPercentage,
      ownedUniqueGames,
      totalOwnedCollection: ownedIds.size,
    },
    designersAndEras: {
      topDesigners,
      oldestGame,
      newestGame,
      medianReleaseYear,
    },
  };
}
