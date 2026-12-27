import React, { useEffect, useState } from 'react';
import { Gift, ArrowRight, X } from 'lucide-react';
import { STARTER_TEMPLATES } from '../data/templates';
import { HankoSeal } from './Stickers';
import { triggerKintsugiConfetti } from '../utils/celebrate';

interface GiftWelcomeModalProps {
  open: boolean;
  initialName: string;
  onStartWithTemplate: (templateId: string, name: string) => void;
  onStartFresh: (name: string) => void;
  onSkip: (name: string) => void;
}

export const GiftWelcomeModal: React.FC<GiftWelcomeModalProps> = ({
  open,
  initialName,
  onStartWithTemplate,
  onStartFresh,
  onSkip,
}) => {
  const [unwrapped, setUnwrapped] = useState(false);
  const [name, setName] = useState(initialName);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('balanced-2027');

  useEffect(() => {
    if (open) {
      setUnwrapped(false);
      setName(initialName);
    }
  }, [open, initialName]);

  if (!open) return null;

  const handleUnwrap = () => {
    setUnwrapped(true);
    triggerKintsugiConfetti({ x: 0.5, y: 0.45 }, 'celebrate');
  };

  const handleEnter = () => {
    if (selectedTemplateId === 'blank') {
      onStartFresh(name.trim());
    } else {
      onStartWithTemplate(selectedTemplateId, name.trim());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 backdrop-blur-[4px] p-4 overflow-y-auto animate-gentle-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-welcome-title"
    >
      <div className="relative w-full max-w-2xl my-auto">
        {/* Always-accessible skip button */}
        <button
          type="button"
          onClick={() => onSkip(name.trim())}
          className="absolute -top-11 right-0 inline-flex items-center gap-1.5 text-xs font-medium text-[#FAF6EE]/90 hover:text-white transition-colors px-2 py-1"
        >
          Skip intro
          <X className="w-3.5 h-3.5" />
        </button>

        {!unwrapped ? (
          /* Tactile Wrapped Gift Envelope */
          <div className="envelope-stage mx-auto max-w-lg animate-soft-rise">
            <button
              type="button"
              onClick={handleUnwrap}
              className="group relative block w-full rounded-2xl overflow-hidden text-left shadow-2xl border border-[#D4A359]/45 bg-[#F4ECE0] washi-surface focus-visible:ring-2 focus-visible:ring-[#D4A359] transition-transform duration-300 hover:-translate-y-1 active:translate-y-0"
              aria-label="Tap to unwrap your 2027 New Year gift"
            >
              {/* Decorative Gold Frame Inside Envelope */}
              <div className="p-8 sm:p-12 pt-14 pb-12 text-center relative z-10">
                {/* Envelope Top Triangular Flap */}
                <div
                  aria-hidden="true"
                  className="envelope-flap absolute top-0 left-0 right-0 h-32 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, #EFE5D4 0%, #E7D9C2 100%)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    boxShadow: 'inset 0 -1px 0 rgba(212,163,89,0.5)',
                  }}
                />

                {/* Vertical Vermilion Silk Ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-5 bg-[#C84B31] shadow-sm pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, rgba(0,0,0,0.12), rgba(255,255,255,0.18) 45%, rgba(0,0,0,0.14))',
                  }}
                />
                {/* Horizontal Vermilion Silk Ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[44%] -translate-y-1/2 h-5 bg-[#C84B31] shadow-sm pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(0,0,0,0.12))',
                  }}
                />

                {/* Subtle Japanese header text */}
                <div className="relative z-20 mb-5 flex justify-center">
                  <span className="font-jp text-xs tracking-[0.22em] text-[#57534E] bg-[#F4ECE0]/90 px-3 py-1 rounded">
                    二〇二七 · 謹賀新年
                  </span>
                </div>

                {/* Central Wax Seal CTA */}
                <div className="relative z-20 my-6 flex justify-center">
                  <div className="w-24 h-24 rounded-full bg-[#C84B31] border-4 border-[#E8C784] shadow-xl flex flex-col items-center justify-center text-[#FAF6EE] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
                    <span className="font-jp text-xs tracking-widest opacity-90">和美</span>
                    <span className="font-serif text-xl font-bold leading-none mt-0.5">2027</span>
                  </div>
                </div>

                {/* Title on Envelope */}
                <div className="relative z-20 mt-6 inline-block bg-[#F4ECE0]/95 px-4 py-3 rounded-xl border border-[#D4A359]/30">
                  <h1
                    id="gift-welcome-title"
                    className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug text-balance"
                  >
                    A 2027 New Year Gift from Akash Chandrasekar
                  </h1>
                  <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#C84B31]">
                    <Gift className="w-4 h-4" />
                    Tap the seal to unwrap
                  </p>
                </div>
              </div>
            </button>
          </div>
        ) : (
          /* Unwrapped Letter Card */
          <div className="rounded-2xl bg-[#FFFDF9] washi-surface border border-[#D4A359]/45 shadow-2xl overflow-hidden animate-soft-rise">
            <div className="kintsugi-divider" />
            <div className="p-6 sm:p-8 max-h-[84vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-jp text-xs tracking-[0.16em] text-[#A87B32]">
                    Wabi 64 · New Year Edition
                  </p>
                  <h1
                    id="gift-welcome-title"
                    className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight text-balance"
                  >
                    A 2027 New Year Gift from Akash Chandrasekar
                  </h1>
                </div>
                <HankoSeal year="2027" size="md" />
              </div>

              <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#57534E] max-w-prose">
                <p>
                  Here is a quiet, joyful stationery space for your 2027 — no login, no server,
                  saved privately right in your browser. It blends two Japanese ideas:
                </p>
                <p>
                  <strong className="text-[#1C1917]">Harada Open Window 64:</strong> Place one
                  heartfelt 2027 goal in the center, surround it with 8 pillars, and expand each into
                  8 small concrete actions — 64 gentle stepping stones.
                </p>
                <p>
                  <strong className="text-[#1C1917]">Wabi-Sabi:</strong> Nobody needs 100%.
                  Reaching <strong className="text-[#A87B32]">70–80%</strong> is{' '}
                  <strong className="text-[#1C1917]">Kintsugi Complete ✨</strong> — progress over
                  perfection, with a playful dare if you ever miss a pillar.
                </p>
              </div>

              <div className="kintsugi-divider my-6" />

              {/* Name Entry */}
              <div className="space-y-1.5">
                <label
                  htmlFor="welcome-name-input"
                  className="block text-xs font-semibold text-[#1C1917]"
                >
                  What should we call your board?
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <input
                    id="welcome-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="flex-1 rounded-lg border border-[#1C1917]/15 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#C84B31]"
                    maxLength={50}
                  />
                  <span className="text-xs text-[#57534E] whitespace-nowrap">
                    Preview:{' '}
                    <strong className="text-[#1C1917]">
                      {name.trim() ? `${name.trim()}'s 2027 Board` : 'Your 2027 Board'}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Starter Template Selection */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-[#1C1917]">
                    Choose a starting point
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId('blank')}
                    className={`text-xs font-medium transition-colors underline underline-offset-2 ${
                      selectedTemplateId === 'blank'
                        ? 'text-[#C84B31]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Start fresh (blank board)
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STARTER_TEMPLATES.map((tpl) => {
                    const active = selectedTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`text-left rounded-xl border p-3 transition-all ${
                          active
                            ? 'bg-[#FAF1DF]/70 border-[#D4A359] shadow-sm'
                            : 'bg-white border-[#1C1917]/10 hover:border-[#D4A359]/60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base" aria-hidden="true">
                            {tpl.emoji}
                          </span>
                          <span className="text-sm font-semibold text-[#1C1917] truncate">
                            {tpl.name}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#57534E] line-clamp-2">{tpl.tagline}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onStartFresh(name.trim())}
                  className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors py-2"
                >
                  Or start with an empty canvas
                </button>
                <button
                  type="button"
                  onClick={handleEnter}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#C84B31] hover:bg-[#A63A23] text-[#FAF6EE] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
                >
                  Open My 2027 Board
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
