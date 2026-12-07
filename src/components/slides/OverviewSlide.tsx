import { motion } from 'framer-motion';
import { Clock, Gamepad2, Layers, CalendarDays } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { AnimatedNumber } from '../AnimatedNumber.tsx';

export function OverviewSlide({ data }: { data: WrappedData }) {
  const { overview } = data;

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <p className="text-sm font-bold tracking-wider text-white/80">
          年度總覽
        </p>
        <h2 className="font-display mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">
          精彩滿滿的開團一年。
        </h2>
      </div>

      {/* Hero Hours */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
        className="my-4 rounded-3xl border border-white/20 bg-black/25 p-5 text-center backdrop-blur-md"
      >
        <div className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-wider text-amber-300">
          <Clock className="h-4 w-4" />
          <span>總遊玩時數</span>
        </div>
        <div className="mt-1 flex items-baseline justify-center gap-1.5 whitespace-nowrap">
          <span className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
            <AnimatedNumber value={overview.totalHours} decimals={1} />
          </span>
          <span className="text-2xl font-extrabold text-amber-200 sm:text-3xl">
            小時
          </span>
        </div>
        <p className="mt-1.5 text-sm text-white/80">
          共 {overview.totalMinutes.toLocaleString()} 分鐘 · 平均每場{' '}
          {overview.avgPlayMinutes} 分鐘
        </p>
      </motion.div>

      {/* 3-Up Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          {
            icon: Gamepad2,
            label: '總遊玩場次',
            value: overview.totalPlays,
          },
          {
            icon: Layers,
            label: '不重複桌遊',
            value: overview.uniqueGames,
          },
          {
            icon: CalendarDays,
            label: '開團天數',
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
            <stat.icon className="mb-1 h-4 w-4 text-white/85" />
            <span className="font-display text-2xl font-extrabold sm:text-3xl">
              <AnimatedNumber value={stat.value} />
            </span>
            <span className="mt-0.5 text-xs font-semibold text-white/80">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Fun Time Comparisons */}
      <div className="mt-4">
        <p className="mb-2 text-sm font-bold tracking-wider text-white/85">
          這些時間大約等於...
        </p>
        <div className="flex flex-col gap-2">
          {overview.timeComparisons.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 + idx * 0.09 }}
              className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/25 px-4 py-2.5 backdrop-blur-md"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 text-xl">{item.emoji}</span>
                <span className="truncate text-sm font-semibold text-white/95 sm:text-base">
                  {item.label}
                </span>
              </div>
              <span className="font-display shrink-0 whitespace-nowrap text-lg font-extrabold text-amber-300 sm:text-xl">
                {item.value}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
