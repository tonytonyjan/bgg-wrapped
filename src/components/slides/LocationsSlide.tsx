import { motion } from 'framer-motion';
import { Compass, MapPin } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';

export function LocationsSlide({ data }: { data: WrappedData }) {
  const { totalUniqueLocations, topLocations } = data.locations;
  const topSpot = topLocations[0];
  const maxPlays = Math.max(...topLocations.map((l) => l.plays), 1);

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-white/80 uppercase">
          <MapPin className="h-4 w-4 text-cyan-300" />
          <span>Your Gaming Turf</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          Where the magic happened.
        </h2>
      </div>

      {/* #1 Location Hero */}
      {topSpot ? (
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, type: 'spring' }}
          className="my-4 rounded-3xl border border-white/25 bg-black/30 p-5 text-center backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/25 px-3 py-1 text-xs font-bold text-cyan-200 uppercase">
            <Compass className="h-3.5 w-3.5" /> #1 Home Base
          </span>
          <h3 className="font-display mt-3 text-4xl font-extrabold text-white break-words">
            {topSpot.name}
          </h3>
          <p className="mt-2 text-sm font-semibold text-white/85">
            <span className="text-cyan-300 font-extrabold">{topSpot.plays} plays</span>{' '}
            · {topSpot.hours}h ({topSpot.percentage}% of logged sessions)
          </p>
        </motion.div>
      ) : (
        <div className="my-6 rounded-3xl border border-white/20 bg-black/25 p-6 text-center">
          <p className="text-sm text-white/80">No locations logged in {data.meta.year}.</p>
        </div>
      )}

      {/* Top Venues Bar List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold tracking-wider text-white/75 uppercase">
          <span>Top Venues</span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] text-white">
            {totalUniqueLocations} unique spots
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {topLocations.map((loc, idx) => {
            const widthPct = Math.max(12, Math.round((loc.plays / maxPlays) * 100));
            return (
              <div
                key={loc.name}
                className="rounded-2xl border border-white/15 bg-black/25 p-3 backdrop-blur-md"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                  <span className="truncate pr-2 text-white">
                    {idx + 1}. {loc.name}
                  </span>
                  <span className="shrink-0 text-cyan-200 tabular-nums">
                    {loc.plays} plays · {loc.hours}h
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ delay: 0.25 + idx * 0.08, duration: 0.55 }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-teal-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
