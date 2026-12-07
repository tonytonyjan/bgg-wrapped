import { motion } from 'framer-motion';
import { Calendar, Flame, Trophy, Zap } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';

function getHeatmapColor(plays: number): string {
  if (plays === 0) return 'bg-white/10';
  if (plays === 1) return 'bg-amber-300/45';
  if (plays <= 3) return 'bg-amber-300/75';
  return 'bg-amber-300';
}

export function CalendarSlide({ data }: { data: WrappedData }) {
  const {
    busiestMonth,
    favoriteWeekday,
    longestStreakDays,
    marathonDay,
    monthlyPlays,
    dailyHeatmap,
  } = data.calendar;

  const maxMonthPlays = Math.max(...monthlyPlays.map((m) => m.plays), 1);

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-white/80 uppercase">
          <Calendar className="h-4 w-4 text-amber-300" />
          <span>Calendar Rhythm</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          When the dice rolled hottest.
        </h2>
      </div>

      {/* 3 Quick Rhythm Stats */}
      <div className="my-3 grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-white/15 bg-black/25 p-3 text-center backdrop-blur-md">
          <p className="text-[10px] font-bold tracking-wider text-white/65 uppercase">
            Peak Month
          </p>
          <p className="font-display mt-1 text-2xl font-extrabold text-amber-300">
            {busiestMonth.label}
          </p>
          <p className="text-[11px] text-white/75">{busiestMonth.plays} plays</p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-black/25 p-3 text-center backdrop-blur-md">
          <p className="text-[10px] font-bold tracking-wider text-white/65 uppercase">
            Fav Day
          </p>
          <p className="font-display mt-1 text-2xl font-extrabold text-pink-200">
            {favoriteWeekday.label}
          </p>
          <p className="text-[11px] text-white/75">{favoriteWeekday.plays} plays</p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-black/25 p-3 text-center backdrop-blur-md">
          <p className="text-[10px] font-bold tracking-wider text-white/65 uppercase">
            Best Streak
          </p>
          <p className="font-display mt-1 flex items-center justify-center gap-1 text-2xl font-extrabold text-orange-300">
            <Flame className="h-4 w-4" />
            {longestStreakDays}d
          </p>
          <p className="text-[11px] text-white/75">in a row</p>
        </div>
      </div>

      {/* Monthly Bar Sparkline */}
      <div className="rounded-2xl border border-white/15 bg-black/25 p-3.5 backdrop-blur-md">
        <p className="mb-2 text-[11px] font-bold tracking-wider text-white/75 uppercase">
          Monthly Momentum
        </p>
        <div className="grid grid-cols-12 items-end gap-1 h-16">
          {monthlyPlays.map((m, idx) => {
            const h = Math.max(8, Math.round((m.plays / maxMonthPlays) * 100));
            const isPeak = m.month === busiestMonth.month;
            return (
              <div key={m.month} className="flex h-full flex-col items-center justify-end gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: 0.12 + idx * 0.03, duration: 0.4 }}
                  className={`w-full rounded-t ${
                    isPeak ? 'bg-amber-300' : 'bg-white/45'
                  }`}
                />
                <span className="text-[9px] font-semibold text-white/65">
                  {m.label[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 52-Week Play Heatmap */}
      <div className="mt-2.5 rounded-2xl border border-white/15 bg-black/25 p-3 backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-white/70 uppercase">
          <span>{data.meta.year} Activity Grid</span>
          <span className="inline-flex items-center gap-1">
            Less
            <span className="inline-block h-2 w-2 rounded-[2px] bg-white/10" />
            <span className="inline-block h-2 w-2 rounded-[2px] bg-amber-300/45" />
            <span className="inline-block h-2 w-2 rounded-[2px] bg-amber-300" />
            More
          </span>
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-[2px] overflow-hidden">
          {dailyHeatmap.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.plays} plays`}
              className={`h-[6px] w-[6px] rounded-[1.5px] ${getHeatmapColor(d.plays)}`}
            />
          ))}
        </div>
      </div>

      {/* Biggest Marathon Day */}
      {marathonDay && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-2.5 flex items-center justify-between rounded-2xl border border-amber-300/35 bg-amber-400/15 px-4 py-3 backdrop-blur-md"
        >
          <div className="min-w-0 pr-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-amber-200 uppercase">
              <Zap className="h-3.5 w-3.5" />
              <span>Biggest Marathon Day</span>
            </div>
            <p className="mt-0.5 text-sm font-extrabold text-white">
              {marathonDay.date}
            </p>
            <p className="truncate text-[11px] text-white/80">
              {marathonDay.games.join(', ')}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end">
            <span className="font-display flex items-center gap-1 text-2xl font-extrabold text-amber-300">
              <Trophy className="h-4 w-4" />
              {marathonDay.hours}h
            </span>
            <span className="text-[11px] text-white/75">
              {marathonDay.plays} plays
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
}
