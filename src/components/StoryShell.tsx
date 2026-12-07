import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface SlideDefinition {
  id: string;
  gradient: string;
  ambientGlow: string;
  render: (helpers: { goNext: () => void; goTo: (index: number) => void }) => ReactNode;
}

interface StoryShellProps {
  username: string;
  year: number;
  slides: SlideDefinition[];
}

const AUTO_PLAY_DURATION_MS = 7000;

export function StoryShell({ username, year, slides }: StoryShellProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const total = slides.length;
  const activeSlide = slides[currentIndex];

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      if (clamped === currentIndex) return;
      setDirection(clamped > currentIndex ? 1 : -1);
      setCurrentIndex(clamped);
    },
    [currentIndex, total],
  );

  const goNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    } else {
      setAutoPlay(false);
    }
  }, [currentIndex, total]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay) return;
    if (currentIndex >= total - 1) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      goNext();
    }, AUTO_PLAY_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [autoPlay, currentIndex, total, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoPlay((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, [data-interactive="true"]')) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.3) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#09090b] sm:p-4">
      {/* Ambient Desktop Backdrop */}
      <div
        className={`pointer-events-none absolute inset-0 opacity-45 blur-3xl transition-all duration-700 ${activeSlide.ambientGlow}`}
      />

      {/* Desktop Prev Arrow */}
      <button
        type="button"
        onClick={goPrev}
        disabled={currentIndex === 0}
        aria-label="上一頁"
        className="z-20 mr-5 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/20 disabled:opacity-25 disabled:hover:scale-100 md:flex cursor-pointer"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* Main Story Card Stage */}
      <div
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative z-10 flex h-full w-full flex-col overflow-hidden bg-gradient-to-br ${activeSlide.gradient} shadow-2xl transition-colors duration-500 sm:h-[min(860px,94dvh)] sm:w-[min(450px,96vw)] sm:rounded-[32px] sm:border sm:border-white/15`}
      >
        {/* Subtle Decorative Orbs */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/15 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-black/25 blur-3xl" />

        {/* Top Progress Bars + Controls */}
        <div className="relative z-30 flex flex-col gap-3 px-4 pt-4 pb-2">
          <div className="flex gap-1.5">
            {slides.map((slide, idx) => {
              const isPast = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  data-interactive="true"
                  onClick={() => goTo(idx)}
                  aria-label={`前往第 ${idx + 1} 頁`}
                  className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/25 cursor-pointer"
                >
                  {isPast && <div className="h-full w-full bg-white" />}
                  {isCurrent && autoPlay && (
                    <motion.div
                      key={`progress-${currentIndex}-auto`}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{
                        duration: AUTO_PLAY_DURATION_MS / 1000,
                        ease: 'linear',
                      }}
                      className="h-full bg-white"
                    />
                  )}
                  {isCurrent && !autoPlay && (
                    <div className="h-full w-full bg-white" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-white/90">
            <div className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-md">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span className="truncate">@{username}</span>
              <span className="shrink-0 text-white/50">·</span>
              <span className="shrink-0">{year}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                data-interactive="true"
                onClick={() => setAutoPlay((v) => !v)}
                className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-black/25 px-2.5 py-1 text-white/95 backdrop-blur-md transition hover:bg-black/40 cursor-pointer"
                title="切換自動播放 (空白鍵)"
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5 shrink-0" />
                    <span>暫停</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 shrink-0" />
                    <span>播放</span>
                  </>
                )}
              </button>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-black/25 px-2.5 py-1 tabular-nums text-white/85 backdrop-blur-md">
                {currentIndex + 1}/{total}
              </span>
            </div>
          </div>
        </div>

        {/* Slide Content */}
        <div className="relative z-20 flex-1 overflow-y-auto no-scrollbar px-5 pt-2 pb-6">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeSlide.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 40 : -40, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction > 0 ? -40 : 40, scale: 0.98 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="flex min-h-full flex-col"
            >
              {activeSlide.render({ goNext, goTo })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Subtle Bottom Tap Hint on First Slide */}
        {currentIndex > 0 && currentIndex < total - 1 && (
          <div className="pointer-events-none relative z-20 flex justify-center pb-3 text-xs font-medium text-white/55">
            點擊畫面或使用 ← → 方向鍵切換
          </div>
        )}
      </div>

      {/* Desktop Next Arrow */}
      <button
        type="button"
        onClick={goNext}
        disabled={currentIndex === total - 1}
        aria-label="下一頁"
        className="z-20 ml-5 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/20 disabled:opacity-25 disabled:hover:scale-100 md:flex cursor-pointer"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
    </div>
  );
}
