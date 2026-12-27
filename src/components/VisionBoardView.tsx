import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  GripVertical,
  ImagePlus,
  LayoutGrid,
  Columns3,
  Frame,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  StickerId,
  VisionCard,
  VisionLayoutId,
  VisionThemeId,
} from '../types/wabi';
import {
  PAPER_TONES,
  STICKER_OPTIONS,
  VISION_CATEGORIES,
  VISION_THEMES,
} from '../data/presets';
import { StickerSvg } from './Stickers';
import { DareField } from './DareField';
import { MasteryMeter } from './MasteryMeter';
import { ConfirmModal } from './ConfirmModal';
import { compressImageFile, triggerKintsugiConfetti } from '../utils/celebrate';

interface VisionBoardViewProps {
  cards: VisionCard[];
  theme: VisionThemeId;
  layout: VisionLayoutId;
  onChangeTheme: (theme: VisionThemeId) => void;
  onChangeLayout: (layout: VisionLayoutId) => void;
  onAddCards: (newCards: VisionCard[]) => void;
  onUpdateCard: (cardId: string, patch: Partial<VisionCard>) => void;
  onDeleteCard: (cardId: string) => void;
  onReorderCards: (fromIndex: number, toIndex: number) => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
  onGoldenZoneHit?: (pct: 70 | 80) => void;
}

const STICKER_POSITIONS = [
  '-top-3 -right-2 rotate-6',
  '-top-3 -left-2 -rotate-12',
  'bottom-14 -right-2 rotate-12',
  '-bottom-2 -left-2 -rotate-6',
];

const DEFAULT_TILTS = [-2.1, 1.7, -1.2, 2.3, -1.8, 1.4, -0.9, 1.9];

