import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Lightbulb,
  Maximize2,
  Palette,
  Plus,
  X,
} from 'lucide-react';
import type { MandalaPillar } from '../types/wabi';
import {
  getInspireIdeas,
  OUTER_BLOCK_INDICES,
  PILLAR_COLORS,
  PILLAR_EMOJIS,
} from '../data/presets';
import { DareField } from './DareField';
import { MasteryMeter } from './MasteryMeter';
import { triggerKintsugiConfetti } from '../utils/celebrate';

interface MandalaViewProps {
  mainGoal: string;
  pillars: MandalaPillar[];
  onUpdateMainGoal: (text: string) => void;
  onUpdatePillar: (pillarId: number, patch: Partial<Pick<MandalaPillar, 'title' | 'emoji' | 'color' | 'tint' | 'missDare'>>) => void;
  onUpdateActionText: (pillarId: number, actionIndex: number, text: string) => void;
  onToggleActionDone: (pillarId: number, actionIndex: number, eventOrigin?: { x: number; y: number }) => void;
  onGoldenZoneHit?: (pct: 70 | 80) => void;
}

/** Cell positions inside an outer 3x3 block that hold the 8 actions (skipping center 4) */
const ACTION_CELL_POSITIONS = [0, 1, 2, 3, 5, 6, 7, 8] as const;

