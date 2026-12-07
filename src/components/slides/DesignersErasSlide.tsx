import { motion } from 'framer-motion';
import { History, PenTool, Rocket } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { resolveAssetUrl } from '../../utils/assetUrl.ts';

export function DesignersErasSlide({ data }: { data: WrappedData }) {
  const { topDesigners, oldestGame, newestGame, medianReleaseYear } =
    data.designersAndEras;
  const topDesigner = topDesigners[0];

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-white/80 uppercase">
          <PenTool className="h-4 w-4 text-fuchsia-200" />
          <span>設計師與年代</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          打造你桌邊時光的幕後推手。
        </h2>
      </div>

      {/* #1 Designer Spotlight */}
      {topDesigner && (
        <motion.div
          initial={{ scale: 0.93, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="my-3 rounded-3xl border border-white/25 bg-black/30 p-4 backdrop-blur-md"
        >
          <p className="text-[11px] font-bold tracking-wider text-fuchsia-200 uppercase">
            #1 最常玩的設計師
          </p>
          <h3 className="font-display mt-1 text-3xl font-extrabold text-white">
            {topDesigner.name}
          </h3>
          <p className="mt-1 text-xs font-semibold text-white/80">
            共 {topDesigner.plays} 場（橫跨 {topDesigner.uniqueGames}{' '}
            款作品）· 代表作{' '}
            <span className="text-amber-200">{topDesigner.topGame}</span>
          </p>

          {topDesigners.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5">
              {topDesigners.slice(1, 5).map((d, idx) => (
                <span
                  key={d.name}
                  className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white/90"
                >
                  #{idx + 2} {d.name} ({d.plays})
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Time Travel: Oldest Classic vs Newest Release */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wider text-white/80 uppercase">
          <span>桌遊時光機</span>
          {medianReleaseYear && (
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px]">
              中位數年份：{medianReleaseYear}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {oldestGame && (
            <motion.div
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 text-center backdrop-blur-md"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                <History className="h-3 w-3" /> 最經典老遊戲
              </span>
              {resolveAssetUrl(oldestGame.image) && (
                <img
                  src={resolveAssetUrl(oldestGame.image)!}
                  alt={oldestGame.name}
                  className="mt-2 h-20 w-20 rounded-xl object-cover shadow-md ring-1 ring-white/25"
                />
              )}
              <p className="font-display mt-2 text-2xl font-extrabold text-amber-200">
                {oldestGame.yearPublished}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-white">
                {oldestGame.name}
              </p>
            </motion.div>
          )}

          {newestGame && (
            <motion.div
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.38 }}
              className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/10 p-3 text-center backdrop-blur-md"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-200">
                <Rocket className="h-3 w-3" /> 最新鮮新作
              </span>
              {resolveAssetUrl(newestGame.image) && (
                <img
                  src={resolveAssetUrl(newestGame.image)!}
                  alt={newestGame.name}
                  className="mt-2 h-20 w-20 rounded-xl object-cover shadow-md ring-1 ring-white/25"
                />
              )}
              <p className="font-display mt-2 text-2xl font-extrabold text-cyan-200">
                {newestGame.yearPublished}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug text-white">
                {newestGame.name}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
