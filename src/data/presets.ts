import type {
  MandalaPillar,
  PillarColorOption,
  StickerId,
  VisionThemeConfig,
  VisionThemeId,
} from '../types/wabi';

/**
 * Outer block indices around the center block (4) in a 3x3 grid of 3x3 blocks.
 * Center block cell positions match the outer block index directly!
 * [0][1][2]
 * [3][4][5]
 * [6][7][8]
 */
export const OUTER_BLOCK_INDICES = [0, 1, 2, 3, 5, 6, 7, 8] as const;

export const PILLAR_COLORS: PillarColorOption[] = [
  { id: 'vermilion', name: 'Vermilion', color: '#C84B31', tint: '#FBECE8' },
  { id: 'matcha', name: 'Matcha', color: '#4A7C59', tint: '#E9F2EC' },
  { id: 'kintsugi', name: 'Kintsugi Gold', color: '#B8832E', tint: '#FAF1DF' },
  { id: 'indigo', name: 'Ai Indigo', color: '#33527A', tint: '#E9EFF6' },
  { id: 'plum', name: 'Ume Plum', color: '#8A4964', tint: '#F5EBF0' },
  { id: 'cedar', name: 'Cedar', color: '#7C5338', tint: '#F3ECE5' },
  { id: 'seiji', name: 'Seiji Teal', color: '#2F6E6E', tint: '#E6F2F1' },
  { id: 'persimmon', name: 'Persimmon', color: '#C46835', tint: '#FAEEE6' },
];

export function getColorOption(colorId: string): PillarColorOption {
  return PILLAR_COLORS.find((c) => c.id === colorId) ?? PILLAR_COLORS[0];
}

export const PILLAR_EMOJIS = [
  '🌿', '🏃', '🧘', '💼', '📚', '🎨', '💰', '🤝',
  '☀️', '🔥', '💧', '🍵', '🎯', '🏔️', '🎵', '✍️',
  '💪', '🥗', '😴', '🌱', '🧭', '✨', '❤️', '🏠',
  '🚴', '🧠', '📸', '🛠️', '🌍', '🎉', '🌸', '🏆',
];

export const STICKER_OPTIONS: Array<{ id: StickerId; label: string }> = [
  { id: 'sakura', label: 'Sakura' },
  { id: 'daruma', label: 'Daruma' },
  { id: 'kintsugi-seal', label: 'Gold Seal' },
  { id: 'sunrise', label: 'Sunrise' },
  { id: 'trophy', label: 'Trophy' },
  { id: 'lotus', label: 'Lotus' },
  { id: 'sparkles', label: 'Sparkles' },
];

export const PAPER_TONES = [
  '#FFFDF9',
  '#FBF1E3',
  '#EBF2EA',
  '#F9ECEA',
  '#EDF1F6',
  '#F4ECF2',
];

export const VISION_THEMES: Record<VisionThemeId, VisionThemeConfig> = {
  'warm-washi': {
    id: 'warm-washi',
    name: 'Warm Washi',
    subtitle: 'Cream handmade paper',
    bg: '#FAF6EE',
    surface: '#F2EADE',
    cardBg: '#FFFDF9',
    ink: '#1C1917',
    muted: '#57534E',
    border: 'rgba(28, 25, 23, 0.12)',
    accent: '#C84B31',
    isDark: false,
    swatch: '#FAF6EE',
  },
  'kintsugi-midnight': {
    id: 'kintsugi-midnight',
    name: 'Kintsugi Midnight',
    subtitle: 'Obsidian & gold leaf',
    bg: '#141318',
    surface: '#1D1B22',
    cardBg: '#23202A',
    ink: '#F6F1E7',
    muted: '#C2B8A6',
    border: 'rgba(212, 163, 89, 0.28)',
    accent: '#D4A359',
    isDark: true,
    swatch: '#1B1921',
  },
  'matcha-garden': {
    id: 'matcha-garden',
    name: 'Matcha Garden',
    subtitle: 'Moss & tea parchment',
    bg: '#EEF3EA',
    surface: '#E1E9DC',
    cardBg: '#F9FBF7',
    ink: '#1C2B20',
    muted: '#495D4F',
    border: 'rgba(74, 124, 89, 0.22)',
    accent: '#4A7C59',
    isDark: false,
    swatch: '#E1E9DC',
  },
  'sakura-sunrise': {
    id: 'sakura-sunrise',
    name: 'Sakura Sunrise',
    subtitle: 'Blush dawn & ink',
    bg: '#FDF3F1',
    surface: '#F7E5E1',
    cardBg: '#FFFCFB',
    ink: '#2D1D1E',
    muted: '#6E4E52',
    border: 'rgba(200, 75, 49, 0.18)',
    accent: '#C84B31',
    isDark: false,
    swatch: '#F7E5E1',
  },
};

