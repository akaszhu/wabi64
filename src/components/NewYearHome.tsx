import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Dices,
  Grid3X3,
  Image as ImageIcon,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { STARTER_TEMPLATES } from '../data/templates';
import { prefersReducedMotion } from '../utils/celebrate';
import { FireworksCanvas, type FireworksCanvasHandle } from './FireworksCanvas';
import { HankoSeal } from './Stickers';

interface NewYearHomeProps {
  userName: string;
  activeTemplateId: string | null;
  onChangeName: (name: string) => void;
  onSelectTemplateAndEnter: (templateId: string, mode: 'mandala' | 'vision') => void;
  onEnterDashboard: (mode: 'mandala' | 'vision', selectedTemplateId?: string) => void;
}

const AMBIENT_EMBERS = [
  { left: '8%', top: '22%', size: 4, delay: '0s', cls: 'animate-ember-slow' },
  { left: '19%', top: '58%', size: 3, delay: '1.1s', cls: 'animate-ember-mid' },
  { left: '34%', top: '16%', size: 5, delay: '0.6s', cls: 'animate-ember-slow' },
  { left: '66%', top: '14%', size: 3, delay: '1.8s', cls: 'animate-ember-mid' },
  { left: '81%', top: '28%', size: 5, delay: '0.4s', cls: 'animate-ember-slow' },
  { left: '91%', top: '54%', size: 3, delay: '2.2s', cls: 'animate-ember-mid' },
  { left: '49%', top: '9%', size: 4, delay: '1.5s', cls: 'animate-ember-slow' },
  { left: '13%', top: '42%', size: 3, delay: '2.5s', cls: 'animate-ember-mid' },
];

