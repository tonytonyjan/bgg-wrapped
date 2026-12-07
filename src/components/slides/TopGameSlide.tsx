import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Crown, Flame } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { resolveAssetUrl } from '../../utils/assetUrl.ts';

export function TopGameSlide({ data }: { data: WrappedData }) {
  const { byPlays, byHours, sameTopGame } = data.topGames;
  const [tab, setTab] = useState<'plays' | 'hours'>('plays');

  const topByPlays = byPlays[0];
  const topByHours = byHours[0];
  const activeList = tab === 'plays' ? byPlays : byHours;

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-amber-200 uppercase">
          <Crown className="h-4 w-4" />
          <span>Your #1 Obsessions</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          {sameTopGame
            ? 'One game ruled them all.'
            : 'Two champions stole the spotlight.'}
        </h2>
      </div>

      {/* Dual #1 Hero Cards */}
      <div className={`my-3 grid gap-2.5 ${sameTopGame ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {topByPlays && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col items-center rounded-2xl border border-white/25 bg-black/30 p-3 text-center backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/40 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              <Flame className="h-3 w-3 text-amber-300" /> Most Played
            </span>
            {resolveAssetUrl(topByPlays.image) && (
              <img
                src={resolveAssetUrl(topByPlays.image)!}
                alt={topByPlays.name}
                className="mt-2.5 h-24 w-24 rounded-xl object-cover shadow-lg ring-2 ring-white/25"
              />
            )}
            <p className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug">
              {topByPlays.name}
            </p>
            <p className="font-display mt-1 text-xl font-extrabold text-amber-300">
              {topByPlays.plays} plays
            </p>
            <p className="text-[11px] text-white/70">{topByPlays.hours}h total</p>
          </motion.div>
        )}

        {!sameTopGame && topByHours && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex flex-col items-center rounded-2xl border border-white/25 bg-black/30 p-3 text-center backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/40 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              <Clock className="h-3 w-3 text-cyan-200" /> Most Hours
            </span>
            {resolveAssetUrl(topByHours.image) && (
              <img
                src={resolveAssetUrl(topByHours.image)!}
                alt={topByHours.name}
                className="mt-2.5 h-24 w-24 rounded-xl object-cover shadow-lg ring-2 ring-white/25"
              />
            )}
            <p className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug">
              {topByHours.name}
            </p>
            <p className="font-display mt-1 text-xl font-extrabold text-cyan-200">
              {topByHours.hours}h
            </p>
            <p className="text-[11px] text-white/70">{topByHours.plays} plays</p>
          </motion.div>
        )}
      </div>

      {/* Top 5 Toggleable Leaderboard */}
      <div className="mt-1">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold tracking-wider text-white/80 uppercase">
            Top 5 Leaderboard
          </span>
          <div
            data-interactive="true"
            className="flex rounded-full bg-black/30 p-0.5 text-xs font-bold backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setTab('plays')}
              className={`rounded-full px-3 py-1 transition cursor-pointer ${
                tab === 'plays' ? 'bg-white text-zinc-950' : 'text-white/75 hover:text-white'
              }`}
            >
              By Plays
            </button>
            <button
              type="button"
              onClick={() => setTab('hours')}
              className={`rounded-full px-3 py-1 transition cursor-pointer ${
                tab === 'hours' ? 'bg-white text-zinc-950' : 'text-white/75 hover:text-white'
              }`}
            >
              By Hours
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {activeList.map((game, idx) => (
            <div
              key={`${tab}-${game.id}`}
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/25 px-3 py-1.5 backdrop-blur-md"
            >
              <span className="font-display w-5 text-center text-sm font-extrabold text-white/70">
                {idx + 1}
              </span>
              {resolveAssetUrl(game.image) && (
                <img
                  src={resolveAssetUrl(game.image)!}
                  alt={game.name}
                  className="h-8 w-8 rounded-md object-cover"
                />
              )}
              <span className="flex-1 truncate text-xs font-semibold text-white">
                {game.name}
              </span>
              <span className="font-display text-xs font-extrabold text-amber-200 tabular-nums">
                {tab === 'plays' ? `${game.plays}×` : `${game.hours}h`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
