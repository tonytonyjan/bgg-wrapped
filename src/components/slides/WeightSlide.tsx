import { motion } from 'framer-motion';
import { Brain, Feather, Scale } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { resolveAssetUrl } from '../../utils/assetUrl.ts';

export function WeightSlide({ data }: { data: WrappedData }) {
  const { averageWeight, distribution, lightestGame, heaviestGame } =
    data.weightSpectrum;
  const maxPct = Math.max(...distribution.map((b) => b.percentage), 1);

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-sm font-bold tracking-wider text-white/85">
          <Scale className="h-4 w-4 text-emerald-300" />
          <span>遊戲重度光譜</span>
        </div>
        <h2 className="font-display mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
          今年玩得有多燒腦？
        </h2>
      </div>

      {/* Average Weight Hero */}
      <div className="my-3 rounded-2xl border border-white/20 bg-black/25 p-4 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight text-white">
              平均重度
            </p>
            <p className="mt-0.5 text-xs font-medium text-white/65">
              依遊玩時數加權
            </p>
          </div>
          <div className="font-display shrink-0 whitespace-nowrap text-4xl font-extrabold text-emerald-300">
            {averageWeight.toFixed(2)}
            <span className="text-base font-semibold text-white/60"> / 5.0</span>
          </div>
        </div>

        {/* Distribution Bars */}
        <div className="mt-4 grid grid-cols-5 items-end gap-2 h-24">
          {distribution.map((bucket, idx) => {
            const barHeight = Math.max(8, Math.round((bucket.percentage / maxPct) * 100));
            return (
              <div key={bucket.label} className="flex h-full flex-col items-center justify-end gap-1">
                <span className="text-xs font-bold text-white/90 tabular-nums">
                  {bucket.percentage}%
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${barHeight}%` }}
                  transition={{ delay: 0.2 + idx * 0.08, duration: 0.5 }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-emerald-400 to-cyan-200"
                />
                <span className="text-xs font-semibold text-white/85 text-center leading-tight">
                  {bucket.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightest vs Heaviest Face-Off */}
      <div className="grid grid-cols-2 gap-2.5">
        {lightestGame && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 text-center backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
              <Feather className="h-3.5 w-3.5" /> 最輕快小品
            </span>
            {resolveAssetUrl(lightestGame.image) && (
              <img
                src={resolveAssetUrl(lightestGame.image)!}
                alt={lightestGame.name}
                className="mt-2 h-20 w-20 rounded-xl object-cover shadow-md ring-1 ring-white/25"
              />
            )}
            <p className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug">
              {lightestGame.name}
            </p>
            <p className="font-display mt-1 text-xl font-extrabold text-emerald-200">
              {lightestGame.weight.toFixed(2)}
            </p>
          </motion.div>
        )}

        {heaviestGame && (
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.42 }}
            className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 text-center backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/35 px-2.5 py-0.5 text-xs font-bold text-rose-200">
              <Brain className="h-3.5 w-3.5" /> 最燒腦重策
            </span>
            {resolveAssetUrl(heaviestGame.image) && (
              <img
                src={resolveAssetUrl(heaviestGame.image)!}
                alt={heaviestGame.name}
                className="mt-2 h-20 w-20 rounded-xl object-cover shadow-md ring-1 ring-white/25"
              />
            )}
            <p className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug">
              {heaviestGame.name}
            </p>
            <p className="font-display mt-1 text-xl font-extrabold text-rose-200">
              {heaviestGame.weight.toFixed(2)}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
