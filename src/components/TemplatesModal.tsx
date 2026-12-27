import React from 'react';
import { FilePlus2, X } from 'lucide-react';
import { STARTER_TEMPLATES } from '../data/templates';

interface TemplatesModalProps {
  open: boolean;
  activeTemplateId: string | null;
  onSelectTemplate: (templateId: string) => void;
  onStartFresh: () => void;
  onClose: () => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  open,
  activeTemplateId,
  onSelectTemplate,
  onStartFresh,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/50 backdrop-blur-[2px] p-4 overflow-y-auto animate-gentle-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="templates-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl bg-[#FFFDF9] washi-surface border border-[#D4A359]/40 shadow-2xl p-5 sm:p-7 space-y-5 my-auto animate-soft-rise max-h-[88vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1C1917]/10">
          <div>
            <p className="font-jp text-xs text-[#A87B32] tracking-wider">Starter Templates</p>
            <h2
              id="templates-modal-title"
              className="font-serif text-2xl font-semibold text-[#1C1917] mt-0.5"
            >
              Choose a 2027 Template
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3ECE0]"
            aria-label="Close templates"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
          Each template thoughtfully fills a 2027 Main Goal, 8 pillars with dares, all 64 concrete
          action boxes, and 6 matching vision board cards. You will be asked before replacing any
          existing work.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {STARTER_TEMPLATES.map((tpl) => {
            const isActive = activeTemplateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSelectTemplate(tpl.id)}
                className={`text-left rounded-xl border p-4 transition-all hover:shadow-sm ${
                  isActive
                    ? 'bg-[#FAF1DF]/65 border-[#D4A359]'
                    : 'bg-white border-[#1C1917]/12 hover:border-[#D4A359]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl" aria-hidden="true">
                      {tpl.emoji}
                    </span>
                    <span className="font-serif text-base font-semibold text-[#1C1917] truncate">
                      {tpl.name}
                    </span>
                  </div>
                  {isActive && (
                    <span className="text-[11px] font-medium text-[#A87B32] shrink-0">Active</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">{tpl.tagline}</p>
                <p className="mt-2.5 text-[11px] text-[#78716C] truncate">
                  Goal: {tpl.mainGoal}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-[#1C1917]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#C84B31] transition-colors py-1"
          >
            <FilePlus2 className="w-4 h-4" />
            Clear & start fresh (blank board)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#F3ECE0] text-[#1C1917] hover:bg-[#E7DCC9] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
