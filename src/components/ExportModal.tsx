import React, { useRef, useState } from 'react';
import {
  Download,
  FileDown,
  FileJson,
  Image as ImageIcon,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import type { WabiBoardState } from '../types/wabi';
import {
  downloadJSONBackup,
  downloadMandalaPosterPNG,
  downloadPrintablePDF,
  downloadVisionPosterPNG,
  downloadWallpaperPNG,
} from '../utils/exporters';
import { getEstimatedStorageMB, validateBoardState } from '../utils/storage';
import { WABI_QUOTES } from '../data/presets';
import { ConfirmModal } from './ConfirmModal';

interface ExportModalProps {
  open: boolean;
  state: WabiBoardState;
  onClose: () => void;
  onImportState: (next: WabiBoardState) => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  state,
  onClose,
  onImportState,
  onNotify,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [pendingImport, setPendingImport] = useState<WabiBoardState | null>(null);

  if (!open) return null;

  const storageMB = getEstimatedStorageMB();

  const runExport = async (key: string, fn: () => Promise<void> | void, successMsg: string) => {
    setBusyKey(key);
    try {
      await fn();
      onNotify(successMsg);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Export failed. Please try again.',
        'error'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      onNotify('Backup file is too large (max 15 MB).', 'error');
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateBoardState(parsed);
      if (result.ok === false) {
        onNotify(result.error, 'error');
        return;
      }
      setPendingImport(result.state);
    } catch {
      onNotify('Invalid JSON file. Please pick a Wabi 64 backup export.', 'error');
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-[2px] p-4 overflow-y-auto animate-gentle-fade"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-2xl bg-[#FFFDF9] washi-surface border border-[#D4A359]/40 shadow-2xl p-5 sm:p-6 space-y-5 my-auto animate-soft-rise"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1C1917]/10">
            <div>
              <p className="font-jp text-xs text-[#A87B32] tracking-wider">Offline Exports & Backup</p>
              <h2
                id="export-modal-title"
                className="font-serif text-2xl font-semibold text-[#1C1917] mt-0.5"
              >
                Download Your 2027 Board
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3ECE0]"
              aria-label="Close download modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
            Every export renders offscreen at full crisp resolution — even on phones. Signed with
            your 2027 seal and <strong className="text-[#1C1917]">Gift from Akash Chandrasekar</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Active Mode Poster PNG */}
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                state.activeMode === 'mandala'
                  ? runExport(
                      'mandala-png',
                      () => downloadMandalaPosterPNG(state),
                      'Mandala PNG Poster downloaded!'
                    )
                  : runExport(
                      'vision-png',
                      () => downloadVisionPosterPNG(state),
                      'Vision Board PNG Poster downloaded!'
                    )
              }
              className="text-left rounded-xl border border-[#1C1917]/12 bg-white hover:border-[#D4A359] p-4 transition-all group disabled:opacity-60"
            >
              <div className="flex items-center justify-between mb-2">
                <ImageIcon className="w-5 h-5 text-[#C84B31]" />
                <span className="text-[11px] font-medium text-[#78716C]">
                  {busyKey === 'mandala-png' || busyKey === 'vision-png' ? 'Rendering...' : 'PNG'}
                </span>
              </div>
              <p className="font-serif text-base font-semibold text-[#1C1917]">
                {state.activeMode === 'mandala' ? 'Mandala Poster' : 'Vision Board Poster'}
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                High-res crisp poster of your active {state.activeMode === 'mandala' ? '9×9 grid' : 'vision wall'}.
              </p>
            </button>

            {/* Other Mode Poster PNG */}
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                state.activeMode === 'mandala'
                  ? runExport(
                      'vision-png-alt',
                      () => downloadVisionPosterPNG(state),
                      'Vision Board PNG Poster downloaded!'
                    )
                  : runExport(
                      'mandala-png-alt',
                      () => downloadMandalaPosterPNG(state),
                      'Mandala PNG Poster downloaded!'
                    )
              }
              className="text-left rounded-xl border border-[#1C1917]/12 bg-white hover:border-[#D4A359] p-4 transition-all disabled:opacity-60"
            >
              <div className="flex items-center justify-between mb-2">
                <Download className="w-5 h-5 text-[#4A7C59]" />
                <span className="text-[11px] font-medium text-[#78716C]">
                  {busyKey === 'vision-png-alt' || busyKey === 'mandala-png-alt'
                    ? 'Rendering...'
                    : 'PNG'}
                </span>
              </div>
              <p className="font-serif text-base font-semibold text-[#1C1917]">
                {state.activeMode === 'mandala' ? 'Vision Board Poster' : 'Mandala Poster'}
              </p>
              <p className="text-xs text-[#57534E] mt-1">
                Export your {state.activeMode === 'mandala' ? 'photo vision wall' : '9×9 Harada map'} too.
              </p>
            </button>

            {/* Phone Wallpaper PNG */}
            <div className="rounded-xl border border-[#1C1917]/12 bg-white p-4 space-y-2.5 sm:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#B8832E]" />
                    <span className="font-serif text-base font-semibold text-[#1C1917]">
                      Phone Wallpaper (1080×1920)
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E]">
                    9:16 lock-screen summary with your Main Goal, 8 Pillars, and a Wabi-Sabi quote.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() =>
                    runExport(
                      'wallpaper',
                      () => downloadWallpaperPNG(state, quoteIdx),
                      'Phone wallpaper PNG downloaded!'
                    )
                  }
                  className="px-4 py-2 rounded-lg bg-[#C84B31] hover:bg-[#A63A23] text-[#FAF6EE] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {busyKey === 'wallpaper' ? 'Rendering...' : 'Download 9:16 PNG'}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1C1917]/8 text-xs">
                <span className="italic font-serif text-[#57534E] truncate">
                  “{WABI_QUOTES[quoteIdx]}”
                </span>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % WABI_QUOTES.length)}
                  className="text-[#A87B32] font-medium hover:underline whitespace-nowrap shrink-0"
                >
                  Next quote
                </button>
              </div>
            </div>

            {/* Printable Landscape A4 PDF */}
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                runExport(
                  'pdf',
                  () => downloadPrintablePDF(state),
                  'Printable landscape A4 PDF downloaded!'
                )
              }
              className="text-left rounded-xl border border-[#1C1917]/12 bg-white hover:border-[#D4A359] p-4 transition-all disabled:opacity-60 sm:col-span-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <FileDown className="w-5 h-5 text-[#1C1917]" />
                  <div>
                    <p className="font-serif text-base font-semibold text-[#1C1917]">
                      Printable PDF (Landscape A4)
                    </p>
                    <p className="text-xs text-[#57534E]">
                      Page 1: Full 9×9 Harada Mandala · Page 2: Miss Dares & Vision Goals sheet
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#78716C] shrink-0">
                  {busyKey === 'pdf' ? 'Building...' : 'PDF'}
                </span>
              </div>
            </button>
          </div>

          <div className="kintsugi-divider" />

          {/* JSON Backup & Restore */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#57534E]">
              <p className="font-semibold text-[#1C1917]">JSON Backup</p>
              <p className="tabular-nums mt-0.5">
                Autosaved locally ({storageMB.toFixed(2)} MB used) · Works offline
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  runExport(
                    'json',
                    () => downloadJSONBackup(state),
                    'JSON backup exported!'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#1C1917]/15 bg-white text-[#1C1917] hover:border-[#D4A359] transition-colors whitespace-nowrap"
              >
                <FileJson className="w-3.5 h-3.5" />
                Export JSON
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1C1917] text-[#FAF6EE] hover:bg-[#2E2926] transition-colors whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={pendingImport !== null}
        title="Replace current board with backup?"
        description="The backup file passed validation. Importing it will replace your current Mandala and Vision Board with the saved snapshot."
        confirmLabel="Import Backup"
        destructive
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) {
            onImportState(pendingImport);
            setPendingImport(null);
            onClose();
            onNotify('Backup imported successfully!');
          }
        }}
      />
    </>
  );
};
