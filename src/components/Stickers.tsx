import React from 'react';
import type { StickerId } from '../types/wabi';

interface StickerSvgProps {
  id: StickerId;
  className?: string;
}

/** Crisp custom Japanese stationery SVG stickers for the Vision Board */
export const StickerSvg: React.FC<StickerSvgProps> = ({ id, className = 'w-8 h-8' }) => {
  switch (id) {
    case 'sakura':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Sakura sticker">
          <g transform="translate(24 24)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg})`}
                d="M0 0 C-7 -6 -8 -17 0 -20 C2 -16 3 -16 5 -20 C11 -16 9 -5 0 0Z"
                fill="#F7C7CE"
                stroke="#C87584"
                strokeWidth="1.2"
              />
            ))}
            <circle cx="0" cy="0" r="4" fill="#D4A359" />
            <circle cx="-2" cy="-5" r="0.9" fill="#C84B31" />
            <circle cx="2" cy="-5" r="0.9" fill="#C84B31" />
            <circle cx="4" cy="2" r="0.9" fill="#C84B31" />
          </g>
        </svg>
      );

    case 'daruma':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Daruma sticker">
          <ellipse cx="24" cy="26" rx="16" ry="17" fill="#C84B31" stroke="#8C2F1C" strokeWidth="1.5" />
          <ellipse cx="24" cy="20" rx="11" ry="7.5" fill="#FAF6EE" />
          <circle cx="19" cy="20" r="3" fill="#1C1917" />
          <circle cx="19.8" cy="19.2" r="0.9" fill="#FAF6EE" />
          <circle cx="29" cy="20" r="3" fill="#FAF6EE" stroke="#1C1917" strokeWidth="1.2" />
          <path d="M16 14.5 Q19 13 21.5 15" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M26.5 15 Q29 13 32 14.5" stroke="#1C1917" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20 24 Q24 22.5 28 24" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 33 Q24 29 32 33" stroke="#D4A359" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M19 37.5 Q24 35 29 37.5" stroke="#D4A359" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'kintsugi-seal':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Gold kintsugi seal sticker">
          <circle cx="24" cy="24" r="18" fill="#D4A359" stroke="#A87B32" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="13.5" fill="none" stroke="#FFF8E6" strokeWidth="1" strokeDasharray="3 2" />
          <path d="M13 32 L21 25 L25 27 L35 16" stroke="#FFF8E6" strokeWidth="1.8" strokeLinecap="round" />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fontFamily="Noto Serif JP, serif"
            fontSize="11"
            fontWeight="700"
            fill="#FAF6EE"
          >
            金
          </text>
        </svg>
      );

    case 'sunrise':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Sunrise sticker">
          <circle cx="24" cy="26" r="10.5" fill="#E88B5A" stroke="#C84B31" strokeWidth="1.2" />
          <path d="M24 9V12.5M12 14L14.5 16.5M36 14L33.5 16.5M7 26H10.5M37.5 26H41" stroke="#D4A359" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 33 Q16 29 24 33 Q32 37 41 33" stroke="#4A7C59" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M10 38 Q19 35 28 38 Q34 40 39 38" stroke="#D4A359" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'trophy':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Trophy sticker">
          <path d="M15 12H33V22C33 27.5 29 31 24 31C19 31 15 27.5 15 22V12Z" fill="#E8C784" stroke="#A87B32" strokeWidth="1.5" />
          <path d="M15 15H11C10 21 12.5 24 16 24" stroke="#A87B32" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M33 15H37C38 21 35.5 24 32 24" stroke="#A87B32" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="21.5" y="31" width="5" height="6" fill="#D4A359" stroke="#A87B32" strokeWidth="1.2" />
          <rect x="16" y="37" width="16" height="4" rx="1.5" fill="#A87B32" />
          <circle cx="24" cy="20" r="2.6" fill="#FAF6EE" />
        </svg>
      );

    case 'lotus':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Lotus sticker">
          <path d="M24 34 C14 34 7 28 8 22 C13 22 18 26 24 34Z" fill="#F2CDD4" stroke="#A65A6D" strokeWidth="1.2" />
          <path d="M24 34 C34 34 41 28 40 22 C35 22 30 26 24 34Z" fill="#F2CDD4" stroke="#A65A6D" strokeWidth="1.2" />
          <path d="M24 34 C15 28 13 18 16 14 C21 17 23 24 24 34Z" fill="#F8E1E5" stroke="#A65A6D" strokeWidth="1.2" />
          <path d="M24 34 C33 28 35 18 32 14 C27 17 25 24 24 34Z" fill="#F8E1E5" stroke="#A65A6D" strokeWidth="1.2" />
          <path d="M24 34 C18 24 19 14 24 10 C29 14 30 24 24 34Z" fill="#FFFDF9" stroke="#A65A6D" strokeWidth="1.2" />
          <path d="M12 37 Q24 41 36 37" stroke="#4A7C59" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'sparkles':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Sparkles sticker">
          <path d="M24 8 L26.8 19.2 L38 22 L26.8 24.8 L24 36 L21.2 24.8 L10 22 L21.2 19.2 Z" fill="#D4A359" stroke="#A87B32" strokeWidth="1.2" />
          <path d="M36 9 L37.3 13.7 L42 15 L37.3 16.3 L36 21 L34.7 16.3 L30 15 L34.7 13.7 Z" fill="#E8C784" />
          <path d="M12 30 L13 33.5 L16.5 34.5 L13 35.5 L12 39 L11 35.5 L7.5 34.5 L11 33.5 Z" fill="#C84B31" />
        </svg>
      );
  }
};

export const HankoSeal: React.FC<{ year?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  year = '2027',
  size = 'md',
}) => {
  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-[9px] rounded-md'
      : size === 'lg'
        ? 'w-14 h-14 text-sm rounded-lg'
        : 'w-10 h-10 text-[10px] rounded-md';

  return (
    <div
      className={`hanko-seal ${dims} bg-[#C84B31]/[0.06] flex flex-col items-center justify-center font-jp font-bold leading-none select-none shrink-0`}
      aria-label={`${year} vermilion hanko seal`}
    >
      <span className="tracking-tight">{year}</span>
      <span className="text-[0.8em] mt-0.5 opacity-90">和美</span>
    </div>
  );
};