export const DARE_PRESETS: string[] = [
  'Treat a friend to coffee or dinner',
  'Run 5K and post proof',
  'Donate ₹1,000 to charity',
  'Sing a song on voice note to your best friend',
  'Cook a full meal for family',
  'No social media for 48 hours',
  'Write a heartfelt thank-you letter to a mentor',
  'Wake up for sunrise and sketch or journal outside',
  'Host a phone-free evening with loved ones',
  'Plant a sapling or volunteer two hours locally',
  'Try a brand-new recipe completely from scratch',
  'Give three genuine compliments to strangers in one day',
];

export function pickRandomDare(current?: string): string {
  const pool = DARE_PRESETS.filter((d) => d !== current);
  const source = pool.length > 0 ? pool : DARE_PRESETS;
  return source[Math.floor(Math.random() * source.length)];
}

export const WABI_QUOTES: string[] = [
  'Progress stitched in gold outshines perfection left unfinished.',
  'Seventy percent lived wholeheartedly beats one hundred percent left on paper.',
  'Fall seven times, mend with gold, rise eight.',
  'Small quiet rituals, repeated kindly, reshape a whole year.',
  'Honor the crack where the effort shows — that is where your growth lives.',
  'Consistency is gentler than intensity and goes much further.',
];

export const VISION_CATEGORIES = [
  'Health',
  'Fitness',
  'Mindfulness',
  'Career',
  'Learning',
  'Relationships',
  'Creativity',
  'Finance',
  'Joy',
  'Travel',
];

const INSPIRE_BANKS: Array<{ keywords: string[]; ideas: string[] }> = [
  {
    keywords: ['run', 'marathon', 'cardio', 'endurance', 'race', 'sport', 'fitness', 'strength', 'gym', 'workout', 'move'],
    ideas: [
      'Complete 3 easy runs each week at conversational pace',
      'Do a 10-minute dynamic warm-up before every session',
      'Lift or train core twice weekly to prevent injury',
      'Track weekly mileage and taper sensibly before race day',
      'Stretch calves, hips, and hamstrings for 10 min post-run',
      'Schedule one long weekend outing in nature',
      'Replace one short drive per week with a brisk walk',
      'Test race-day hydration and snacks a month ahead',
      'Log resting heart rate and energy every Sunday',
      'Join a local park run or buddy workout once a month',
    ],
  },
  {
    keywords: ['health', 'energy', 'sleep', 'nutrition', 'food', 'diet', 'body', 'hydrate', 'recovery', 'rest', 'vitality'],
    ideas: [
      'Aim for 7.5+ hours of consistent sleep nightly',
      'Drink a full glass of water within 15 minutes of waking',
      'Include two servings of colorful vegetables with dinner',
      'Get 10 minutes of natural morning sunlight outdoors',
      'Dim bright screens 45 minutes before bedtime',
      'Walk for 10 minutes after your largest meal',
      'Schedule annual preventive check-ups by Q1',
      'Prep three simple wholesome lunches every Sunday',
      'Keep caffeine after 2 PM to rare exceptions',
      'Take one genuine screen-light recovery day each month',
    ],
  },
  {
    keywords: ['mind', 'peace', 'calm', 'meditat', 'journal', 'stress', 'mental', 'breath', 'still', 'focus', 'gratitude'],
    ideas: [
      'Practice 10 minutes of quiet breathwork each morning',
      'Write three specific gratitudes before lights out',
      'Take one 15-minute phone-free walk every day',
      'Keep mornings news-free for the first 30 minutes',
      'Do a Sunday brain-dump to clear open loops',
      'Pause for 3 slow breaths before replying when stressed',
      'Block one guilt-free slow evening every week',
      'Read 15 pages of calming fiction before sleep',
      'Name one boundary kindly whenever overloaded',
      'Check in monthly: what gave energy, what drained it',
    ],
  },
  {
    keywords: ['career', 'work', 'craft', 'ship', 'leader', 'skill', 'business', 'product', 'code', 'design', 'write', 'income'],
    ideas: [
      'Protect 90 minutes of deep focus work before noon',
      'Publish or demo one tangible piece of work each week',
      'Write a crisp Friday recap of wins and lessons',
      'Ask for honest feedback on a meaningful project monthly',
      'Say no politely to one low-impact meeting per week',
      'Update your portfolio or brag document every quarter',
      'Have one curiosity coffee chat with a peer each month',
      'Study one master in your craft and dissect their approach',
      'Mentor or unblock a junior colleague once a fortnight',
      'Batch email and chat checks to two focused windows',
    ],
  },
  {
    keywords: ['finance', 'money', 'save', 'invest', 'budget', 'wealth', 'debt', 'spend'],
    ideas: [
      'Automate monthly savings transfer on payday',
      'Review subscriptions and cancel unused ones quarterly',
      'Hold a 24-hour pause before non-essential purchases',
      'Track net worth and cash buffer on the 1st of each month',
      'Keep a healthy emergency fund in a liquid account',
      'Plan major travel or gift expenses two months early',
      'Cook at home four weeknights instead of ordering in',
      'Read one timeless personal finance book this year',
      'Set aside a small joyful guilt-free fun budget monthly',
      'Increase automated investments after any income bump',
    ],
  },
  {
    keywords: ['relation', 'family', 'friend', 'love', 'social', 'connect', 'community', 'home', 'kind'],
    ideas: [
      'Call a close family member once a week unhurriedly',
      'Plan one dedicated catch-up with a friend every month',
      'Send a spontaneous voice note when you think of someone',
      'Put phones in another room during shared dinners',
      'Remember birthdays early with a thoughtful personal card',
      'Cook a favorite meal for someone you love each quarter',
      'Ask one deeper follow-up question instead of multitasking',
      'Organize a cozy seasonal gathering or picnic',
      'Practice listening fully without rushing to fix',
      'Reach out to reconnect with one old friend this season',
    ],
  },
  {
    keywords: ['learn', 'read', 'book', 'study', 'course', 'language', 'grow', 'curious', 'music'],
    ideas: [
      'Read 20 minutes daily before picking up a device',
      'Take concise handwritten notes on every book finished',
      'Practice a new skill in focused 15-minute daily reps',
      'Teach one freshly learned concept to a friend monthly',
      'Complete one thoughtful course from start to finish',
      'Visit a museum, library, or talk once every two months',
      'Keep a tiny pocket notebook for intriguing questions',
      'Swap 20 minutes of scrolling for an educational podcast',
      'Review past highlights once every Sunday afternoon',
      'Try one beginner workshop completely outside your zone',
    ],
  },
  {
    keywords: ['creat', 'art', 'photo', 'draw', 'sketch', 'side', 'project', 'build', 'fun', 'joy', 'play', 'travel', 'hobby', 'adventure'],
    ideas: [
      'Set aside 2 protected hours each weekend to make things',
      'Finish a tiny imperfect draft before refining details',
      'Share progress in the open once a month, warts and all',
      'Capture one honest photo of daily beauty each week',
      'Keep a spark file of colors, ideas, and inspirations',
      'Plan one joyful mini day-trip every single month',
      'Start a playful creative streak with zero commercial goal',
      'Collaborate with a friend on a small weekend experiment',
      'Clear your workspace at the end of each making session',
      'Celebrate every completed project with a quiet ritual',
    ],
  },
];

