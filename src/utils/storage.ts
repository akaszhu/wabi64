import type { StickerId, VisionLayoutId, VisionThemeId, WabiBoardState } from '../types/wabi';
import { buildStateFromTemplate, STARTER_TEMPLATES } from '../data/templates';
import { PILLAR_COLORS } from '../data/presets';

const STORAGE_KEY = 'wabi64_2027_board_v1';

const VALID_THEMES: VisionThemeId[] = [
  'warm-washi',
  'kintsugi-midnight',
  'matcha-garden',
  'sakura-sunrise',
];

const VALID_LAYOUTS: VisionLayoutId[] = ['masonry', 'polaroid', 'minimal'];

const VALID_STICKERS: StickerId[] = [
  'sakura',
  'daruma',
  'kintsugi-seal',
  'sunrise',
  'trophy',
  'lotus',
  'sparkles',
];

export function formatBoardTitle(userName: string): string {
  const trimmed = userName.trim();
  return trimmed ? `${trimmed}'s 2027 Board` : 'Your 2027 Board';
}

export function createInitialState(): WabiBoardState {
  // Start with the Balanced 2027 starter preloaded underneath the gift envelope
  // so visitors who click "Skip" or finish unwrapping see a rich, warm board immediately.
  return buildStateFromTemplate(STARTER_TEMPLATES[0], '', false, 'mandala');
}

export function validateBoardState(raw: unknown): { ok: true; state: WabiBoardState } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Backup file is not a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.mainGoal !== 'string') {
    return { ok: false, error: 'Missing main goal text in backup file.' };
  }
  if (!Array.isArray(obj.pillars) || obj.pillars.length !== 8) {
    return { ok: false, error: 'Backup file must contain exactly 8 pillars.' };
  }
  if (!Array.isArray(obj.visionCards)) {
    return { ok: false, error: 'Backup file is missing vision board cards.' };
  }

  const normalizedPillars = [];
  for (let i = 0; i < 8; i++) {
    const p = obj.pillars[i];
    if (!p || typeof p !== 'object') {
      return { ok: false, error: `Pillar ${i + 1} is invalid.` };
    }
    const pr = p as Record<string, unknown>;
    if (!Array.isArray(pr.actions) || pr.actions.length !== 8) {
      return { ok: false, error: `Pillar ${i + 1} must contain exactly 8 action boxes.` };
    }
    const fallbackColor = PILLAR_COLORS[i % PILLAR_COLORS.length];
    const actions = pr.actions.map((a, aIdx) => {
      const ar = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
      return {
        id: typeof ar.id === 'string' && ar.id ? ar.id : `p${i}-a${aIdx}`,
        text: typeof ar.text === 'string' ? ar.text.slice(0, 220) : '',
        done: Boolean(ar.done),
      };
    });

    normalizedPillars.push({
      id: i,
      title: typeof pr.title === 'string' ? pr.title.slice(0, 80) : `Pillar ${i + 1}`,
      emoji: typeof pr.emoji === 'string' ? pr.emoji.slice(0, 8) : '✨',
      color: typeof pr.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(pr.color) ? pr.color : fallbackColor.color,
      tint: typeof pr.tint === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(pr.tint) ? pr.tint : fallbackColor.tint,
      missDare: typeof pr.missDare === 'string' ? pr.missDare.slice(0, 240) : '',
      actions,
    });
  }

  const normalizedCards = obj.visionCards.slice(0, 120).map((c, idx) => {
    const cr = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
    const rawStickers = Array.isArray(cr.stickers) ? cr.stickers : [];
    const stickers = rawStickers.filter(
      (s): s is StickerId => typeof s === 'string' && VALID_STICKERS.includes(s as StickerId)
    );
    const imgUrl = typeof cr.imageUrl === 'string' ? cr.imageUrl : undefined;
    // Allow data URLs for images and safe same-origin relative paths only
    const safeImageUrl =
      imgUrl && (imgUrl.startsWith('data:image/') || imgUrl.startsWith('/'))
        ? imgUrl
        : undefined;

    return {
      id: typeof cr.id === 'string' && cr.id ? cr.id : `vc-imp-${idx}`,
      imageUrl: safeImageUrl,
      caption: typeof cr.caption === 'string' ? cr.caption.slice(0, 320) : '',
      goal: typeof cr.goal === 'string' ? cr.goal.slice(0, 160) : '',
      category: typeof cr.category === 'string' ? cr.category.slice(0, 48) : 'General',
      completed: Boolean(cr.completed),
      stickers,
      missDare: typeof cr.missDare === 'string' ? cr.missDare.slice(0, 240) : '',
      paperTone: typeof cr.paperTone === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(cr.paperTone) ? cr.paperTone : undefined,
      tilt: typeof cr.tilt === 'number' && Number.isFinite(cr.tilt) ? Math.max(-5, Math.min(5, cr.tilt)) : ((idx % 2 === 0 ? -1 : 1) * 1.5),
    };
  });

  const visionTheme = VALID_THEMES.includes(obj.visionTheme as VisionThemeId)
    ? (obj.visionTheme as VisionThemeId)
    : 'warm-washi';
  const visionLayout = VALID_LAYOUTS.includes(obj.visionLayout as VisionLayoutId)
    ? (obj.visionLayout as VisionLayoutId)
    : 'polaroid';
  const activeMode = obj.activeMode === 'vision' ? 'vision' : 'mandala';

  return {
    ok: true,
    state: {
      version: 1,
      userName: typeof obj.userName === 'string' ? obj.userName.slice(0, 60) : '',
      hasSeenWelcome: true,
      activeMode,
      activeTemplateId: typeof obj.activeTemplateId === 'string' ? obj.activeTemplateId : null,
      mainGoal: obj.mainGoal.slice(0, 200),
      pillars: normalizedPillars,
      visionCards: normalizedCards,
      visionTheme,
      visionLayout,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function loadBoardState(): WabiBoardState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return createInitialState();
    const parsed = JSON.parse(saved);
    const validated = validateBoardState(parsed);
    if (validated.ok) {
      return {
        ...validated.state,
        hasSeenWelcome: Boolean((parsed as Record<string, unknown>).hasSeenWelcome),
      };
    }
    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export type SaveResult = { ok: true } | { ok: false; quotaExceeded: boolean; message: string };

export function saveBoardState(state: WabiBoardState): SaveResult {
  try {
    const payload = JSON.stringify({
      ...state,
      updatedAt: new Date().toISOString(),
    });
    window.localStorage.setItem(STORAGE_KEY, payload);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);
    return {
      ok: false,
      quotaExceeded: isQuota,
      message: isQuota
        ? 'Browser storage is full. Try removing a few large photos or export a JSON backup to keep everything safe.'
        : 'Could not autosave to browser storage. You can still export a JSON backup.',
    };
  }
}

export function getEstimatedStorageMB(): number {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) || '';
    return Number(((saved.length * 2) / (1024 * 1024)).toFixed(2));
  } catch {
    return 0;
  }
}
