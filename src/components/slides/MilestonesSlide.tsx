import { motion } from 'framer-motion';
import { Award, Box, Sparkles } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { resolveAssetUrl } from '../../utils/assetUrl.ts';

export function MilestonesSlide({ data }: { data: WrappedData }) {
  const {
    hIndex,
    hIndexGames,
    newToYouCount,
    newToYouPercentage,
    topNewDiscovery,
    ownedPlays,
    borrowedPlays,
    ownedPercentage,
    totalOwnedCollection,
  } = data.milestones;

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-white/80 uppercase">
          <Award className="h-4 w-4 text-yellow-300" />
          <span>Collection & Milestones</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          Depth, discovery & your shelf.
        </h2>
      </div>

      {/* H-Index + New-to-You Grid */}
      <div className="my-3 grid grid-cols-2 gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-white/20 bg-black/30 p-4 backdrop-blur-md"
        >
          <p className="text-[11px] font-bold tracking-wider text-yellow-200 uppercase">
            {data.meta.year} H-Index
          </p>
          <p className="font-display mt-1 text-5xl font-extrabold text-white">
            {hIndex}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-white/75">
            {hIndex} games played at least {hIndex} times each
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="rounded-2xl border border-white/20 bg-black/30 p-4 backdrop-blur-md"
        >
          <p className="text-[11px] font-bold tracking-wider text-pink-200 uppercase">
            New-to-You
          </p>
          <p className="font-display mt-1 text-5xl font-extrabold text-white">
            {newToYouCount}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-white/75">
            {newToYouPercentage}% of games you played were brand new
          </p>
        </motion.div>
      </div>

      {/* Top New Discovery */}
      {topNewDiscovery && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/12 p-3 backdrop-blur-md"
        >
          {resolveAssetUrl(topNewDiscovery.image) && (
            <img
              src={resolveAssetUrl(topNewDiscovery.image)!}
              alt={topNewDiscovery.name}
              className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-md ring-1 ring-white/25"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-amber-200 uppercase">
              <Sparkles className="h-3 w-3" /> Top New Discovery
            </div>
            <p className="truncate text-sm font-extrabold text-white">
              {topNewDiscovery.name}
            </p>
            <p className="text-xs text-white/80">
              {topNewDiscovery.plays} plays · {topNewDiscovery.hours}h
            </p>
          </div>
        </motion.div>
      )}

      {/* H-Index Club Chips */}
      {hIndexGames.length > 0 && (
        <div className="mt-2.5">
          <p className="mb-1.5 text-[11px] font-bold tracking-wider text-white/75 uppercase">
            Your H-Index Club
          </p>
          <div className="flex flex-wrap gap-1.5">
            {hIndexGames.slice(0, 8).map((g) => (
              <span
                key={g.id}
                className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-white/90"
              >
                {g.name} <span className="text-yellow-300">×{g.plays}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Owned vs Borrowed Split */}
      <div className="mt-3 rounded-2xl border border-white/15 bg-black/25 p-3.5 backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-white/90">
            <Box className="h-3.5 w-3.5 text-emerald-300" />
            Owned vs. Borrowed Plays
          </span>
          <span className="text-[11px] text-white/70">
            {totalOwnedCollection} in collection
          </span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/15">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${ownedPercentage}%` }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="h-full bg-gradient-to-r from-emerald-400 to-lime-300"
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-white/80">
          <span>Owned: {ownedPlays} ({ownedPercentage}%)</span>
          <span>Borrowed: {borrowedPlays} ({100 - ownedPercentage}%)</span>
        </div>
      </div>
    </div>
  );
}