export const VisionBoardView: React.FC<VisionBoardViewProps> = ({
  cards,
  theme,
  layout,
  onChangeTheme,
  onChangeLayout,
  onAddCards,
  onUpdateCard,
  onDeleteCard,
  onReorderCards,
  onNotify,
  onGoldenZoneHit,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isUploading, setIsUploading] = useState(false);
  const [editingCard, setEditingCard] = useState<VisionCard | null>(null);
  const [isNewTextCard, setIsNewTextCard] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [shimmerCardId, setShimmerCardId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const t = VISION_THEMES[theme];

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const c of cards) {
      if (c.category.trim()) set.add(c.category.trim());
    }
    return ['All', ...Array.from(set)];
  }, [cards]);

  const visibleCards = useMemo(() => {
    if (activeCategory === 'All') return cards;
    return cards.filter((c) => c.category.trim() === activeCategory);
  }, [cards, activeCategory]);

  const stats = useMemo(() => {
    const total = cards.length;
    const completed = cards.filter((c) => c.completed).length;
    return { completed, total };
  }, [cards]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploading(true);
    const created: VisionCard[] = [];
    let skipped = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        skipped += 1;
        continue;
      }
      try {
        const dataUrl = await compressImageFile(file, 900, 0.72);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        created.push({
          id: `vc-up-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: dataUrl,
          caption: cleanName.slice(0, 80) || 'A quiet moment for 2027',
          goal: '',
          category: 'Joy',
          completed: false,
          stickers: ['sakura'],
          missDare: '',
          tilt: DEFAULT_TILTS[(cards.length + i) % DEFAULT_TILTS.length],
        });
      } catch {
        skipped += 1;
      }
    }

    setIsUploading(false);
    e.target.value = '';

    if (created.length > 0) {
      onAddCards(created);
      onNotify(
        `Added ${created.length} ${created.length === 1 ? 'photo' : 'photos'} to your vision board.`
      );
    }
    if (skipped > 0) {
      onNotify(`Skipped ${skipped} unsupported or unreadable file(s).`, 'error');
    }
  };

  const openNewTextCard = () => {
    setIsNewTextCard(true);
    setEditingCard({
      id: `vc-txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      caption: '',
      goal: '',
      category: 'Mindfulness',
      completed: false,
      stickers: ['kintsugi-seal'],
      missDare: '',
      paperTone: PAPER_TONES[cards.length % PAPER_TONES.length],
      tilt: DEFAULT_TILTS[cards.length % DEFAULT_TILTS.length],
    });
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;
    if (!editingCard.caption.trim() && !editingCard.goal.trim() && !editingCard.imageUrl) {
      onNotify('Add a caption or goal before saving your card.', 'error');
      return;
    }
    if (isNewTextCard) {
      onAddCards([editingCard]);
      onNotify('Added new card to your vision board.');
    } else {
      onUpdateCard(editingCard.id, editingCard);
    }
    setEditingCard(null);
    setIsNewTextCard(false);
  };

  const toggleStickerInModal = (sticker: StickerId) => {
    if (!editingCard) return;
    const exists = editingCard.stickers.includes(sticker);
    const next = exists
      ? editingCard.stickers.filter((s) => s !== sticker)
      : [...editingCard.stickers.slice(-3), sticker];
    setEditingCard({ ...editingCard, stickers: next });
  };

  const handleReplaceCardImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCard) return;
    try {
      const dataUrl = await compressImageFile(file, 900, 0.72);
      setEditingCard({ ...editingCard, imageUrl: dataUrl });
    } catch {
      onNotify('Could not process that image.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleToggleDone = (
    e: React.MouseEvent<HTMLButtonElement>,
    card: VisionCard
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
    const nextDone = !card.completed;
    onUpdateCard(card.id, { completed: nextDone });

    if (nextDone) {
      setShimmerCardId(card.id);
      window.setTimeout(() => {
        setShimmerCardId((prev) => (prev === card.id ? null : prev));
      }, 820);

      const prevPct = cards.length > 0 ? (stats.completed / cards.length) * 100 : 0;
      const nextPct = cards.length > 0 ? ((stats.completed + 1) / cards.length) * 100 : 0;
      if (prevPct < 70 && nextPct >= 70) {
        triggerKintsugiConfetti(origin, 'celebrate');
        onGoldenZoneHit?.(70);
      } else if (prevPct < 80 && nextPct >= 80) {
        triggerKintsugiConfetti(origin, 'celebrate');
        onGoldenZoneHit?.(80);
      } else {
        triggerKintsugiConfetti(origin, 'subtle');
      }
    }
  };

  const moveCardById = (cardId: string, direction: -1 | 1) => {
    const fromIdx = cards.findIndex((c) => c.id === cardId);
    const toIdx = fromIdx + direction;
    if (fromIdx === -1 || toIdx < 0 || toIdx >= cards.length) return;
    onReorderCards(fromIdx, toIdx);
  };

  const handleDropOnCard = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = cards.findIndex((c) => c.id === draggedId);
    const toIdx = cards.findIndex((c) => c.id === targetId);
    if (fromIdx !== -1 && toIdx !== -1) {
      onReorderCards(fromIdx, toIdx);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const layoutContainerClass =
    layout === 'masonry'
      ? 'columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5'
      : layout === 'polaroid'
        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-2'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5';

  return (
    <div
      className="rounded-3xl p-4 sm:p-6 lg:p-8 border transition-colors duration-300 space-y-6"
      style={{
        backgroundColor: t.bg,
        borderColor: t.border,
        color: t.ink,
      }}
    >
      {/* Vision Board Mastery Meter */}
      <MasteryMeter
        completed={stats.completed}
        total={stats.total}
        filledCount={stats.total}
        isVision
        darkSurface={t.isDark}
        label="2027 Vision Board Goals"
        unitSingular="vision card"
        unitPlural="vision cards"
      />

      {/* Toolbar: Upload / Add Text + Theme Switcher + Layout Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: t.border }}>
        {/* Primary Add Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadFiles}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#FAF6EE] transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            style={{ backgroundColor: t.accent }}
          >
            <ImagePlus className="w-4 h-4" />
            {isUploading ? 'Compressing...' : 'Upload Photos'}
          </button>

          <button
            type="button"
            onClick={openNewTextCard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap"
            style={{
              backgroundColor: t.cardBg,
              borderColor: t.border,
              color: t.ink,
            }}
          >
            <Plus className="w-4 h-4" />
            Add Text Card
          </button>
        </div>

        {/* Theme & Layout Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Theme Picker */}
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Vision board theme">
            <span className="text-xs mr-1" style={{ color: t.muted }}>
              Theme
            </span>
            {(Object.keys(VISION_THEMES) as VisionThemeId[]).map((id) => {
              const cfg = VISION_THEMES[id];
              const active = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTheme(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all whitespace-nowrap ${
                    active ? 'shadow-xs ring-1' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: active ? t.cardBg : 'transparent',
                    borderColor: active ? t.accent : t.border,
                    color: t.ink,
                    boxShadow: active ? `0 0 0 1px ${t.accent}` : undefined,
                  }}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: cfg.swatch }}
                  />
                  {cfg.name}
                </button>
              );
            })}
          </div>

          {/* Layout Picker */}
          <div
            className="inline-flex items-center p-1 rounded-xl border self-start"
            style={{ backgroundColor: t.surface, borderColor: t.border }}
            role="group"
            aria-label="Vision board layout"
          >
            {(
              [
                { id: 'polaroid', label: 'Polaroid', icon: Frame },
                { id: 'masonry', label: 'Masonry', icon: Columns3 },
                { id: 'minimal', label: 'Grid', icon: LayoutGrid },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = layout === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeLayout(id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? t.cardBg : 'transparent',
                    color: active ? t.ink : t.muted,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      {categories.length > 2 && (
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Filter vision cards by category">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className="px-3 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? t.accent : 'transparent',
                  borderColor: active ? t.accent : t.border,
                  color: active ? '#FAF6EE' : t.muted,
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {cards.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed py-16 px-6 text-center space-y-4"
          style={{ borderColor: t.border, backgroundColor: t.surface }}
        >
          <div className="flex justify-center gap-2">
            <StickerSvg id="sakura" className="w-9 h-9" />
            <StickerSvg id="kintsugi-seal" className="w-9 h-9" />
            <StickerSvg id="sunrise" className="w-9 h-9" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold" style={{ color: t.ink }}>
              Your 2027 wall is ready for memories & dreams
            </h3>
            <p className="mt-1.5 text-sm max-w-md mx-auto" style={{ color: t.muted }}>
              Upload photos from your device (automatically resized and saved privately in your
              browser) or create quiet text-only quote cards with stickers and dares.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#FAF6EE]"
              style={{ backgroundColor: t.accent }}
            >
              <ImagePlus className="w-4 h-4" />
              Upload Photos
            </button>
            <button
              type="button"
              onClick={openNewTextCard}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border"
              style={{ backgroundColor: t.cardBg, borderColor: t.border, color: t.ink }}
            >
              <Plus className="w-4 h-4" />
              Add Text Card
            </button>
          </div>
        </div>
      ) : (
        /* Vision Cards Grid / Polaroid / Masonry */
        <div className={layoutContainerClass}>
          {visibleCards.map((card, visibleIdx) => {
            const globalIndex = cards.findIndex((c) => c.id === card.id);
            const isPolaroid = layout === 'polaroid';
            const isMinimal = layout === 'minimal';
            const isMasonry = layout === 'masonry';
            const isShimmer = shimmerCardId === card.id;
            const isDragOver = dragOverId === card.id && draggedId !== card.id;
            const showFallback = !card.imageUrl || failedImages[card.id];

            const tiltStyle =
              isPolaroid && typeof card.tilt === 'number'
                ? `rotate(${card.tilt}deg)`
                : undefined;

            return (
              <article
                key={card.id}
                draggable={activeCategory === 'All'}
                onDragStart={() => setDraggedId(card.id)}
                onDragOver={(e) => {
                  if (activeCategory !== 'All') return;
                  e.preventDefault();
                  setDragOverId(card.id);
                }}
                onDragLeave={() => setDragOverId(null)}
                onDrop={() => handleDropOnCard(card.id)}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`group relative flex flex-col transition-all duration-200 ${
                  isMasonry ? 'break-inside-avoid mb-5' : ''
                } ${isShimmer ? 'kintsugi-shimmer-active' : ''} ${
                  isPolaroid ? 'p-3.5 pb-5 shadow-md hover:shadow-lg hover:z-10' : 'shadow-xs hover:shadow-md'
                } ${isMinimal ? 'rounded-xl overflow-hidden' : 'rounded-xl'} ${
                  isDragOver ? 'ring-2 ring-[#D4A359] scale-[1.02]' : ''
                } border`}
                style={{
                  backgroundColor: isPolaroid && !t.isDark ? '#FFFEFA' : t.cardBg,
                  borderColor: card.completed ? '#D4A359' : t.border,
                  transform: tiltStyle,
                }}
              >
                {/* Delicate translucent washi masking tape strip on Polaroid layout */}
                {isPolaroid && (
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 rounded-[2px] pointer-events-none z-20"
                    style={{
                      backgroundColor: t.isDark
                        ? 'rgba(212, 163, 89, 0.32)'
                        : 'rgba(232, 199, 132, 0.52)',
                      transform: `translateX(-50%) rotate(${visibleIdx % 2 === 0 ? -3 : 3}deg)`,
                      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                    }}
                  />
                )}

                {/* Decorative Stickers */}
                {card.stickers.slice(0, 4).map((sticker, sIdx) => (
                  <div
                    key={`${card.id}-${sticker}-${sIdx}`}
                    className={`absolute z-20 pointer-events-none drop-shadow-sm ${
                      STICKER_POSITIONS[sIdx % STICKER_POSITIONS.length]
                    }`}
                  >
                    <StickerSvg id={sticker} className="w-8 h-8 sm:w-9 sm:h-9" />
                  </div>
                ))}

                {/* Card Visual (Photo or Stationery Text Card) */}
                {!showFallback ? (
                  <div
                    className={`relative w-full overflow-hidden ${
                      isMinimal ? 'aspect-[4/3]' : 'rounded-md aspect-[4/3]'
                    } bg-[#EAE2D3]`}
                  >
                    <img
                      src={card.imageUrl}
                      alt={card.caption || card.goal || 'Vision board card'}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        card.completed ? 'brightness-95' : ''
                      }`}
                    />
                  </div>
                ) : (
                  <div
                    className={`w-full p-6 flex items-center justify-center text-center min-h-[168px] ${
                      isMinimal ? '' : 'rounded-md'
                    }`}
                    style={{
                      backgroundColor: t.isDark
                        ? '#2A2533'
                        : card.paperTone || '#FBF1E3',
                      border: `1px solid ${t.border}`,
                    }}
                  >
                    <p
                      className="font-serif text-lg sm:text-xl leading-snug italic text-balance"
                      style={{ color: t.isDark ? '#F6F1E7' : '#1C1917' }}
                    >
                      “{card.caption || card.goal || '2027'}”
                    </p>
                  </div>
                )}

                {/* Card Body */}
                <div className={`${isMinimal ? 'p-4' : 'pt-3.5 px-0.5'} flex-1 flex flex-col gap-2`}>
                  {/* Quiet metadata row (Zero-Pill discipline) */}
                  <div className="flex items-center justify-between gap-2 text-xs" style={{ color: t.muted }}>
                    <span className="truncate">
                      {card.category || 'Vision'}
                      {card.completed && (
                        <>
                          <span className="mx-1.5 opacity-45">·</span>
                          <span className="font-medium text-[#B8832E]">Done</span>
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleToggleDone(e, card)}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all spring-press ${
                        card.completed
                          ? 'bg-[#D4A359] border-[#B8832E] text-white animate-check-pop'
                          : 'text-transparent hover:border-[#D4A359]'
                      }`}
                      style={
                        !card.completed
                          ? { borderColor: t.border, backgroundColor: t.surface }
                          : undefined
                      }
                      aria-label={card.completed ? 'Mark goal incomplete' : 'Mark goal complete'}
                      aria-pressed={card.completed}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    </button>
                  </div>

                  {/* Goal Headline (if present) */}
                  {card.goal && (
                    <h3
                      className={`font-serif text-base font-semibold leading-snug ${
                        card.completed ? 'line-through decoration-[#D4A359]' : ''
                      }`}
                      style={{ color: t.ink }}
                    >
                      {card.goal}
                    </h3>
                  )}

                  {/* Caption (skip duplicate if text-only already displays caption large) */}
                  {!showFallback && card.caption && (
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isPolaroid ? 'font-serif italic' : ''
                      }`}
                      style={{ color: t.muted }}
                    >
                      {card.caption}
                    </p>
                  )}

                  {/* Miss Dare Hint */}
                  {card.missDare && (
                    <p
                      className="text-[11px] leading-snug pt-1.5 mt-auto border-t"
                      style={{ color: t.muted, borderColor: t.border }}
                    >
                      <span className="font-medium" style={{ color: t.accent }}>
                        Dare:
                      </span>{' '}
                      {card.missDare}
                    </p>
                  )}

                  {/* Card Actions & Accessible Reorder Bar */}
                  <div
                    className={`flex items-center justify-between gap-1 pt-2 border-t ${
                      card.missDare ? '' : 'mt-auto'
                    }`}
                    style={{ borderColor: t.border }}
                  >
                    <div className="flex items-center gap-0.5">
                      {activeCategory === 'All' && (
                        <>
                          <span
                            className="hidden sm:inline-flex items-center pr-1 cursor-grab active:cursor-grabbing opacity-45"
                            title="Drag card to reorder"
                            aria-hidden="true"
                          >
                            <GripVertical className="w-3.5 h-3.5" />
                          </span>
                          <button
                            type="button"
                            onClick={() => moveCardById(card.id, -1)}
                            disabled={globalIndex <= 0}
                            className="p-1.5 rounded-md transition-opacity disabled:opacity-25 hover:bg-black/5"
                            aria-label="Move card earlier"
                            title="Move earlier"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveCardById(card.id, 1)}
                            disabled={globalIndex >= cards.length - 1}
                            className="p-1.5 rounded-md transition-opacity disabled:opacity-25 hover:bg-black/5"
                            aria-label="Move card later"
                            title="Move later"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewTextCard(false);
                          setEditingCard({ ...card, stickers: [...card.stickers] });
                        }}
                        className="p-1.5 rounded-md transition-colors hover:bg-black/5"
                        style={{ color: t.muted }}
                        aria-label="Edit vision card"
                        title="Edit card"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(card.id)}
                        className="p-1.5 rounded-md transition-colors hover:bg-[#C84B31]/10 hover:text-[#C84B31]"
                        style={{ color: t.muted }}
                        aria-label="Delete vision card"
                        title="Delete card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Card Edit / Create Modal */}
      {editingCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 backdrop-blur-[2px] p-4 overflow-y-auto animate-gentle-fade"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vision-card-modal-title"
          onClick={() => {
            setEditingCard(null);
            setIsNewTextCard(false);
          }}
        >
          <form
            onSubmit={handleSaveCard}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] border border-[#1C1917]/15 shadow-2xl p-5 sm:p-6 text-[#1C1917] space-y-4 my-auto animate-soft-rise max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1C1917]/10">
              <h3
                id="vision-card-modal-title"
                className="font-serif text-xl font-semibold text-[#1C1917]"
              >
                {isNewTextCard ? 'Add Vision Card' : 'Edit Vision Card'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingCard(null);
                  setIsNewTextCard(false);
                }}
                className="p-1 rounded-md text-[#57534E] hover:text-[#1C1917]"
                aria-label="Close editor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Optional photo or paper tone selector */}
            {editingCard.imageUrl ? (
              <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-[#EFE8DA]">
                <img
                  src={editingCard.imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 right-2 flex gap-1.5">
                  <label className="px-2.5 py-1 rounded-md bg-[#1C1917]/80 text-[#FAF6EE] text-xs font-medium cursor-pointer hover:bg-[#1C1917]">
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReplaceCardImage}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditingCard({ ...editingCard, imageUrl: undefined })}
                    className="px-2.5 py-1 rounded-md bg-[#C84B31]/90 text-[#FAF6EE] text-xs font-medium hover:bg-[#C84B31]"
                  >
                    Remove Photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Paper tint (text-only card)
                  </span>
                  <label className="text-xs font-medium text-[#C84B31] cursor-pointer hover:underline">
                    + Add photo instead
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReplaceCardImage}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  {PAPER_TONES.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setEditingCard({ ...editingCard, paperTone: tone })}
                      className={`w-8 h-8 rounded-full border transition-transform ${
                        editingCard.paperTone === tone
                          ? 'border-[#C84B31] ring-2 ring-[#C84B31]/30 scale-110'
                          : 'border-[#1C1917]/15'
                      }`}
                      style={{ backgroundColor: tone }}
                      aria-label={`Select paper tone ${tone}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#57534E]">Goal (optional)</label>
              <input
                type="text"
                value={editingCard.goal}
                onChange={(e) => setEditingCard({ ...editingCard, goal: e.target.value })}
                placeholder="e.g., Run my first calm morning 10K"
                className="w-full rounded-lg border border-[#1C1917]/15 bg-white px-3 py-2 text-sm focus:border-[#D4A359]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#57534E]">Caption or quote</label>
              <textarea
                rows={2}
                value={editingCard.caption}
                onChange={(e) => setEditingCard({ ...editingCard, caption: e.target.value })}
                placeholder="Write a warm reminder of how this moment feels..."
                className="w-full rounded-lg border border-[#1C1917]/15 bg-white px-3 py-2 text-sm resize-none focus:border-[#D4A359]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#57534E]">Category</label>
                <select
                  value={
                    VISION_CATEGORIES.includes(editingCard.category)
                      ? editingCard.category
                      : 'Joy'
                  }
                  onChange={(e) => setEditingCard({ ...editingCard, category: e.target.value })}
                  className="w-full rounded-lg border border-[#1C1917]/15 bg-white px-3 py-2 text-sm focus:border-[#D4A359]"
                >
                  {VISION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 flex flex-col justify-end">
                <label className="inline-flex items-center gap-2 text-sm text-[#1C1917] py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingCard.completed}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, completed: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#D4A359] rounded"
                  />
                  Mark as completed
                </label>
              </div>
            </div>

            {/* Decorative Stickers Picker */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">
                Decorative stickers (pick up to 4)
              </span>
              <div className="flex flex-wrap gap-2">
                {STICKER_OPTIONS.map((opt) => {
                  const selected = editingCard.stickers.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleStickerInModal(opt.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        selected
                          ? 'bg-[#FAF1DF] border-[#D4A359] text-[#1C1917]'
                          : 'bg-white border-[#1C1917]/12 text-[#57534E] hover:border-[#D4A359]/60'
                      }`}
                    >
                      <StickerSvg id={opt.id} className="w-5 h-5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Miss Dare Field */}
            <DareField
              value={editingCard.missDare}
              onChange={(val) => setEditingCard({ ...editingCard, missDare: val })}
            />

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#1C1917]/10">
              <button
                type="button"
                onClick={() => {
                  setEditingCard(null);
                  setIsNewTextCard(false);
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#57534E] hover:bg-[#F3ECE0] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#1C1917] text-[#FAF6EE] hover:bg-[#2E2926] transition-colors"
              >
                {isNewTextCard ? 'Add Card' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={deleteTargetId !== null}
        title="Remove this vision card?"
        description="This card will be removed from your 2027 vision board. You can always add a new photo or note anytime."
        confirmLabel="Remove Card"
        destructive
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) onDeleteCard(deleteTargetId);
          setDeleteTargetId(null);
        }}
      />
    </div>
  );
};
