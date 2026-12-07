import { motion } from 'framer-motion';
import { Sparkles, Tags, Wrench } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { translateBggTerm } from '../../utils/bggTermsZh.ts';

export function ArchetypeSlide({ data }: { data: WrappedData }) {
  const { archetype } = data;

  return (
    <div className="flex flex-1 flex-col justify-between py-2">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-white/80 uppercase">
          <Sparkles className="h-4 w-4 text-amber-300" />
          <span>桌遊玩家基因</span>
        </div>
        <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight">
          你的 {data.meta.year} 玩家類型
        </h2>
      </div>

      {/* Archetype Hero Badge */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
        className="my-4 rounded-3xl border border-white/25 bg-black/30 p-5 text-center shadow-xl backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-4xl shadow-inner">
          {archetype.emoji}
        </div>
        <h3 className="font-display mt-3 bg-gradient-to-r from-amber-200 via-white to-pink-200 bg-clip-text text-3xl font-extrabold text-transparent">
          {archetype.title}
        </h3>
        <p className="mt-1.5 text-sm font-bold text-amber-200">
          「{archetype.tagline}」
        </p>
        <p className="mt-2 text-xs leading-relaxed text-white/80">
          {archetype.description}
        </p>
      </motion.div>

      {/* Top Mechanics */}
      <div className="space-y-3">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-white/80 uppercase">
            <Wrench className="h-3.5 w-3.5" />
            <span>代表性遊戲機制</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {archetype.topMechanics.map((m, idx) => (
              <motion.span
                key={m.name}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 + idx * 0.06 }}
                className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md"
              >
                {translateBggTerm(m.name)}{' '}
                <span className="text-amber-200">({m.plays})</span>
              </motion.span>
            ))}
          </div>
        </div>

        {/* Top Categories */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-white/80 uppercase">
            <Tags className="h-3.5 w-3.5" />
            <span>最愛主題風格</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {archetype.topCategories.map((c, idx) => (
              <motion.span
                key={c.name}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + idx * 0.06 }}
                className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-md"
              >
                {translateBggTerm(c.name)}{' '}
                <span className="text-cyan-200">({c.plays})</span>
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
