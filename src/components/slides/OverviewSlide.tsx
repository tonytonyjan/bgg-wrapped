import { motion } from 'framer-motion';
import { Clock, Gamepad2, Layers, CalendarDays } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { AnimatedNumber } from '../AnimatedNumber.tsx';

export function OverviewSlide({ data }: { data: WrappedData }) {
  const { overview } = data;

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <p className="text-xs font-bold tracking-widest text-white/75 uppercase">
          Year at a Glance
        </p>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          What a year at the table.
        </h2>
      </div>

      {/* Hero Hours */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
        className="my-4 rounded-3xl border border-white/20 bg-black/25 p-5 text-center backdrop-blur-md"
      >
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-300 uppercase">
          <Clock className="h-4 w-4" />
          <span>Total Time Played</span>
        </div>
        <div className="font-display mt-1 text-6xl font-extrabold tracking-tight text-white">
          <AnimatedNumber value={overview.totalHours} decimals={1} suffix="h" />
        </div>
        <p className="mt-1 text-xs text-white/75">
          {overview.totalMinutes.toLocaleString()} minutes · avg{' '}
          {overview.avgPlayMinutes} min / play
        </p>
      </motion.div>

      {/* 3-Up Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          {
            icon: Gamepad2,
            label: 'Plays',
            value: overview.totalPlays,
          },
          {
            icon: Layers,
            label: 'Unique Games',
            value: overview.uniqueGames,
          },
          {
            icon: CalendarDays,
            label: 'Days Played',
            value: overview.totalDaysPlayed,
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + idx * 0.08 }}
            className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-md"
          >
            <stat.icon className="mb-1 h-4 w-4 text-white/80" />
            <span className="font-display text-2xl font-extrabold">
              <AnimatedNumber value={stat.value} />
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-white/75">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Fun Time Comparisons */}
      <div className="mt-4">
        <p className="mb-2 text-xs font-bold tracking-wider text-white/75 uppercase">
          That&apos;s roughly equivalent to...
        </p>
        <div className="flex flex-col gap-2">
          {overview.timeComparisons.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 + idx * 0.09 }}
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-black/25 px-4 py-2.5 backdrop-blur-md"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{item.emoji}</span>
                <span className="text-sm font-medium text-white/90">
                  {item.label}
                </span>
              </div>
              <span className="font-display text-lg font-extrabold text-amber-300">
                {item.value}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
