import { describe, expect, it } from 'vitest';
import { computeWrappedStats } from '../compute-stats.ts';
import type { BggGameMetadata, RawBggPlay } from '../bgg-api.ts';

function makeMeta(overrides: Partial<BggGameMetadata> & { id: number; name: string }): BggGameMetadata {
  return {
    thumbnail: null,
    image: null,
    yearPublished: 2020,
    playingTime: 60,
    weight: 2.5,
    categories: ['Strategy'],
    mechanics: ['Hand Management'],
    designers: ['Jane Doe'],
    ...overrides,
  };
}

describe('computeWrappedStats', () => {
  it('excludes boardgameexpansion plays and avoids double-counting hours', () => {
    const playsThisYear: RawBggPlay[] = [
      {
        id: 1,
        date: '2026-11-29',
        quantity: 1,
        length: 240,
        location: 'Home',
        objectId: 100,
        name: 'SETI',
        isExpansion: false,
      },
      {
        id: 2,
        date: '2026-11-29',
        quantity: 1,
        length: 240,
        location: 'Home',
        objectId: 101,
        name: 'SETI: Space Agencies',
        isExpansion: true,
      },
    ];

    const gamesById = new Map<number, BggGameMetadata>([
      [100, makeMeta({ id: 100, name: 'SETI', weight: 3.8, yearPublished: 2024 })],
    ]);

    const res = computeWrappedStats({
      username: 'tonytonyjan',
      year: 2026,
      playsThisYear,
      priorPlayedIds: new Set(),
      ownedIds: new Set([100]),
      gamesById,
    });

    expect(res.meta.expansionsExcludedCount).toBe(1);
    expect(res.overview.totalPlays).toBe(1);
    expect(res.overview.totalMinutes).toBe(240);
    expect(res.overview.totalHours).toBe(4);
  });

  it('uses logged length when > 0 and falls back to playingTime * quantity when length is 0', () => {
    const playsThisYear: RawBggPlay[] = [
      {
        id: 1,
        date: '2026-05-01',
        quantity: 3,
        length: 30,
        location: 'Home',
        objectId: 1,
        name: 'Trio',
        isExpansion: false,
      },
      {
        id: 2,
        date: '2026-05-02',
        quantity: 2,
        length: 0,
        location: 'Cafe',
        objectId: 1,
        name: 'Trio',
        isExpansion: false,
      },
    ];

    const gamesById = new Map<number, BggGameMetadata>([
      [1, makeMeta({ id: 1, name: 'Trio', playingTime: 15, weight: 1.1 })],
    ]);

    const res = computeWrappedStats({
      username: 'tonytonyjan',
      year: 2026,
      playsThisYear,
      priorPlayedIds: new Set([1]),
      ownedIds: new Set(),
      gamesById,
    });

    // 30 (logged) + 15 * 2 (fallback) = 60 min
    expect(res.overview.totalPlays).toBe(5);
    expect(res.overview.totalMinutes).toBe(60);
    expect(res.overview.totalHours).toBe(1);
  });

  it('computes H-index, New-to-You, streaks, marathon day, weight extremes, and eras', () => {
    const playsThisYear: RawBggPlay[] = [
      // Game A: 3 plays, 180 min
      { id: 1, date: '2026-03-01', quantity: 2, length: 120, location: 'Home', objectId: 1, name: 'Heavy Euro', isExpansion: false },
      { id: 2, date: '2026-03-02', quantity: 1, length: 60, location: 'Home', objectId: 1, name: 'Heavy Euro', isExpansion: false },
      // Game B: 2 plays, 30 min (on 03-03 -> creates 3-day streak 03-01..03-03)
      { id: 3, date: '2026-03-03', quantity: 2, length: 30, location: 'Office', objectId: 2, name: 'Light Filler', isExpansion: false },
      // Game C: 1 play, 200 min on 03-01 -> makes 03-01 marathon day with 320 min
      { id: 4, date: '2026-03-01', quantity: 1, length: 200, location: 'Home', objectId: 3, name: 'Vintage Classic', isExpansion: false },
    ];

    const gamesById = new Map<number, BggGameMetadata>([
      [1, makeMeta({ id: 1, name: 'Heavy Euro', weight: 4.1, yearPublished: 2025, designers: ['Vital Lacerda'] })],
      [2, makeMeta({ id: 2, name: 'Light Filler', weight: 1.2, yearPublished: 2023, designers: ['Kaya Miyano'] })],
      [3, makeMeta({ id: 3, name: 'Vintage Classic', weight: 2.8, yearPublished: 1995, designers: ['Vital Lacerda'] })],
    ]);

    const res = computeWrappedStats({
      username: 'tonytonyjan',
      year: 2026,
      playsThisYear,
      priorPlayedIds: new Set([3]),
      ownedIds: new Set([1, 3]),
      gamesById,
    });

    // Plays: A=3, B=2, C=1 => H-index = 2
    expect(res.milestones.hIndex).toBe(2);
    expect(res.milestones.newToYouCount).toBe(2); // A and B are new
    expect(res.milestones.topNewDiscovery?.name).toBe('Heavy Euro');
    expect(res.milestones.ownedPlays).toBe(4); // A(3) + C(1)
    expect(res.milestones.borrowedPlays).toBe(2); // B(2)

    expect(res.topGames.byPlays[0].name).toBe('Heavy Euro');
    expect(res.topGames.byHours[0].name).toBe('Vintage Classic');
    expect(res.topGames.sameTopGame).toBe(false);

    expect(res.weightSpectrum.lightestGame?.name).toBe('Light Filler');
    expect(res.weightSpectrum.heaviestGame?.name).toBe('Heavy Euro');
    // Weighted by minutes: (4.1*180 + 1.2*30 + 2.8*200) / (180+30+200) = 1334 / 410 = 3.25
    expect(res.weightSpectrum.averageWeight).toBe(3.25);
    expect(res.weightSpectrum.distribution[4].minutes).toBe(180);
    expect(res.weightSpectrum.distribution[4].percentage).toBe(44);

    expect(res.calendar.longestStreakDays).toBe(3);
    expect(res.calendar.marathonDay?.date).toBe('2026-03-01');
    expect(res.calendar.marathonDay?.minutes).toBe(320);
    expect(res.calendar.marathonDay?.games).toEqual([
      'Vintage Classic',
      'Heavy Euro',
    ]);
    expect(res.calendar.dailyHeatmap).toHaveLength(365); // 2026 is not a leap year

    expect(res.locations.totalUniqueLocations).toBe(2);
    expect(res.locations.topLocations[0].name).toBe('Home');

    expect(res.designersAndEras.topDesigners[0].name).toBe('Vital Lacerda');
    expect(res.designersAndEras.topDesigners[0].minutes).toBe(380);
    expect(res.designersAndEras.topDesigners[0].hours).toBe(6.3);
    expect(res.designersAndEras.topDesigners[0].topGame).toBe('Vintage Classic');
    expect(res.designersAndEras.oldestGame?.name).toBe('Vintage Classic');
    expect(res.designersAndEras.newestGame?.name).toBe('Heavy Euro');
  });
});
