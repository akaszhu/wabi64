import React, { useState } from 'react';
import { Dices } from 'lucide-react';
import { pickRandomDare } from '../data/presets';

interface DareFieldProps {
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
  darkSurface?: boolean;
  accentColor?: string;
}

export const DareField: React.FC<DareFieldProps> = ({
  value,
  onChange,
  compact = false,
  darkSurface = false,
  accentColor = '#C84B31',
}) => {
  const [spinning, setSpinning] = useState(false);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    let ticks = 0;
    const maxTicks = 7;
    const interval = window.setInterval(() => {
      ticks += 1;
      onChange(pickRandomDare(value));
      if (ticks >= maxTicks) {
        window.clearInterval(interval);
        setSpinning(false);
      }
    }, 65);
  };

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex items-center justify-between gap-2">
        <label
          className={`text-xs font-medium tracking-wide ${
            darkSurface ? 'text-[#E8C784]' : 'text-[#57534E]'
          }`}
        >
          If I Miss It — My Dare / Consequence
        </label>
        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className={`spring-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
            darkSurface
              ? 'bg-[#D4A359]/20 text-[#F6E3B4] hover:bg-[#D4A359]/30'
              : 'bg-[#FAF6EE] border border-[#1C1917]/15 text-[#1C1917] hover:border-[#D4A359] hover:bg-[#FAF1DF]/60'
          }`}
          style={{ borderColor: spinning ? accentColor : undefined }}
          title="Spin a friendly dare"
        >
          <Dices
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              spinning ? 'rotate-180 scale-110' : ''
            }`}
            style={{ color: darkSurface ? '#E8C784' : '#C84B31' }}
          />
          {spinning ? 'Spinning...' : 'Spin a Fun Dare'}
        </button>
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g., Treat a friend to coffee or dinner"
        className={`w-full rounded-lg border px-3 py-2 text-sm transition-colors ${
          darkSurface
            ? 'bg-black/25 border-[#D4A359]/25 text-[#F6F1E7] placeholder:text-[#C2B8A6]/50 focus:border-[#D4A359]'
            : 'bg-white/90 border-[#1C1917]/14 text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#D4A359]'
        }`}
      />
    </div>
  );
};
