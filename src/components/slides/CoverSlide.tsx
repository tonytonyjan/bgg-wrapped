import { motion } from 'framer-motion';
import { Dices, Sparkles } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';

interface CoverSlideProps {
  data: WrappedData;
  onStart: () => void;
}

export function CoverSlide({ data, onStart }: CoverSlideProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between py-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-widest uppercase backdrop-blur-md"
      >
        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
        <span>BoardGameGeek Retrospective</span>
      </motion.div>

      <div className="my-auto flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.7, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.15 }}
          className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/30 bg-white/15 shadow-2xl backdrop-blur-xl"
        >
          <Dices className="h-12 w-12 text-white drop-shadow" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="font-display text-7xl font-extrabold tracking-tight text-white drop-shadow-md sm:text-8xl"
        >
          {data.meta.year}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="font-display mt-1 bg-gradient-to-r from-amber-200 via-white to-fuchsia-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent uppercase sm:text-5xl"
        >
          BGG Wrapped
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.48 }}
          className="mt-4 max-w-xs text-sm leading-relaxed text-white/85"
        >
          Every roll, shuffle, and marathon night logged by{' '}
          <span className="font-bold text-white">@{data.meta.username}</span> in{' '}
          {data.meta.year}.
        </motion.p>
      </div>

      <motion.button
        type="button"
        data-interactive="true"
        onClick={onStart}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="w-full max-w-[260px] rounded-full bg-white px-8 py-4 text-base font-extrabold tracking-wide text-zinc-950 shadow-xl transition hover:bg-amber-100 cursor-pointer"
      >
        Tap to Unwrap →
      </motion.button>
    </div>
  );
}
