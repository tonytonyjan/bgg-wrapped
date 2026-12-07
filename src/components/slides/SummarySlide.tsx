import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Check, Download, RotateCcw, Sparkles } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped.ts';
import { resolveAssetUrl } from '../../utils/assetUrl.ts';

interface SummarySlideProps {
  data: WrappedData;
  onReplay: () => void;
}

export function SummarySlide({ data, onReplay }: SummarySlideProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const topByPlays = data.topGames.byPlays[0];
  const topByHours = data.topGames.byHours[0];
  const topLocation = data.locations.topLocations[0];

  const handleDownloadPng = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#09090b',
      });
      const link = document.createElement('a');
      link.download = `bgg-wrapped-${data.meta.username}-${data.meta.year}.png`;
      link.href = dataUrl;
      link.click();
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      console.error('Failed to export summary PNG:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col justify-between py-1">
      {/* Exportable Poster Card */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl border border-white/25 bg-gradient-to-br from-[#18181b] via-[#1e1b4b] to-[#4a044e] p-5 shadow-2xl"
      >
        {/* Decorative Accent */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-fuchsia-500/35 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-amber-400/25 blur-2xl" />

        <div className="relative z-10">
          {/* Card Header */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                {data.meta.year} 桌遊年度回顧
              </p>
              <h2 className="font-display text-2xl font-extrabold text-white">
                @{data.meta.username}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
              <span>{data.archetype.emoji}</span>
              <span className="max-w-[130px] truncate">{data.archetype.title}</span>
            </span>
          </div>

          {/* Key 4-Up Stats */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { label: '總場次', value: String(data.overview.totalPlays) },
              { label: '總時數', value: `${data.overview.totalHours}h` },
              { label: '款遊戲', value: String(data.overview.uniqueGames) },
              { label: 'H 指數', value: String(data.milestones.hIndex) },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-white/15 bg-black/30 p-2 text-center"
              >
                <p className="font-display text-lg font-extrabold text-white">
                  {s.value}
                </p>
                <p className="text-[10px] font-semibold text-white/65">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          {/* Top Games Showcase */}
          <div className="mt-4 space-y-2">
            {topByPlays && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2.5">
                {resolveAssetUrl(topByPlays.image) && (
                  <img
                    src={resolveAssetUrl(topByPlays.image)!}
                    alt={topByPlays.name}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/25"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold tracking-wider text-fuchsia-300 uppercase">
                    #1 最常開
                  </p>
                  <p className="truncate text-sm font-extrabold text-white">
                    {topByPlays.name}
                  </p>
                </div>
                <span className="font-display text-base font-extrabold text-amber-300">
                  {topByPlays.plays} 場
                </span>
              </div>
            )}

            {topByHours && !data.topGames.sameTopGame && (
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-2.5">
                {resolveAssetUrl(topByHours.image) && (
                  <img
                    src={resolveAssetUrl(topByHours.image)!}
                    alt={topByHours.name}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/25"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                    #1 玩最久
                  </p>
                  <p className="truncate text-sm font-extrabold text-white">
                    {topByHours.name}
                  </p>
                </div>
                <span className="font-display text-base font-extrabold text-cyan-200">
                  {topByHours.hours}h
                </span>
              </div>
            )}
          </div>

          {/* Footer Badges */}
          <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[11px] font-semibold text-white/80">
            <span>平均重度：{data.weightSpectrum.averageWeight.toFixed(2)}</span>
            {topLocation && <span>主場：{topLocation.name}</span>}
            <span>新坑：{data.milestones.newToYouCount} 款</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div data-interactive="true" className="mt-4 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-zinc-950 shadow-xl transition hover:bg-amber-100 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
        >
          {downloaded ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span>已儲存年度總結圖！</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              <span>
                {downloading ? '正在產生圖片...' : '下載年度總結圖 (PNG)'}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-black/25 px-6 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-black/40 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>再看一次 {data.meta.year} 年度回顧</span>
        </button>

        <p className="flex items-center justify-center gap-1 text-center text-[11px] text-white/55">
          <Sparkles className="h-3 w-3" />
          資料來源：BoardGameGeek
        </p>
      </div>
    </div>
  );
}