export const MandalaView: React.FC<MandalaViewProps> = ({
  mainGoal,
  pillars,
  onUpdateMainGoal,
  onUpdatePillar,
  onUpdateActionText,
  onToggleActionDone,
  onGoldenZoneHit,
}) => {
  const [zoomedBlock, setZoomedBlock] = useState<'center' | number | null>(null);
  const [shimmerKey, setShimmerKey] = useState<string | null>(null);
  const [inspireOpenFor, setInspireOpenFor] = useState<number | null>(null);
  const [pickerOpenFor, setPickerOpenFor] = useState<number | null>(null);
  const [showDaresOverview, setShowDaresOverview] = useState(true);

  const stats = useMemo(() => {
    let completed = 0;
    let filled = 0;
    for (const p of pillars) {
      for (const a of p.actions) {
        if (a.done) completed += 1;
        if (a.text.trim().length > 0) filled += 1;
      }
    }
    return { completed, total: 64, filled };
  }, [pillars]);

  const handleCheck = (
    e: React.MouseEvent<HTMLButtonElement>,
    pillarId: number,
    actionIndex: number,
    currentlyDone: boolean
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };

    onToggleActionDone(pillarId, actionIndex, origin);

    if (!currentlyDone) {
      const key = `${pillarId}-${actionIndex}`;
      setShimmerKey(key);
      window.setTimeout(() => {
        setShimmerKey((prev) => (prev === key ? null : prev));
      }, 820);

      // Extra celebration if this check enters the 70-80% Golden Wabi-Sabi Zone (45..51)
      const nextCompleted = stats.completed + 1;
      if (nextCompleted === 45) {
        triggerKintsugiConfetti(origin, 'celebrate');
        onGoldenZoneHit?.(70);
      } else if (nextCompleted === 52) {
        triggerKintsugiConfetti(origin, 'celebrate');
        onGoldenZoneHit?.(80);
      } else {
        triggerKintsugiConfetti(origin, 'subtle');
      }
    }
  };

  const applyInspireIdea = (pillar: MandalaPillar, idea: string) => {
    const emptyIdx = pillar.actions.findIndex((a) => !a.text.trim());
    if (emptyIdx !== -1) {
      onUpdateActionText(pillar.id, emptyIdx, idea);
    } else {
      // Replace the last uncompleted slot, or slot 7
      const uncompletedIdx = pillar.actions.findIndex((a) => !a.done);
      onUpdateActionText(pillar.id, uncompletedIdx !== -1 ? uncompletedIdx : 7, idea);
    }
  };

  const activePillar = typeof zoomedBlock === 'number' ? pillars[zoomedBlock] : null;
  const inspireIdeas = activePillar
    ? getInspireIdeas(
        activePillar.title,
        activePillar.actions.map((a) => a.text)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Wabi-Sabi Mastery Meter (out of 64 actions) */}
      <MasteryMeter
        completed={stats.completed}
        total={64}
        filledCount={stats.filled}
        label="2027 Harada 64 Mastery"
        unitSingular="action"
        unitPlural="actions"
      />

      {/* View Mode & Quick Pillar Jump Bar (especially helpful on mobile!) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mandala-scroll">
          <button
            type="button"
            onClick={() => setZoomedBlock(null)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
              zoomedBlock === null
                ? 'bg-[#1C1917] text-[#FAF6EE] border-[#1C1917]'
                : 'bg-[#FFFDF9] text-[#57534E] border-[#1C1917]/12 hover:border-[#D4A359] hover:text-[#1C1917]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            Full 9×9 Map
          </button>

          <button
            type="button"
            onClick={() => setZoomedBlock('center')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
              zoomedBlock === 'center'
                ? 'bg-[#C84B31] text-[#FAF6EE] border-[#C84B31]'
                : 'bg-[#FFFDF9] text-[#57534E] border-[#1C1917]/12 hover:border-[#C84B31]/60 hover:text-[#1C1917]'
            }`}
          >
            <span>2027 Goal</span>
          </button>

          {pillars.map((pillar) => {
            const doneCount = pillar.actions.filter((a) => a.done).length;
            const isSelected = zoomedBlock === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => {
                  setZoomedBlock(pillar.id);
                  setInspireOpenFor(null);
                  setPickerOpenFor(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 border ${
                  isSelected
                    ? 'text-white shadow-xs'
                    : 'bg-[#FFFDF9] text-[#1C1917] border-[#1C1917]/12 hover:border-[#D4A359]'
                }`}
                style={
                  isSelected
                    ? { backgroundColor: pillar.color, borderColor: pillar.color }
                    : undefined
                }
              >
                <span aria-hidden="true">{pillar.emoji}</span>
                <span className="max-w-[110px] truncate">{pillar.title || `Pillar ${pillar.id + 1}`}</span>
                <span
                  className={`tabular-nums text-[10px] ${
                    isSelected ? 'text-white/85' : 'text-[#78716C]'
                  }`}
                >
                  {doneCount}/8
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#78716C] shrink-0 lg:hidden">
          Tap any pillar above to edit comfortably, or scroll the full map horizontally.
        </p>
      </div>

      {/* CENTER BLOCK ZOOM EDITOR */}
      {zoomedBlock === 'center' && (
        <section className="rounded-2xl bg-[#FFFDF9] border border-[#C84B31]/30 p-5 sm:p-7 shadow-xs animate-soft-rise">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-jp text-[#C84B31] tracking-wider">Center Block · Main Goal</p>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] mt-0.5">
                Your 2027 North Star & 8 Pillars
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setZoomedBlock(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF6EE] border border-[#1C1917]/12 text-[#1C1917] hover:border-[#D4A359] transition-colors whitespace-nowrap"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              Back to Full Map
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cellIdx) => {
              if (cellIdx === 4) {
                return (
                  <div
                    key="main-goal-center"
                    className="rounded-xl p-4 bg-[#C84B31] text-[#FAF6EE] flex flex-col justify-between min-h-[132px] shadow-xs"
                  >
                    <span className="text-[11px] font-jp tracking-wider text-[#FAF6EE]/80">
                      2027 Main Goal
                    </span>
                    <textarea
                      value={mainGoal}
                      onChange={(e) => onUpdateMainGoal(e.target.value)}
                      placeholder="Write your single guiding goal for 2027..."
                      rows={3}
                      className="mt-2 w-full bg-transparent text-[#FAF6EE] placeholder:text-[#FAF6EE]/55 font-serif text-base leading-snug resize-none focus:outline-none focus:ring-1 focus:ring-[#E8C784] rounded p-1 -m-1"
                    />
                  </div>
                );
              }
              const pillarIdx = OUTER_BLOCK_INDICES.indexOf(cellIdx as (typeof OUTER_BLOCK_INDICES)[number]);
              const pillar = pillars[pillarIdx];
              const done = pillar.actions.filter((a) => a.done).length;
              return (
                <div
                  key={pillar.id}
                  className="rounded-xl border p-3.5 flex flex-col justify-between min-h-[132px] transition-colors"
                  style={{ backgroundColor: pillar.tint, borderColor: `${pillar.color}40` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg" aria-hidden="true">
                      {pillar.emoji}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium tabular-nums" style={{ color: pillar.color }}>
                        {done}/8
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoomedBlock(pillar.id)}
                        className="p-1 rounded hover:bg-black/5 text-[#57534E] hover:text-[#1C1917] transition-colors"
                        title={`Open ${pillar.title} block editor`}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => onUpdatePillar(pillar.id, { title: e.target.value })}
                    placeholder={`Pillar ${pillar.id + 1}`}
                    className="mt-2 w-full bg-transparent font-serif text-base font-semibold text-[#1C1917] placeholder:text-[#78716C]/70 focus:outline-none focus:ring-1 focus:ring-[#D4A359] rounded px-1 -mx-1"
                  />
                  <span className="text-[11px] text-[#57534E] mt-1">
                    Synced with outer block {pillar.id + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PILLAR ZOOMED BLOCK EDITOR */}
      {activePillar && (
        <section
          className="rounded-2xl bg-[#FFFDF9] border p-5 sm:p-7 shadow-xs animate-soft-rise"
          style={{ borderColor: `${activePillar.color}45` }}
        >
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#1C1917]/10">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-jp tracking-wider" style={{ color: activePillar.color }}>
                  Pillar {activePillar.id + 1} of 8
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activePillar.actions.filter((a) => a.done).length} of 8 actions completed
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setPickerOpenFor(pickerOpenFor === activePillar.id ? null : activePillar.id)
                  }
                  className="w-11 h-11 rounded-xl border flex items-center justify-center text-2xl transition-transform hover:scale-105 shrink-0"
                  style={{
                    backgroundColor: activePillar.tint,
                    borderColor: `${activePillar.color}55`,
                  }}
                  title="Customize emoji and color"
                  aria-label="Customize pillar emoji and color"
                >
                  {activePillar.emoji}
                </button>
                <input
                  type="text"
                  value={activePillar.title}
                  onChange={(e) => onUpdatePillar(activePillar.id, { title: e.target.value })}
                  placeholder="Name this pillar..."
                  className="flex-1 min-w-0 font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] bg-transparent border-b border-transparent focus:border-[#D4A359] focus:outline-none py-1"
                />
              </div>

              {/* Emoji & Color Customizer Panel */}
              {pickerOpenFor === activePillar.id && (
                <div className="mt-3 p-4 rounded-xl bg-[#FAF6EE] border border-[#1C1917]/12 space-y-3 animate-soft-rise">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1917]">
                      Pillar Color & Icon
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickerOpenFor(null)}
                      className="text-[#57534E] hover:text-[#1C1917]"
                      aria-label="Close customizer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {PILLAR_COLORS.map((col) => {
                      const active = activePillar.color === col.color;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() =>
                            onUpdatePillar(activePillar.id, {
                              color: col.color,
                              tint: col.tint,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                            active
                              ? 'border-[#1C1917] bg-white shadow-xs'
                              : 'border-[#1C1917]/12 bg-white/70 hover:bg-white'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: col.color }}
                          />
                          {col.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-8 sm:grid-cols-16 gap-1 pt-1">
                    {PILLAR_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => onUpdatePillar(activePillar.id, { emoji })}
                        className={`h-8 w-8 rounded-lg flex items-center justify-center text-base transition-colors ${
                          activePillar.emoji === emoji
                            ? 'bg-[#D4A359]/30 ring-1 ring-[#D4A359]'
                            : 'hover:bg-white'
                        }`}
                        aria-label={`Choose ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setPickerOpenFor(pickerOpenFor === activePillar.id ? null : activePillar.id)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF6EE] border border-[#1C1917]/12 text-[#1C1917] hover:border-[#D4A359] transition-colors whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5" style={{ color: activePillar.color }} />
                Style
              </button>

              <button
                type="button"
                onClick={() =>
                  setInspireOpenFor(inspireOpenFor === activePillar.id ? null : activePillar.id)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF1DF] border border-[#D4A359]/60 text-[#8C6523] hover:bg-[#FAF1DF]/80 transition-colors whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Inspire me
              </button>

              <button
                type="button"
                onClick={() => setZoomedBlock(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1C1917] text-[#FAF6EE] hover:bg-[#2E2926] transition-colors whitespace-nowrap"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                Full Map
              </button>
            </div>
          </div>

          {/* Built-in Inspire Me Drawer */}
          {inspireOpenFor === activePillar.id && (
            <div className="mt-4 p-4 rounded-xl bg-[#FAF1DF]/55 border border-[#D4A359]/45 animate-soft-rise">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-semibold text-[#1C1917]">
                  Ideas for {activePillar.title || 'this pillar'} — tap any idea to add it into an open box
                </p>
                <button
                  type="button"
                  onClick={() => setInspireOpenFor(null)}
                  className="text-[#57534E] hover:text-[#1C1917]"
                  aria-label="Close ideas"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {inspireIdeas.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => applyInspireIdea(activePillar, idea)}
                    className="group text-left flex items-start gap-2 p-2.5 rounded-lg bg-[#FFFDF9] border border-[#D4A359]/30 hover:border-[#D4A359] hover:shadow-xs transition-all text-xs text-[#1C1917]"
                  >
                    <Plus className="w-3.5 h-3.5 mt-0.5 text-[#A87B32] shrink-0" />
                    <span className="leading-snug">{idea}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 8 Action Cards Grid */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activePillar.actions.map((action, idx) => {
              const isShimmer = shimmerKey === `${activePillar.id}-${idx}`;
              return (
                <div
                  key={action.id}
                  className={`rounded-xl border p-3.5 flex flex-col gap-2.5 min-h-[120px] transition-all ${
                    isShimmer ? 'kintsugi-shimmer-active' : ''
                  } ${
                    action.done
                      ? 'bg-[#FAF1DF]/55 border-[#D4A359]'
                      : 'bg-white border-[#1C1917]/12 hover:border-[#D4A359]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium tabular-nums text-[#78716C]">
                      Action {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleCheck(e, activePillar.id, idx, action.done)}
                      className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all spring-press ${
                        action.done
                          ? 'bg-[#D4A359] border-[#B8832E] text-white animate-check-pop'
                          : 'bg-[#FAF6EE] border-[#1C1917]/20 text-transparent hover:border-[#D4A359]'
                      }`}
                      aria-label={action.done ? `Mark action ${idx + 1} incomplete` : `Mark action ${idx + 1} complete`}
                      aria-pressed={action.done}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    </button>
                  </div>

                  <textarea
                    value={action.text}
                    onChange={(e) => onUpdateActionText(activePillar.id, idx, e.target.value)}
                    placeholder="Add one small concrete step..."
                    rows={3}
                    className={`w-full flex-1 bg-transparent text-sm leading-snug resize-none focus:outline-none ${
                      action.done
                        ? 'text-[#57534E] line-through decoration-[#D4A359]/80'
                        : 'text-[#1C1917]'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Pillar Miss Dare Field */}
          <div className="mt-6 pt-5 border-t border-[#1C1917]/10">
            <DareField
              value={activePillar.missDare}
              onChange={(val) => onUpdatePillar(activePillar.id, { missDare: val })}
              accentColor={activePillar.color}
            />
          </div>

          {/* Previous / Next Pillar Navigation */}
          <div className="mt-6 pt-4 border-t border-[#1C1917]/8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setZoomedBlock((activePillar.id + 7) % 8);
                setInspireOpenFor(null);
                setPickerOpenFor(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors py-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              {pillars[(activePillar.id + 7) % 8].emoji}{' '}
              {pillars[(activePillar.id + 7) % 8].title || `Pillar ${((activePillar.id + 7) % 8) + 1}`}
            </button>

            <button
              type="button"
              onClick={() => {
                setZoomedBlock((activePillar.id + 1) % 8);
                setInspireOpenFor(null);
                setPickerOpenFor(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors py-1.5"
            >
              {pillars[(activePillar.id + 1) % 8].emoji}{' '}
              {pillars[(activePillar.id + 1) % 8].title || `Pillar ${((activePillar.id + 1) % 8) + 1}`}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* FULL 9×9 HARADA OPEN WINDOW 64 GRID */}
      {zoomedBlock === null && (
        <section aria-label="Full 9 by 9 Harada Mandala grid" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>
              Edit any box directly on the map, or tap a block&apos;s expand icon to zoom in.
            </span>
            <span className="tabular-nums">
              {stats.completed} done · {stats.filled} filled of 64 actions
            </span>
          </div>

          <div className="mandala-scroll overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="min-w-[880px] lg:min-w-0 w-full rounded-2xl bg-[#F2EADE] border border-[#D4A359]/45 p-2 sm:p-2.5 shadow-xs">
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((blockIdx) => {
                  const isCenterBlock = blockIdx === 4;

                  if (isCenterBlock) {
                    return (
                      <div
                        key="center-block"
                        className="rounded-xl bg-[#FAF6EE] border border-[#C84B31]/35 p-1.5 grid grid-cols-3 gap-1"
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cellIdx) => {
                          if (cellIdx === 4) {
                            return (
                              <div
                                key="main-goal"
                                className="relative rounded-lg bg-[#C84B31] text-[#FAF6EE] p-1.5 flex flex-col justify-between aspect-square min-h-[76px]"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[9px] font-jp tracking-wider text-[#FAF6EE]/80">
                                    2027
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setZoomedBlock('center')}
                                    className="text-[#FAF6EE]/75 hover:text-white transition-colors"
                                    title="Zoom into center block"
                                    aria-label="Zoom into 2027 main goal block"
                                  >
                                    <Maximize2 className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                                <textarea
                                  value={mainGoal}
                                  onChange={(e) => onUpdateMainGoal(e.target.value)}
                                  placeholder="2027 Main Goal"
                                  className="w-full flex-1 mt-0.5 bg-transparent text-[10px] sm:text-[11px] font-serif font-semibold leading-tight text-[#FAF6EE] placeholder:text-[#FAF6EE]/60 resize-none focus:outline-none text-center"
                                />
                              </div>
                            );
                          }

                          const pillarIdx = OUTER_BLOCK_INDICES.indexOf(
                            cellIdx as (typeof OUTER_BLOCK_INDICES)[number]
                          );
                          const pillar = pillars[pillarIdx];
                          return (
                            <div
                              key={`center-pillar-${pillar.id}`}
                              className="rounded-lg border p-1 flex flex-col justify-between aspect-square min-h-[76px] transition-colors"
                              style={{
                                backgroundColor: pillar.tint,
                                borderColor: `${pillar.color}40`,
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs leading-none" aria-hidden="true">
                                  {pillar.emoji}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setZoomedBlock(pillar.id)}
                                  className="opacity-55 hover:opacity-100 transition-opacity"
                                  style={{ color: pillar.color }}
                                  title={`Zoom into ${pillar.title}`}
                                  aria-label={`Zoom into ${pillar.title}`}
                                >
                                  <Maximize2 className="w-2.5 h-2.5" />
                                </button>
                              </div>
                              <textarea
                                value={pillar.title}
                                onChange={(e) => onUpdatePillar(pillar.id, { title: e.target.value })}
                                placeholder={`Pillar ${pillar.id + 1}`}
                                className="w-full flex-1 bg-transparent text-[10px] font-semibold leading-tight text-[#1C1917] resize-none focus:outline-none text-center flex items-center"
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  // Outer Pillar Block
                  const pillarIdx = OUTER_BLOCK_INDICES.indexOf(
                    blockIdx as (typeof OUTER_BLOCK_INDICES)[number]
                  );
                  const pillar = pillars[pillarIdx];

                  return (
                    <div
                      key={`outer-block-${pillar.id}`}
                      className="rounded-xl bg-[#FFFDF9] border p-1.5 grid grid-cols-3 gap-1"
                      style={{ borderColor: `${pillar.color}40` }}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cellIdx) => {
                        if (cellIdx === 4) {
                          const doneCount = pillar.actions.filter((a) => a.done).length;
                          return (
                            <div
                              key={`outer-hub-${pillar.id}`}
                              className="rounded-lg p-1 flex flex-col justify-between aspect-square min-h-[76px] border"
                              style={{
                                backgroundColor: pillar.tint,
                                borderColor: `${pillar.color}65`,
                              }}
                            >
                              <div className="flex items-center justify-between gap-0.5">
                                <span className="text-xs leading-none" aria-hidden="true">
                                  {pillar.emoji}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setZoomedBlock(pillar.id)}
                                  className="opacity-70 hover:opacity-100 transition-opacity"
                                  style={{ color: pillar.color }}
                                  title={`Open ${pillar.title} editor`}
                                  aria-label={`Open ${pillar.title} editor`}
                                >
                                  <Maximize2 className="w-2.5 h-2.5" />
                                </button>
                              </div>
                              <textarea
                                value={pillar.title}
                                onChange={(e) => onUpdatePillar(pillar.id, { title: e.target.value })}
                                placeholder={`Pillar ${pillar.id + 1}`}
                                className="w-full flex-1 bg-transparent text-[10px] font-semibold leading-tight text-[#1C1917] resize-none focus:outline-none text-center"
                              />
                              <div
                                className="text-[9px] font-medium tabular-nums text-center leading-none"
                                style={{ color: pillar.color }}
                              >
                                {doneCount}/8
                              </div>
                            </div>
                          );
                        }

                        const actionIdx = ACTION_CELL_POSITIONS.indexOf(
                          cellIdx as (typeof ACTION_CELL_POSITIONS)[number]
                        );
                        const action = pillar.actions[actionIdx];
                        const isShimmer = shimmerKey === `${pillar.id}-${actionIdx}`;

                        return (
                          <div
                            key={action.id}
                            className={`relative rounded-lg border p-1 flex flex-col aspect-square min-h-[76px] transition-colors ${
                              isShimmer ? 'kintsugi-shimmer-active' : ''
                            } ${
                              action.done
                                ? 'bg-[#FAF1DF]/75 border-[#D4A359]'
                                : 'bg-white border-[#1C1917]/10 hover:border-[#D4A359]/60'
                            }`}
                          >
                            <textarea
                              value={action.text}
                              onChange={(e) =>
                                onUpdateActionText(pillar.id, actionIdx, e.target.value)
                              }
                              placeholder="·"
                              className={`w-full flex-1 bg-transparent text-[9.5px] leading-[1.22] resize-none focus:outline-none pr-3 ${
                                action.done
                                  ? 'text-[#57534E] line-through decoration-[#D4A359]'
                                  : 'text-[#1C1917]'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCheck(e, pillar.id, actionIdx, action.done)
                              }
                              className={`absolute top-1 right-1 w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all ${
                                action.done
                                  ? 'bg-[#D4A359] border-[#B8832E] text-white animate-check-pop'
                                  : 'bg-[#FAF6EE] border-[#1C1917]/20 text-transparent hover:border-[#D4A359]'
                              }`}
                              aria-label={
                                action.done
                                  ? `Mark ${action.text || 'action'} incomplete`
                                  : `Mark ${action.text || 'action'} complete`
                              }
                              aria-pressed={action.done}
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* All 8 Pillar Miss Dares Overview */}
          <div className="pt-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  Friendly Miss Dares for Your 8 Pillars
                </h3>
                <p className="text-xs text-[#57534E]">
                  Lighthearted accountability keeps goals joyful — spin a dare or write your own.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDaresOverview((v) => !v)}
                className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] underline underline-offset-2 whitespace-nowrap shrink-0"
              >
                {showDaresOverview ? 'Hide dares' : 'Show dares'}
              </button>
            </div>

            {showDaresOverview && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pillars.map((pillar) => (
                  <div
                    key={`dare-${pillar.id}`}
                    className="rounded-xl bg-[#FFFDF9] border border-[#1C1917]/10 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base" aria-hidden="true">
                          {pillar.emoji}
                        </span>
                        <span className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                          {pillar.title || `Pillar ${pillar.id + 1}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setZoomedBlock(pillar.id)}
                        className="text-xs font-medium whitespace-nowrap shrink-0 hover:underline"
                        style={{ color: pillar.color }}
                      >
                        Edit block
                      </button>
                    </div>
                    <DareField
                      compact
                      value={pillar.missDare}
                      onChange={(val) => onUpdatePillar(pillar.id, { missDare: val })}
                      accentColor={pillar.color}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
