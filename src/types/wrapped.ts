export interface GameSummary {
  id: number;
  name: string;
  plays: number;
  minutes: number;
  hours: number;
  weight: number;
  yearPublished: number;
  image: string | null;
  owned: boolean;
  isNewToYou: boolean;
  designers: string[];
}

export interface TimeComparison {
  label: string;
  value: string;
  emoji: string;
}

export interface RankedTag {
  name: string;
  plays: number;
  percentage: number;
}

export interface ArchetypeInfo {
  title: string;
  tagline: string;
  description: string;
  emoji: string;
  accentFrom: string;
  accentTo: string;
  topMechanics: RankedTag[];
  topCategories: RankedTag[];
  avgWeight: number;
}

export interface WeightBucket {
  label: string;
  range: string;
  minutes: number;
  percentage: number;
}

export interface MonthStat {
  month: number; // 1-12
  label: string;
  plays: number;
  minutes: number;
}

export interface WeekdayStat {
  day: number; // 0 (Sun) - 6 (Sat)
  label: string;
  plays: number;
}

export interface MarathonDay {
  date: string;
  plays: number;
  minutes: number;
  hours: number;
  games: string[];
}

export interface DailyPlay {
  date: string; // YYYY-MM-DD
  plays: number;
  minutes: number;
}

export interface LocationStat {
  name: string;
  plays: number;
  minutes: number;
  hours: number;
  percentage: number;
}

export interface DesignerStat {
  name: string;
  plays: number;
  minutes: number;
  hours: number;
  uniqueGames: number;
  topGame: string;
}

export interface WrappedData {
  meta: {
    username: string;
    year: number;
    generatedAt: string;
    expansionsExcludedCount: number;
  };
  overview: {
    totalPlays: number;
    uniqueGames: number;
    totalMinutes: number;
    totalHours: number;
    avgPlayMinutes: number;
    totalDaysPlayed: number;
    timeComparisons: TimeComparison[];
  };
  topGames: {
    byPlays: GameSummary[];
    byHours: GameSummary[];
    sameTopGame: boolean;
  };
  archetype: ArchetypeInfo;
  weightSpectrum: {
    averageWeight: number;
    distribution: WeightBucket[];
    lightestGame: GameSummary | null;
    heaviestGame: GameSummary | null;
  };
  calendar: {
    busiestMonth: MonthStat;
    favoriteWeekday: WeekdayStat;
    longestStreakDays: number;
    longestStreakRange: string | null;
    marathonDay: MarathonDay | null;
    monthlyPlays: MonthStat[];
    weekdayPlays: WeekdayStat[];
    dailyHeatmap: DailyPlay[];
  };
  locations: {
    totalUniqueLocations: number;
    topLocations: LocationStat[];
    loggedLocationPlays: number;
  };
  milestones: {
    hIndex: number;
    hIndexGames: GameSummary[];
    newToYouCount: number;
    newToYouPercentage: number;
    topNewDiscovery: GameSummary | null;
    ownedPlays: number;
    borrowedPlays: number;
    ownedPercentage: number;
    ownedUniqueGames: number;
    totalOwnedCollection: number;
  };
  designersAndEras: {
    topDesigners: DesignerStat[];
    oldestGame: GameSummary | null;
    newestGame: GameSummary | null;
    medianReleaseYear: number | null;
  };
}
