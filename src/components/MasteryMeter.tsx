import React from 'react';
import { Sparkles } from 'lucide-react';

interface MasteryMeterProps {
  completed: number;
  total: number;
  label: string;
  unitSingular: string;
  unitPlural: string;
  filledCount?: number;
  isVision?: boolean;
  darkSurface?: boolean;
}

export const MasteryMeter: React.FC<MasteryMeterProps> = ({
  completed,
  total,
  label,
  unitSingular,
  unitPlural,
  filledCount,
  isVision = false,
  darkSurface = false,
}) => {
  const safeTotal = Math.max(0, total);
  const pct = safeTotal > 0 ? Math.min(100, Math.round((completed / safeTotal) * 100)) : 0;

  const target70 = Math.ceil(safeTotal * 0.7);
  const target80 = Math.ceil(safeTotal * 0.8);
  const leftTo70 = Math.max(0, target70 - completed);
  const leftTo80 = Math.max(0, target80 - completed);

  const inGoldenZone = safeTotal > 0 && pct >= 70 && pct <= 80;
  const beyondGolden = safeTotal > 0 && pct > 80;
  const isEmpty = safeTotal === 0 || (filledCount !== undefined && filledCount === 0 && completed === 0);

  const statusHeadline = isEmpty
    ? isVision
      ? 'Add your first vision card to begin'
      : 'Start with a few actions — no rush'
    : beyondGolden
      ? 'Beyond the Golden Zone — savor your momentum'
      : inGoldenZone
        ? 'Kintsugi Complete ✨'
        : pct >= 45
          ? 'Warm steady rhythm — the gold zone is close'
          : completed > 0
            ? 'Every quiet check mark stitches the year'
            : 'Ready when you are — aim for 70–80%';

  return (
    <section
      aria-label={`${label} Wabi-Sabi mastery meter`}
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
        darkSurface
          ? 'bg-[#1D1B22]/90 border-[#D4A359]/25 text-[#F6F1E7]'
          : 'bg-[#FFFDF9] border-[#1C1917]/10 text-[#1C1917]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2
              className={`font-serif text-base sm:text-lg font-semibold tracking-tight ${
                darkSurface ? 'text-[#F6F1E7]' : 'text-[#1C1917]'
              }`}
            >
              {label}
            </h2>
            {(inGoldenZone || beyondGolden) && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  darkSurface ? 'text-[#E8C784]' : 'text-[#A87B32]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D4A359]" />
                {inGoldenZone ? 'Kintsugi Complete' : 'Golden Zone Passed'}
              </span>
            )}
          </div>
          <p
            className={`text-xs sm:text-sm mt-0.5 ${
              darkSurface ? 'text-[#C2B8A6]' : 'text-[#57534E]'
            }`}
          >
            {statusHeadline}
          </p>
        </div>

        <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
          <span
            className={`font-serif text-2xl sm:text-3xl font-semibold leading-none ${
              inGoldenZone || beyondGolden
                ? 'text-[#B8832E]'
                : darkSurface
                  ? 'text-[#F6F1E7]'
                  : 'text-[#1C1917]'
            }`}
          >
            {pct}%
          </span>
          <span
            className={`text-xs ${darkSurface ? 'text-[#C2B8A6]' : 'text-[#57534E]'}`}
          >
            {completed} / {safeTotal} {safeTotal === 1 ? unitSingular : unitPlural}
          </span>
        </div>
      </div>

      {/* Progress Track with highlighted 70-80% Golden Wabi-Sabi Zone */}
      <div className="relative pt-5 pb-1">
        {/* Marker label above the 70-80% band */}
        <div
          className="absolute top-0 flex flex-col items-center pointer-events-none"
          style={{ left: '75%', transform: 'translateX(-50%)' }}
        >
          <span
            className={`text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${
              darkSurface ? 'text-[#E8C784]' : 'text-[#8C6523]'
            }`}
          >
            70–80% Golden Zone
          </span>
        </div>

        <div
          className={`relative h-3.5 w-full rounded-full overflow-hidden ${
            darkSurface ? 'bg-white/10' : 'bg-[#EFE8DA]'
          }`}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${pct}% complete`}
        >
          {/* Golden Wabi-Sabi Zone shaded band (70% to 80%) */}
          <div
            className="absolute top-0 bottom-0 golden-zone-band border-x border-[#D4A359]/80 z-10"
            style={{ left: '70%', width: '10%' }}
            aria-hidden="true"
          />

          {/* Actual progress fill */}
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${pct}%`,
              background:
                inGoldenZone || beyondGolden
                  ? 'linear-gradient(90deg, #4A7C59 0%, #D4A359 72%, #E8C784 100%)'
                  : 'linear-gradient(90deg, #4A7C59 0%, #809E64 65%, #D4A359 100%)',
            }}
          />
        </div>

        {/* Scale ticks aligned precisely with track percentages */}
        <div
          className={`relative h-4 text-[10px] mt-1.5 tabular-nums ${
            darkSurface ? 'text-[#C2B8A6]/80' : 'text-[#78716C]'
          }`}
        >
          <span className="absolute left-0">0%</span>
          <span
            className={`absolute -translate-x-1/2 font-medium ${
              darkSurface ? 'text-[#E8C784]' : 'text-[#A87B32]'
            }`}
            style={{ left: '70%' }}
          >
            70%
          </span>
          <span
            className={`absolute -translate-x-1/2 font-medium ${
              darkSurface ? 'text-[#E8C784]' : 'text-[#A87B32]'
            }`}
            style={{ left: '80%' }}
          >
            80%
          </span>
          <span className="absolute right-0">100%</span>
        </div>
      </div>

      {/* Encouraging Wabi-Sabi guidance row */}
      <div
        className={`mt-2.5 pt-2.5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
          darkSurface
            ? 'border-white/10 text-[#C2B8A6]'
            : 'border-[#1C1917]/8 text-[#57534E]'
        }`}
      >
        <p className="leading-relaxed">
          Nobody needs 100%. In Wabi-Sabi, reaching <strong className={darkSurface ? 'text-[#E8C784]' : 'text-[#1C1917]'}>70–80%</strong> is{' '}
          <strong className={darkSurface ? 'text-[#E8C784]' : 'text-[#1C1917]'}>Kintsugi Complete ✨</strong> — a huge, honest win.
        </p>

        {!isEmpty && safeTotal > 0 && (
          <div className="shrink-0 tabular-nums font-medium">
            {leftTo70 > 0 ? (
              <span>
                {leftTo70} to 70% <span className="opacity-45 mx-1">·</span> {leftTo80} to 80%
              </span>
            ) : leftTo80 > 0 ? (
              <span className={darkSurface ? 'text-[#E8C784]' : 'text-[#8C6523]'}>
                In the Golden Zone · {leftTo80} to 80%
              </span>
            ) : (
              <span className={darkSurface ? 'text-[#E8C784]' : 'text-[#4A7C59]'}>
                Golden Zone achieved ({target70}–{target80} target)
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
