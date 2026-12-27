/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Gift,
  Grid3X3,
  Image as ImageIcon,
  LayoutTemplate,
  Pencil,
  X,
} from 'lucide-react';
import type {
  AppMode,
  MandalaPillar,
  VisionCard,
  VisionLayoutId,
  VisionThemeId,
  WabiBoardState,
} from './types/wabi';
import {
  buildStateFromTemplate,
  createBlankState,
  hasUserContent,
  STARTER_TEMPLATES,
} from './data/templates';
import { formatBoardTitle, loadBoardState, saveBoardState } from './utils/storage';
import { prefersReducedMotion } from './utils/celebrate';
import { NewYearHome } from './components/NewYearHome';
import { MandalaView } from './components/MandalaView';
import { VisionBoardView } from './components/VisionBoardView';
import { ExportModal } from './components/ExportModal';
import { TemplatesModal } from './components/TemplatesModal';
import { ConfirmModal } from './components/ConfirmModal';
import { HankoSeal } from './components/Stickers';
import { FireworksCanvas, type FireworksCanvasHandle } from './components/FireworksCanvas';

interface ToastState {
  message: string;
  tone: 'info' | 'error';
}

type AppView = 'home' | 'dashboard';

export default function App() {
  const [board, setBoard] = useState<WabiBoardState>(() => loadBoardState());
  const [view, setView] = useState<AppView>('home');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [pendingTemplate, setPendingTemplate] = useState<'blank' | string | null>(null);
  const [celebrationVisible, setCelebrationVisible] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);
  const dashFireworksRef = useRef<FireworksCanvasHandle>(null);

  const notify = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const triggerGoldenZoneCelebration = useCallback(
    (pct: 70 | 80) => {
      notify(
        pct === 70
          ? 'Kintsugi Complete — you reached the 70% Golden Zone!'
          : 'You hit 80% — what a wonderful, steady 2027!'
      );
      if (prefersReducedMotion()) return;
      setCelebrationVisible(true);
      window.setTimeout(() => {
        dashFireworksRef.current?.launchVolley(4);
      }, 40);
      if (celebrationTimerRef.current) window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebrationVisible(false);
      }, 3600);
    },
    [notify]
  );

  // Debounced autosave to localStorage
  useEffect(() => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      const result = saveBoardState(board);
      if (result.ok) {
        setStorageWarning(null);
      } else {
        setStorageWarning(result.message);
      }
    }, 180);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [board]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (celebrationTimerRef.current) window.clearTimeout(celebrationTimerRef.current);
    };
  }, []);

  // Handlers
  const goHome = () => {
    setView('home');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const enterDashboard = (mode: AppMode, selectedTemplateId?: string) => {
    setBoard((prev) => {
      // Only load a different starter template automatically if the user has no custom edits yet
      const userHasProgress =
        prev.pillars.some((p) => p.actions.some((a) => a.done)) ||
        prev.visionCards.some((c) => c.completed);

      if (
        selectedTemplateId &&
        selectedTemplateId !== prev.activeTemplateId &&
        !userHasProgress
      ) {
        const tpl = STARTER_TEMPLATES.find((t) => t.id === selectedTemplateId);
        if (tpl) {
          return buildStateFromTemplate(tpl, prev.userName, true, mode);
        }
      }
      return { ...prev, hasSeenWelcome: true, activeMode: mode };
    });
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const handleSelectTemplateFromHome = (templateId: string, mode: AppMode) => {
    const userHasEdits =
      board.pillars.some((p) => p.actions.some((a) => a.done)) ||
      board.visionCards.some((c) => c.completed);

    if (userHasEdits && templateId !== board.activeTemplateId) {
      setBoard((prev) => ({ ...prev, activeMode: mode }));
      setView('dashboard');
      setPendingTemplate(templateId);
      return;
    }

    const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) {
      setBoard(buildStateFromTemplate(tpl, board.userName, true, mode));
      notify(`Loaded "${tpl.name}" template.`);
    }
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const handleModeSwitch = (mode: AppMode) => {
    setBoard((prev) => ({ ...prev, activeMode: mode }));
  };

  const handleUpdateUserName = (userName: string) => {
    setBoard((prev) => ({ ...prev, userName: userName.slice(0, 60) }));
  };

  const handleUpdateMainGoal = (mainGoal: string) => {
    setBoard((prev) => ({ ...prev, mainGoal }));
  };

  const handleUpdatePillar = (
    pillarId: number,
    patch: Partial<Pick<MandalaPillar, 'title' | 'emoji' | 'color' | 'tint' | 'missDare'>>
  ) => {
    setBoard((prev) => ({
      ...prev,
      pillars: prev.pillars.map((p) => (p.id === pillarId ? { ...p, ...patch } : p)),
    }));
  };

  const handleUpdateActionText = (pillarId: number, actionIndex: number, text: string) => {
    setBoard((prev) => ({
      ...prev,
      pillars: prev.pillars.map((p) => {
        if (p.id !== pillarId) return p;
        const nextActions = p.actions.map((a, idx) =>
          idx === actionIndex ? { ...a, text } : a
        );
        return { ...p, actions: nextActions };
      }),
    }));
  };

  const handleToggleActionDone = (pillarId: number, actionIndex: number) => {
    setBoard((prev) => ({
      ...prev,
      pillars: prev.pillars.map((p) => {
        if (p.id !== pillarId) return p;
        const nextActions = p.actions.map((a, idx) =>
          idx === actionIndex ? { ...a, done: !a.done } : a
        );
        return { ...p, actions: nextActions };
      }),
    }));
  };

  const handleAddVisionCards = (newCards: VisionCard[]) => {
    setBoard((prev) => ({
      ...prev,
      visionCards: [...prev.visionCards, ...newCards],
    }));
  };

  const handleUpdateVisionCard = (cardId: string, patch: Partial<VisionCard>) => {
    setBoard((prev) => ({
      ...prev,
      visionCards: prev.visionCards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    }));
  };

  const handleDeleteVisionCard = (cardId: string) => {
    setBoard((prev) => ({
      ...prev,
      visionCards: prev.visionCards.filter((c) => c.id !== cardId),
    }));
    notify('Removed card from vision board.');
  };

  const handleReorderVisionCards = (fromIndex: number, toIndex: number) => {
    setBoard((prev) => {
      const next = [...prev.visionCards];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return prev;
      next.splice(toIndex, 0, moved);
      return { ...prev, visionCards: next };
    });
  };

  const handleChangeTheme = (visionTheme: VisionThemeId) => {
    setBoard((prev) => ({ ...prev, visionTheme }));
  };

  const handleChangeLayout = (visionLayout: VisionLayoutId) => {
    setBoard((prev) => ({ ...prev, visionLayout }));
  };

  const applyTemplateNow = (templateId: 'blank' | string) => {
    if (templateId === 'blank') {
      setBoard(createBlankState(board.userName, true, board.activeMode));
      notify('Started a fresh blank 2027 board.');
    } else {
      const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId);
      if (tpl) {
        setBoard(buildStateFromTemplate(tpl, board.userName, true, board.activeMode));
        notify(`Loaded "${tpl.name}" template.`);
      }
    }
    setShowTemplates(false);
    setPendingTemplate(null);
  };

  const requestTemplateChange = (templateId: 'blank' | string) => {
    if (hasUserContent(board)) {
      setPendingTemplate(templateId);
    } else {
      applyTemplateNow(templateId);
    }
  };

  const commitNameEdit = () => {
    handleUpdateUserName(nameDraft);
    setEditingName(false);
  };

  const boardTitle = formatBoardTitle(board.userName);
  const activeTemplateName = STARTER_TEMPLATES.find((t) => t.id === board.activeTemplateId)?.name;

  // DEDICATED ANIMATED NEW YEAR HOMEPAGE (No pop-up modal overlay!)
  if (view === 'home') {
    return (
      <div className="animate-view-enter">
        <NewYearHome
          userName={board.userName}
          activeTemplateId={board.activeTemplateId}
          onChangeName={handleUpdateUserName}
          onSelectTemplateAndEnter={handleSelectTemplateFromHome}
          onEnterDashboard={enterDashboard}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-[#1C1917] animate-view-enter">
      {/* Celebratory Mini-Firecracker Overlay on Golden Zone Milestones (70% / 80%) */}
      {celebrationVisible && (
        <div className="fixed inset-0 z-40 pointer-events-none">
          <FireworksCanvas
            ref={dashFireworksRef}
            active={celebrationVisible}
            autoLaunch={false}
            overlayOnly
            className="w-full h-full"
          />
        </div>
      )}

      {/* Sticky Minimal Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF6EE]/92 backdrop-blur-md border-b border-[#1C1917]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Brand Wordmark (tappable back to Homepage) */}
          <button
            type="button"
            onClick={goHome}
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917] hover:text-[#C84B31] transition-colors whitespace-nowrap shrink-0"
            title="Return to New Year Homepage"
          >
            Wabi 64
          </button>

          {/* Center Mode Pill Switcher */}
          <nav
            aria-label="Board mode switcher"
            className="hidden md:flex items-center p-1 rounded-full bg-[#EFE8DA] border border-[#1C1917]/10 shrink-0"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('mandala')}
              aria-pressed={board.activeMode === 'mandala'}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                board.activeMode === 'mandala'
                  ? 'bg-[#FFFDF9] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5 text-[#C84B31]" />
              64-Box Mandala
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('vision')}
              aria-pressed={board.activeMode === 'vision'}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                board.activeMode === 'vision'
                  ? 'bg-[#FFFDF9] text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#4A7C59]" />
              Vision Board
            </button>
          </nav>

          {/* Right Quiet Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={goHome}
              className="spring-press inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-[#C84B31] hover:bg-[#C84B31]/10 transition-colors whitespace-nowrap"
              title="Back to 2027 New Year Homepage & Gift Note"
              aria-label="Home"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTemplates(true)}
              className="spring-press inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFE8DA]/70 transition-colors whitespace-nowrap"
              title="Starter templates"
            >
              <LayoutTemplate className="w-4 h-4" />
              <span className="hidden sm:inline">Templates</span>
            </button>

            <button
              type="button"
              onClick={() => setShowExport(true)}
              className="spring-press inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#1C1917] text-[#FAF6EE] hover:bg-[#2E2926] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Pill Switcher Row */}
      <div className="md:hidden bg-[#FAF6EE] border-b border-[#1C1917]/8 px-4 py-2.5 flex justify-center">
        <nav
          aria-label="Board mode switcher"
          className="inline-flex w-full max-w-sm items-center p-1 rounded-full bg-[#EFE8DA] border border-[#1C1917]/10"
        >
          <button
            type="button"
            onClick={() => handleModeSwitch('mandala')}
            aria-pressed={board.activeMode === 'mandala'}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
              board.activeMode === 'mandala'
                ? 'bg-[#FFFDF9] text-[#1C1917] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5 text-[#C84B31]" />
            64-Box Mandala
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('vision')}
            aria-pressed={board.activeMode === 'vision'}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
              board.activeMode === 'vision'
                ? 'bg-[#FFFDF9] text-[#1C1917] shadow-xs'
                : 'text-[#57534E]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#4A7C59]" />
            Vision Board
          </button>
        </nav>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Friendly Storage Full Warning Banner */}
        {storageWarning && (
          <div
            role="alert"
            className="rounded-xl border border-[#C84B31]/40 bg-[#FBECE8] px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-[#7F2918]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-[#C84B31]" />
              <p>{storageWarning}</p>
            </div>
            <button
              type="button"
              onClick={() => setStorageWarning(null)}
              className="text-[#7F2918]/70 hover:text-[#7F2918]"
              aria-label="Dismiss warning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Editorial Board Title Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#1C1917]/10">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#57534E] flex-wrap">
              <span className="font-jp tracking-[0.14em] text-[#A87B32]">二〇二七</span>
              <span aria-hidden="true">·</span>
              <span>Harada Method & Wabi-Sabi</span>
              {activeTemplateName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeTemplateName}</span>
                </>
              )}
            </div>

            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitNameEdit();
                }}
                className="flex items-center gap-2 flex-wrap"
              >
                <input
                  type="text"
                  autoFocus
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={commitNameEdit}
                  placeholder="Enter your name"
                  maxLength={50}
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] bg-white border border-[#D4A359] rounded-lg px-2.5 py-0.5 focus:outline-none w-52 sm:w-72"
                />
                <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#57534E]">
                  &apos;s 2027 Board
                </span>
              </form>
            ) : (
              <div className="flex items-center gap-2.5 group">
                <h1 className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-[#1C1917] text-balance truncate">
                  {boardTitle}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(board.userName);
                    setEditingName(true);
                  }}
                  className="p-1.5 rounded-lg text-[#78716C] hover:text-[#1C1917] hover:bg-[#EFE8DA] transition-colors shrink-0"
                  title="Edit your name on this board"
                  aria-label="Edit your name on this board"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="text-xs sm:text-sm text-[#57534E] max-w-2xl">
              {board.activeMode === 'mandala'
                ? 'One guiding 2027 goal, 8 synced pillars, and 64 concrete stepping stones — aim for 70–80%.'
                : 'Arrange photos, intentions, and friendly dares on your personal 2027 wall.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start sm:self-end">
            <HankoSeal year="2027" size="md" />
          </div>
        </section>

        {/* Smooth animated transition between Mandala & Vision Board */}
        <div key={board.activeMode} className="animate-view-enter">
          {board.activeMode === 'mandala' ? (
            <MandalaView
              mainGoal={board.mainGoal}
              pillars={board.pillars}
              onUpdateMainGoal={handleUpdateMainGoal}
              onUpdatePillar={handleUpdatePillar}
              onUpdateActionText={handleUpdateActionText}
              onToggleActionDone={handleToggleActionDone}
              onGoldenZoneHit={triggerGoldenZoneCelebration}
            />
          ) : (
            <VisionBoardView
              cards={board.visionCards}
              theme={board.visionTheme}
              layout={board.visionLayout}
              onChangeTheme={handleChangeTheme}
              onChangeLayout={handleChangeLayout}
              onAddCards={handleAddVisionCards}
              onUpdateCard={handleUpdateVisionCard}
              onDeleteCard={handleDeleteVisionCard}
              onReorderCards={handleReorderVisionCards}
              onNotify={notify}
              onGoldenZoneHit={triggerGoldenZoneCelebration}
            />
          )}
        </div>
      </main>

      {/* Quiet Stationery Footer */}
      <footer className="mt-12 border-t border-[#1C1917]/10 bg-[#F4ECE0]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#57534E]">
          <p className="font-serif text-sm text-[#1C1917]">
            A 2027 New Year Gift from <span className="font-semibold">Akash Chandrasekar</span>
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={goHome}
              className="hover:text-[#1C1917] transition-colors underline underline-offset-2"
            >
              Homepage & Gift Note
            </button>
            <button
              type="button"
              onClick={() => setShowTemplates(true)}
              className="hover:text-[#1C1917] transition-colors underline underline-offset-2"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setShowExport(true)}
              className="hover:text-[#1C1917] transition-colors underline underline-offset-2"
            >
              Exports & Backup
            </button>
          </div>
        </div>
      </footer>

      {/* Starter Templates Modal */}
      <TemplatesModal
        open={showTemplates}
        activeTemplateId={board.activeTemplateId}
        onSelectTemplate={(id) => requestTemplateChange(id)}
        onStartFresh={() => requestTemplateChange('blank')}
        onClose={() => setShowTemplates(false)}
      />

      {/* Export / Download / JSON Backup Modal */}
      <ExportModal
        open={showExport}
        state={board}
        onClose={() => setShowExport(false)}
        onImportState={(next) => setBoard(next)}
        onNotify={notify}
      />

      {/* Confirmation before replacing existing board with a template or blank canvas */}
      <ConfirmModal
        open={pendingTemplate !== null}
        title={pendingTemplate === 'blank' ? 'Start with a blank 2027 board?' : 'Replace current board with template?'}
        description={
          pendingTemplate === 'blank'
            ? 'This will clear your current Mandala actions, dares, and vision cards. Export a JSON backup first if you want to keep a copy.'
            : 'Loading a new starter template will replace your current Mandala and Vision Board with the template’s goal, 8 pillars, 64 actions, and vision cards.'
        }
        confirmLabel={pendingTemplate === 'blank' ? 'Clear & Start Fresh' : 'Load Template'}
        destructive
        onCancel={() => setPendingTemplate(null)}
        onConfirm={() => {
          if (pendingTemplate) applyTemplateNow(pendingTemplate);
        }}
      />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs sm:text-sm font-medium flex items-center gap-2 max-w-[92vw] animate-soft-rise ${
            toast.tone === 'error'
              ? 'bg-[#C84B31] text-[#FAF6EE] border-[#A63A23]'
              : 'bg-[#1C1917] text-[#FAF6EE] border-[#D4A359]/40'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#E8C784]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