export const NewYearHome: React.FC<NewYearHomeProps> = ({
  userName,
  activeTemplateId,
  onChangeName,
  onSelectTemplateAndEnter,
  onEnterDashboard,
}) => {
  const fireworksRef = useRef<FireworksCanvasHandle>(null);
  const [fireworksOn, setFireworksOn] = useState<boolean>(() => !prefersReducedMotion());
  const [pickedTemplateId, setPickedTemplateId] = useState<string>(
    activeTemplateId ?? STARTER_TEMPLATES[0].id
  );

  const displayBoardTitle = userName.trim()
    ? `${userName.trim()}'s 2027 Board`
    : 'Your 2027 Board';

  const handleHeroBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    // Ignore clicks on interactive elements so buttons/inputs remain effortless
    if (target.closest('button, input, textarea, a, label, [data-no-burst="true"]')) {
      return;
    }
    if (!fireworksOn) setFireworksOn(true);
    fireworksRef.current?.launchBurst(e.clientX, e.clientY);
  };

  const handleLaunchButton = () => {
    if (!fireworksOn) setFireworksOn(true);
    window.setTimeout(() => {
      fireworksRef.current?.launchVolley(4);
    }, 20);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#1C1917] overflow-x-hidden">
      {/* KINTSUGI TWILIGHT HERO WITH INTERACTIVE FIRECRACKERS */}
      <section
        onClick={handleHeroBackgroundClick}
        className="relative kintsugi-twilight text-[#FAF6EE] overflow-hidden cursor-crosshair"
        aria-label="2027 New Year welcome hero — tap the sky to launch firecrackers"
      >
        {/* Interactive HTML5 Canvas Firecrackers Layer */}
        <FireworksCanvas
          ref={fireworksRef}
          active={fireworksOn}
          autoLaunch={fireworksOn}
          className="absolute inset-0 z-10 w-full h-full"
        />

        {/* Soft Ambient Warm Lantern Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-80 h-80 rounded-full bg-[#D4A359]/14 blur-3xl animate-lantern-glow z-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 right-[8%] w-72 h-72 rounded-full bg-[#C84B31]/16 blur-3xl animate-lantern-glow z-0"
          style={{ animationDelay: '2.1s' }}
        />

        {/* Floating Golden Embers */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {AMBIENT_EMBERS.map((ember, idx) => (
            <span
              key={idx}
              className={`absolute rounded-full bg-[#F4D58D] ${ember.cls}`}
              style={{
                left: ember.left,
                top: ember.top,
                width: `${ember.size}px`,
                height: `${ember.size}px`,
                animationDelay: ember.delay,
                boxShadow: '0 0 10px 2px rgba(244, 213, 141, 0.5)',
              }}
            />
          ))}
        </div>

        {/* Minimal Transparent Top Bar inside Hero */}
        <header className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#FAF6EE]">
              Wabi 64
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleLaunchButton}
              className="spring-press inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#FAF6EE]/12 hover:bg-[#FAF6EE]/20 border border-[#E8C784]/40 text-[#FFF5DE] backdrop-blur-sm whitespace-nowrap"
            >
              <span>Launch Firecrackers 🎆</span>
            </button>

            <button
              type="button"
              onClick={() => setFireworksOn((on) => !on)}
              aria-label={fireworksOn ? 'Pause fireworks animation' : 'Play fireworks animation'}
              title={fireworksOn ? 'Pause fireworks' : 'Resume fireworks'}
              className="spring-press w-8 h-8 rounded-full inline-flex items-center justify-center bg-[#FAF6EE]/10 hover:bg-[#FAF6EE]/20 border border-[#FAF6EE]/20 text-[#FFF5DE] shrink-0"
            >
              {fireworksOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {/* Main Hero Stack */}
        <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-16 sm:pb-24">
          {/* Shimmering 2027 New Year Badge */}
          <div className="text-center animate-hero-1">
            <span className="gold-shimmer-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E8C784]/55 text-[11px] sm:text-xs font-jp font-semibold tracking-[0.18em] text-[#FFF1C9]">
              二〇二七 · HAPPY NEW YEAR 2027
            </span>
          </div>

          {/* Display Headline */}
          <div className="mt-5 text-center max-w-3xl mx-auto animate-hero-2">
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.08] text-[#FAF6EE] text-balance">
              Craft a calm, joyful 2027 — stitched in gold.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#E5DDD0]/85 leading-relaxed max-w-xl mx-auto">
              Tap anywhere in the night sky to light a firecracker, then step into your personal
              Harada 64-box goal board and vision wall.
            </p>
          </div>

          {/* Personal Gift Letter Card from Akash Chandrasekar */}
          <div className="mt-8 sm:mt-10 max-w-2xl mx-auto animate-hero-3" data-no-burst="true">
            <article className="relative rounded-2xl bg-[#FFFDF9] washi-surface text-[#1C1917] border-2 border-[#D4A359]/60 shadow-[0_24px_64px_-16px_rgba(13,16,27,0.6)] overflow-hidden">
              {/* Decorative Envelope Fold Accent Band */}
              <div
                aria-hidden="true"
                className="h-2 w-full"
                style={{
                  background:
                    'linear-gradient(90deg, #C84B31 0%, #D4A359 35%, #F4D58D 52%, #D4A359 70%, #C84B31 100%)',
                }}
              />

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-jp tracking-[0.18em] text-[#A87B32] uppercase">
                      A Personal Gift Note
                    </p>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] mt-1">
                      For you, heading into 2027
                    </h2>
                  </div>
                  <HankoSeal year="2027" size="md" />
                </div>

                <div className="kintsugi-divider my-4" />

                <blockquote className="font-serif text-[16px] sm:text-[18px] leading-[1.68] text-[#292524] italic">
                  “2027 is almost here, and next year deserves to be something truly special for you.
                  Make sure you fill this in and actually make use of it — I&apos;m going to use it
                  too. I hope by the end of 2027 we both check in on each other&apos;s dashboards and
                  see just how far we&apos;ve come.”
                </blockquote>

                <p className="mt-4 text-sm font-semibold text-[#C84B31] tracking-wide">
                  — Akash Chandrasekar
                </p>

                {/* Visitor Name Input & Live Board Preview */}
                <div className="mt-6 pt-5 border-t border-[#1C1917]/10 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <label
                      htmlFor="home-visitor-name"
                      className="text-xs font-semibold text-[#1C1917]"
                    >
                      What&apos;s your name? <span className="font-normal text-[#78716C]">(optional)</span>
                    </label>
                    <span className="text-xs text-[#57534E]">
                      Board title:{' '}
                      <strong className="font-serif text-[#1C1917]">{displayBoardTitle}</strong>
                    </span>
                  </div>
                  <input
                    id="home-visitor-name"
                    type="text"
                    value={userName}
                    onChange={(e) => onChangeName(e.target.value)}
                    placeholder="Enter your name"
                    maxLength={50}
                    className="w-full rounded-xl border border-[#1C1917]/15 bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#D4A359] transition-colors"
                  />
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterDashboard('mandala', pickedTemplateId)}
                    className="spring-press flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C84B31] hover:bg-[#A63A23] text-[#FAF6EE] text-sm font-semibold shadow-sm whitespace-nowrap"
                  >
                    Start My 2027 Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterDashboard('vision', pickedTemplateId)}
                    className="spring-press inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FAF6EE] hover:bg-[#F2EADE] border border-[#1C1917]/15 text-[#1C1917] text-sm font-semibold whitespace-nowrap"
                  >
                    <ImageIcon className="w-4 h-4 text-[#4A7C59]" />
                    Open Photo Vision Board
                  </button>
                </div>

                <p className="mt-3 text-[11px] text-center text-[#78716C]">
                  Zero login · Zero backend · Autosaved privately in your browser
                </p>
              </div>
            </article>
          </div>

          {/* Starter Template Quick Preview Strip */}
          <div className="mt-9 max-w-4xl mx-auto animate-hero-4" data-no-burst="true">
            <p className="text-center text-xs font-medium text-[#E8C784] tracking-wide mb-3">
              Pick a starter vibe to jump in quickly
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {STARTER_TEMPLATES.map((tpl) => {
                const selected = pickedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setPickedTemplateId(tpl.id);
                      onSelectTemplateAndEnter(tpl.id, 'mandala');
                    }}
                    className={`spring-press text-left rounded-xl p-3 border backdrop-blur-sm transition-all ${
                      selected
                        ? 'bg-[#FFFDF9] border-[#D4A359] text-[#1C1917] shadow-md'
                        : 'bg-[#FFFDF9]/92 border-[#D4A359]/35 text-[#1C1917] hover:border-[#D4A359]'
                    }`}
                  >
                    <span className="text-lg leading-none block" aria-hidden="true">
                      {tpl.emoji}
                    </span>
                    <span className="mt-1.5 block font-serif text-xs font-semibold leading-tight truncate">
                      {tpl.shortName} 2027
                    </span>
                    <span className="mt-0.5 block text-[10px] text-[#78716C] truncate">
                      8 pillars · 64 steps
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BELOW THE FOLD: SUNLIT WARM WASHI 3-CARD VISUAL EXPLAINER */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-jp text-xs tracking-[0.18em] text-[#A87B32]">HOW WABI 64 WORKS</p>
          <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance">
            Three gentle rituals to shape your year
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#57534E]">
            Built to feel like a favorite handmade Japanese notebook — calm, tactile, and joyful to
            revisit every Sunday.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {/* Card 1: 64-Box Harada Method */}
          <div className="spring-press rounded-2xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 flex flex-col justify-between shadow-xs hover:border-[#D4A359]/60">
            <div>
              {/* Crisp Miniature 3×3 Grid Visual */}
              <div
                aria-hidden="true"
                className="w-16 h-16 grid grid-cols-3 gap-1 p-1.5 rounded-xl bg-[#F2EADE] border border-[#D4A359]/40 mb-5"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
                  <span
                    key={cell}
                    className={`rounded-[3px] ${
                      cell === 4 ? 'bg-[#C84B31]' : 'bg-[#FFFDF9] border border-[#1C1917]/12'
                    }`}
                  />
                ))}
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                64-Box Harada Method
              </h3>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                Place one heartfelt 2027 goal in the center, surround it with 8 synced pillars, and
                turn each into 8 small concrete actions — 64 calm stepping stones.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterDashboard('mandala')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C84B31] hover:underline self-start"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              Open the 9×9 Mandala
            </button>
          </div>

          {/* Card 2: Wabi-Sabi 70-80% */}
          <div className="spring-press rounded-2xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 flex flex-col justify-between shadow-xs hover:border-[#D4A359]/60">
            <div>
              {/* Miniature Golden Zone Bar Visual */}
              <div aria-hidden="true" className="mb-5 pt-2">
                <div className="flex items-center justify-between text-[10px] font-medium text-[#A87B32] mb-1.5 tabular-nums">
                  <span>0%</span>
                  <span>70–80% Gold</span>
                  <span>100%</span>
                </div>
                <div className="relative h-4 rounded-full bg-[#EFE8DA] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: '76%',
                      background: 'linear-gradient(90deg, #4A7C59 0%, #D4A359 80%, #F4D58D 100%)',
                    }}
                  />
                  <div
                    className="absolute top-0 bottom-0 golden-zone-band border-x border-[#D4A359]"
                    style={{ left: '70%', width: '10%' }}
                  />
                </div>
                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#8C6523]">
                  <Sparkles className="w-3 h-3 text-[#D4A359]" />
                  Kintsugi Complete
                </div>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                Wabi-Sabi 70–80%
              </h3>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                Progress over perfection. Nobody needs 100% — reaching the 70–80% Golden Zone is a
                huge win celebrated with a burst of firecrackers and gold.
              </p>
            </div>
            <p className="mt-5 text-xs text-[#78716C] tabular-nums">
              45–51 boxes of 64 = Kintsugi Complete
            </p>
          </div>

          {/* Card 3: Fun Miss Dares */}
          <div className="spring-press rounded-2xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 flex flex-col justify-between shadow-xs hover:border-[#D4A359]/60">
            <div>
              <div
                aria-hidden="true"
                className="w-16 h-16 rounded-xl bg-[#FBECE8] border border-[#C84B31]/30 flex items-center justify-center text-[#C84B31] mb-5"
              >
                <Dices className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                Fun Miss Dares
              </h3>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                Stay playful and accountable. Every pillar and vision card carries a lighthearted
                dare — spin for coffee treats, a 5K run, charity, or a voice-note song.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterDashboard('vision')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A7C59] hover:underline self-start"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Explore Vision Board
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1C1917]/10 bg-[#F4ECE0]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#57534E]">
          <p className="font-serif text-sm text-[#1C1917]">
            A 2027 New Year Gift from <span className="font-semibold">Akash Chandrasekar</span>
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onEnterDashboard('mandala')}
              className="hover:text-[#1C1917] transition-colors underline underline-offset-2"
            >
              64-Box Mandala
            </button>
            <button
              type="button"
              onClick={() => onEnterDashboard('vision')}
              className="hover:text-[#1C1917] transition-colors underline underline-offset-2"
            >
              Vision Board
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
