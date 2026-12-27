export type AppMode = 'mandala' | 'vision';

export type VisionThemeId =
  | 'warm-washi'
  | 'kintsugi-midnight'
  | 'matcha-garden'
  | 'sakura-sunrise';

export type VisionLayoutId = 'masonry' | 'polaroid' | 'minimal';

export type StickerId =
  | 'sakura'
  | 'daruma'
  | 'kintsugi-seal'
  | 'sunrise'
  | 'trophy'
  | 'lotus'
  | 'sparkles';

export interface MandalaAction {
  id: string;
  text: string;
  done: boolean;
}

export interface MandalaPillar {
  /** 0..7 mapping to outer blocks [0,1,2,3,5,6,7,8] */
  id: number;
  title: string;
  emoji: string;
  color: string;
  tint: string;
  missDare: string;
  /** Always 8 actions per pillar -> 64 total */
  actions: MandalaAction[];
}

export interface VisionCard {
  id: string;
  /** Data URL (compressed upload) or local generated asset path or empty for text-only */
  imageUrl?: string;
  caption: string;
  goal: string;
  category: string;
  completed: boolean;
  stickers: StickerId[];
  missDare: string;
  /** Soft pastel stationery tint for text-only cards */
  paperTone?: string;
  /** Deterministic tilt seed for polaroid scrapbook layout */
  tilt?: number;
}

export interface WabiBoardState {
  version: number;
  userName: string;
  hasSeenWelcome: boolean;
  activeMode: AppMode;
  activeTemplateId: string | null;
  mainGoal: string;
  pillars: MandalaPillar[];
  visionCards: VisionCard[];
  visionTheme: VisionThemeId;
  visionLayout: VisionLayoutId;
  updatedAt: string;
}

export interface PillarColorOption {
  id: string;
  name: string;
  color: string;
  tint: string;
}

export interface VisionThemeConfig {
  id: VisionThemeId;
  name: string;
  subtitle: string;
  bg: string;
  surface: string;
  cardBg: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  isDark: boolean;
  swatch: string;
}

export interface StarterTemplate {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  tagline: string;
  accent: string;
  mainGoal: string;
  pillars: Array<{
    title: string;
    emoji: string;
    colorId: string;
    missDare: string;
    actions: string[];
  }>;
  visionCards: Array<{
    imageUrl?: string;
    caption: string;
    goal: string;
    category: string;
    stickers: StickerId[];
    missDare: string;
    paperTone?: string;
  }>;
}