const GENERAL_IDEAS = [
  'Dedicate 20 minutes every morning before opening email',
  'Track progress lightly every Sunday in a single sentence',
  'Remove one small friction point from your environment',
  'Pair this habit with morning tea or coffee',
  'Shrink the minimum daily dose so hard days stay unbroken',
  'Celebrate every 7-day streak with a small reward',
  'Share your goal with one supportive accountability buddy',
  'Review what worked honestly at the end of each month',
];

export function getInspireIdeas(pillarTitle: string, existingTexts: string[]): string[] {
  const lower = pillarTitle.toLowerCase();
  const matched: string[] = [];

  for (const bank of INSPIRE_BANKS) {
    if (bank.keywords.some((kw) => lower.includes(kw))) {
      matched.push(...bank.ideas);
    }
  }

  const combined = matched.length >= 6 ? matched : [...matched, ...GENERAL_IDEAS];
  const existingSet = new Set(existingTexts.map((t) => t.trim().toLowerCase()).filter(Boolean));
  const fresh = combined.filter((idea) => !existingSet.has(idea.toLowerCase()));
  const pool = fresh.length >= 4 ? fresh : combined;
  return Array.from(new Set(pool)).slice(0, 8);
}

export function createBlankPillars(): MandalaPillar[] {
  const defaults = [
    { title: 'Health & Energy', emoji: '🌿', colorId: 'matcha' },
    { title: 'Career & Craft', emoji: '🧭', colorId: 'indigo' },
    { title: 'Mind & Peace', emoji: '🧘', colorId: 'seiji' },
    { title: 'Finance', emoji: '💰', colorId: 'kintsugi' },
    { title: 'Relationships', emoji: '🤝', colorId: 'vermilion' },
    { title: 'Joy & Play', emoji: '☀️', colorId: 'persimmon' },
    { title: 'Learning', emoji: '📚', colorId: 'cedar' },
    { title: 'Creativity', emoji: '🎨', colorId: 'plum' },
  ];

  return defaults.map((d, id) => {
    const col = getColorOption(d.colorId);
    return {
      id,
      title: d.title,
      emoji: d.emoji,
      color: col.color,
      tint: col.tint,
      missDare: '',
      actions: Array.from({ length: 8 }, (_, idx) => ({
        id: `p${id}-a${idx}`,
        text: '',
        done: false,
      })),
    };
  });
}

export const GENERATED_VISION_PHOTOS = {
  sunriseRun: '/src/assets/images/vision_sunrise_run_1798346237832.jpg',
  matchaRitual: '/src/assets/images/vision_matcha_ritual_1798346238871.jpg',
  mindfulJournal: '/src/assets/images/vision_mindful_journal_1798346239230.jpg',
  craftStudio: '/src/assets/images/vision_craft_studio_1798346239336.jpg',
  mountainHorizon: '/src/assets/images/vision_mountain_horizon_1798346240840.jpg',
  homeTable: '/src/assets/images/vision_home_table_1798346240471.jpg',
} as const;
