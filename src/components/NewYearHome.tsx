import React, { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { STARTER_TEMPLATES } from '../data/templates';
import { prefersReducedMotion } from '../utils/celebrate';
import { FireworksCanvas, type FireworksCanvasHandle } from './FireworksCanvas';

interface NewYearHomeProps {
  userName: string;
  activeTemplateId: string | null;
  onChangeName: (name: string) => void;
  onSelectTemplateAndEnter: (templateId: string, mode: 'mandala' | 'vision') => void;
  onEnterDashboard: (mode: 'mandala' | 'vision', selectedTemplateId?: string) => void;
}

export const NewYearHome: React.FC<NewYearHomeProps> = ({
  userName,
  activeTemplateId,
  onChangeName,
  onSelectTemplateAndEnter,
  onEnterDashboard,
}) => {
  const fireworksRef = useRef<FireworksCanvasHandle>(null);
  const [fireworksOn, setFireworksOn] = useState<boolean>(() => !prefersReducedMotion());
  const pickedTemplateId = activeTemplateId ?? STARTER_TEMPLATES[0].id;

  const handleHeroBackgroundClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, a, label, [data-no-burst="true"]')) {
      return;
    }
    if (!fireworksOn) setFireworksOn(true);
    fireworksRef.current?.launchBurst(e.clientX, e.clientY);
  };

  const handleLaunchButton = () => {
    if (!fireworksOn) setFireworksOn(true);
    window.setTimeout(() => {
      fireworksRef.current?.launchVolley(3);
    }, 20);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#1C1917] overflow-x-hidden">
      {/* FULL-SCREEN HANABI HERO */}
      <section
        onClick={handleHeroBackgroundClick}
        className="relative min-h-[92vh] bg-[#040917] text-[#FAF6EE] overflow-hidden cursor-crosshair flex flex-col"
        aria-label="2027 New Year homepage. Tap anywhere in the night sky for more fireworks."
      >
        {/* Cinematic Japanese Hanabi Fireworks Canvas */}
        <FireworksCanvas
          ref={fireworksRef}
          active={fireworksOn}
          autoLaunch={fireworksOn}
          className="absolute inset-0 z-0 w-full h-full"
        />

        {/* Subtle dark center scrim so hero text stays crisp over bright blooms */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse 62% 56% at 50% 48%, rgba(4, 9, 23, 0.56) 0%, rgba(4, 9, 23, 0.18) 65%, rgba(4, 9, 23, 0) 100%)',
          }}
        />

        {/* Minimal Top Bar */}
        <header className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <span className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-[#FAF6EE]">
            Wabi 64
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLaunchButton}
              className="spring-press px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/18 border border-white/20 text-[#FAF6EE] backdrop-blur-md whitespace-nowrap"
            >
              Launch
            </button>

            <button
              type="button"
              onClick={() => setFireworksOn((on) => !on)}
              aria-label={fireworksOn ? 'Pause fireworks' : 'Play fireworks'}
              className="spring-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/18 border border-white/20 text-[#FAF6EE] backdrop-blur-md whitespace-nowrap"
            >
              {fireworksOn ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{fireworksOn ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        </header>

        {/* Centered Serene Hero & Personal Letter Card */}
        <div className="relative z-10 flex-1 flex flex-col justify-center max-w-3xl w-full mx-auto px-5 sm:px-8 pt-6 pb-20 sm:pb-24">
          {/* Clean Hero Heading */}
          <div className="text-center animate-hero-1">
            <p className="text-xs font-medium tracking-[0.28em] text-[#FFE382]/90">
              2027
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-medium tracking-tight leading-[1.08] text-[#FFFFFF] text-balance drop-shadow-[0_2px_22px_rgba(4,9,23,0.75)]">
              Make 2027 your year.
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-[#E2E8F4]/90 drop-shadow-[0_1px_12px_rgba(4,9,23,0.7)]">
              A New Year gift for your goals, plans, and dreams.
            </p>
          </div>

          {/* Warm Cotton/Washi Personal Gift Letter Card */}
          <div className="mt-9 sm:mt-11 max-w-xl w-full mx-auto animate-hero-2" data-no-burst="true">
            <article className="rounded-2xl bg-[#FCF9F2]/96 backdrop-blur-sm text-[#1C1917] border border-[#D4A359]/45 shadow-[0_28px_72px_-16px_rgba(4,9,23,0.72)] p-7 sm:p-10">
              <div className="flex items-start justify-between gap-4">
                <span className="font-jp text-[11px] tracking-[0.16em] text-[#8C6523]">
                  A note for 2027
                </span>
                <span
                  aria-label="2027 stamp"
                  className="inline-flex items-center justify-center px-2 py-0.5 border border-[#C84B31] text-[#C84B31] bg-[#C84B31]/[0.05] rounded text-[11px] font-jp font-semibold tracking-wider shrink-0"
                >
                  2027
                </span>
              </div>

              <p className="mt-5 font-serif text-[17px] sm:text-[19px] leading-[1.68] text-[#292524]">
                2027 is almost here, and I hope next year turns out to be something truly special for
                you. Fill this in and actually make use of it. I am using it too. At the end of 2027,
                let&apos;s check in on each other&apos;s boards and see how far we have come.
              </p>

              <p className="mt-5 text-right text-sm font-medium text-[#1C1917]">
                Akash Chandrasekar
              </p>

              <div className="mt-7 pt-6 border-t border-[#1C1917]/10 space-y-3.5">
                <input
                  id="home-visitor-name"
                  type="text"
                  value={userName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Your name (optional)"
                  maxLength={50}
                  className="w-full rounded-lg border border-[#1C1917]/15 bg-white px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C]/80 focus:border-[#D4A359] transition-colors"
                />

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEnterDashboard('mandala', pickedTemplateId)}
                    className="spring-press flex-1 px-5 py-2.5 rounded-lg bg-[#1C1917] hover:bg-[#2E2926] text-[#FAF6EE] text-sm font-medium whitespace-nowrap"
                  >
                    Open My 2027 Board
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterDashboard('vision', pickedTemplateId)}
                    className="spring-press flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-transparent hover:bg-[#EFE8DA] border border-[#1C1917]/18 text-[#1C1917] text-sm font-medium whitespace-nowrap"
                  >
                    Photo Vision Board
                  </button>
                </div>
              </div>
            </article>

            <p className="mt-5 text-center text-xs text-[#E2E8F4]/78 drop-shadow-[0_1px_10px_rgba(4,9,23,0.85)]">
              Tap anywhere in the night sky for more fireworks.
            </p>
          </div>
        </div>
      </section>

      {/* MINIMAL BELOW-THE-FOLD SECTION */}
      <section className="max-w-5xl w-full mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="rounded-xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 sm:p-7">
            <h2 className="font-serif text-lg font-medium text-[#1C1917]">
              64-Box Goal Grid
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              One main goal for 2027, 8 life areas, and 64 small actions.
            </p>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 sm:p-7">
            <h2 className="font-serif text-lg font-medium text-[#1C1917]">
              Aim for 70 to 80%
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              Real life is never 100%. Finishing 70 to 80% is a full win.
            </p>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#1C1917]/10 p-6 sm:p-7">
            <h2 className="font-serif text-lg font-medium text-[#1C1917]">
              Fun Miss Dares
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              Add a playful dare for missed goals to keep things light.
            </p>
          </div>
        </div>

        {/* Understated Template Strip */}
        <div className="mt-16 pt-12 border-t border-[#1C1917]/10">
          <p className="text-xs font-medium text-[#57534E] mb-5">
            Start from a template
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {STARTER_TEMPLATES.map((tpl) => {
              const selected = pickedTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onSelectTemplateAndEnter(tpl.id, 'mandala')}
                  className={`spring-press text-left rounded-lg px-3.5 py-3 border transition-colors ${
                    selected
                      ? 'bg-[#FFFDF9] border-[#D4A359] text-[#1C1917]'
                      : 'bg-[#FFFDF9]/75 border-[#1C1917]/10 text-[#1C1917] hover:border-[#D4A359]/70'
                  }`}
                >
                  <span className="text-sm font-serif font-medium block truncate">
                    {tpl.shortName}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#78716C] block truncate">
                    {tpl.name.includes('2027') ? 'All areas' : '8 pillars'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1C1917]/10">
        <div className="max-w-5xl w-full mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#57534E]">
          <p>Made for 2027 by Akash Chandrasekar</p>
          <p>Saved privately on your device.</p>
        </div>
      </footer>
    </div>
  );
};
