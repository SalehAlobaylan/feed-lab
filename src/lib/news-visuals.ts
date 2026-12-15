import type { Item } from './feed'

export type EditorialTheme = 'ai' | 'tech' | 'podcasts' | 'economy' | 'science' | 'world' | 'sports' | 'community'
export type EditorialPattern = 'circuit' | 'grid' | 'rings' | 'waves' | 'diagonal' | 'dots'

export interface EditorialVisualRecipe {
  theme: EditorialTheme
  themeLabel: string
  sourceBadge: string
  monogram: string
  isReddit: boolean
  variant: number
  palette: [string, string, string]
  pattern: EditorialPattern
  pulseLabel?: string
}

const THEME_LABELS: Record<EditorialTheme, string> = {
  ai: 'AI & LLMs',
  tech: 'Technology',
  podcasts: 'Audio & Podcasts',
  economy: 'Economy & Markets',
  science: 'Science & Space',
  world: 'World & Policy',
  sports: 'Sports',
  community: 'Community Pulse',
}

const THEME_PALETTES: Record<EditorialTheme, [string, string, string][]> = {
  ai: [
    ['#0b1528', '#1b3563', '#60a5fa'],
    ['#130f2b', '#312363', '#a78bfa'],
    ['#081c24', '#134e5e', '#38bdf8'],
    ['#1c1026', '#4a1d5e', '#f472b6'],
    ['#0d1f1e', '#1a4c47', '#34d399'],
    ['#181829', '#2b3161', '#818cf8'],
  ],
  tech: [
    ['#0d1824', '#1f3a52', '#38bdf8'],
    ['#121921', '#273b4f', '#22d3ee'],
    ['#151423', '#2e2b54', '#818cf8'],
    ['#0e1f1c', '#1c4740', '#2dd4bf'],
    ['#1f1713', '#4a3224', '#fb923c'],
    ['#161b22', '#2d3a4b', '#93c5fd'],
  ],
  podcasts: [
    ['#2b1224', '#63254b', '#f472b6'],
    ['#261419', '#5c2632', '#fb7185'],
    ['#291910', '#613920', '#fbbf24'],
    ['#1e132b', '#492766', '#c084fc'],
    ['#1a1a29', '#3b3763', '#a5b4fc'],
    ['#261822', '#59334d', '#f9a8d4'],
  ],
  economy: [
    ['#0d1f18', '#1c4a38', '#34d399'],
    ['#1b1910', '#453d1c', '#facc15'],
    ['#101d24', '#1f4254', '#38bdf8'],
    ['#1c1712', '#473623', '#f59e0b'],
    ['#12201c', '#254a40', '#6ee7b7'],
    ['#181b21', '#313b4d', '#94a3b8'],
  ],
  science: [
    ['#091426', '#16355e', '#60a5fa'],
    ['#0b1f22', '#174f57', '#2dd4bf'],
    ['#161229', '#342766', '#a78bfa'],
    ['#0d1c16', '#1e4a38', '#4ade80'],
    ['#101829', '#243a63', '#93c5fd'],
    ['#191424', '#3d2c59', '#c4b5fd'],
  ],
  world: [
    ['#211216', '#52222c', '#f87171'],
    ['#1c1612', '#473326', '#fb923c'],
    ['#121926', '#263859', '#60a5fa'],
    ['#1f141c', '#4d2842', '#e879f9'],
    ['#181a1f', '#363c47', '#cbd5e1'],
    ['#241614', '#572d26', '#fca5a5'],
  ],
  sports: [
    ['#0f2116', '#1f5233', '#4ade80'],
    ['#241510', '#592e1e', '#fb923c'],
    ['#101b29', '#1e3e63', '#60a5fa'],
    ['#241219', '#592337', '#fb7185'],
    ['#1c1d10', '#474a1f', '#facc15'],
    ['#122120', '#23524d', '#2dd4bf'],
  ],
  community: [
    ['#261410', '#5c2a1f', '#ff686a'],
    ['#1a1424', '#402c5c', '#a78bfa'],
    ['#121c26', '#25425c', '#38bdf8'],
    ['#1f1712', '#4d3524', '#fb923c'],
    ['#12211b', '#234f3d', '#34d399'],
    ['#21141c', '#4f2840', '#f472b6'],
  ],
}

const PATTERNS: EditorialPattern[] = ['circuit', 'grid', 'rings', 'waves', 'diagonal', 'dots']

function hashString(value: string): number {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) {
    h = Math.imul(h ^ value.charCodeAt(i), 16777619) >>> 0
  }
  return h
}

function classifyTheme(item: Item): EditorialTheme {
  const haystack = [
    item.category,
    item.source_name,
    ...(item.topic_tags ?? []),
    item.title,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (/\b(ai|llm|llms|localllama|artificial|machinelearning|deepseek|qwen|openai|anthropic|claude|gpt|gemini|neural|transformer|whisper|gguf)\b|الذكاء الاصطناعي/.test(haystack)) {
    return 'ai'
  }
  if (/\b(podcast|podcasts|audio|spotify|episode)\b|بودكاست/.test(haystack)) {
    return 'podcasts'
  }
  if (/\b(tech|technology|software|hardware|chip|chips|gpu|apple|google|meta|microsoft|xbox|cyber|programming|developer|startup)\b|تقنية|تكنولوجيا/.test(haystack)) {
    return 'tech'
  }
  if (/\b(economy|finance|market|stocks|crypto|business|bank|oil|trade)\b|اقتصاد|أسواق|مالية/.test(haystack)) {
    return 'economy'
  }
  if (/\b(science|space|nasa|physics|climate|health|medical|biology)\b|علوم|فضاء|صحة/.test(haystack)) {
    return 'science'
  }
  if (/\b(sport|sports|football|soccer|nba|f1|fifa)\b|رياضة|كرة/.test(haystack)) {
    return 'sports'
  }
  if (/\b(politics|world|policy|government|war|election)\b|سياسة|عالم/.test(haystack)) {
    return 'world'
  }
  return 'community'
}

function compactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

export function editorialNewsVisual(item: Item): EditorialVisualRecipe {
  const theme = classifyTheme(item)
  const h = hashString(`${item.id}:${item.source_name ?? ''}:${item.title ?? ''}`)
  const palettes = THEME_PALETTES[theme]
  const variant = h % palettes.length
  const palette = palettes[variant]!
  const pattern = PATTERNS[(h >>> 4) % PATTERNS.length]!

  const source = (item.source_name || item.author || 'Wahb').trim()
  const isReddit = item.source === 'REDDIT' || /^r\//i.test(source)
  const monogram = isReddit
    ? (source.replace(/^r\//i, '').slice(0, 2) || 'r/').toUpperCase()
    : source.replace(/^@/, '').slice(0, 2).toUpperCase()

  const parts: string[] = []
  if (typeof item.like_count === 'number' && item.like_count > 0) {
    parts.push(`▲ ${compactCount(item.like_count)}`)
  }
  if (typeof item.comment_count === 'number' && item.comment_count > 0) {
    parts.push(`${compactCount(item.comment_count)} comments`)
  }
  if (parts.length === 0 && typeof item.source_count === 'number' && item.source_count > 1) {
    parts.push(`${item.source_count} sources`)
  }

  return {
    theme,
    themeLabel: THEME_LABELS[theme],
    sourceBadge: source,
    monogram,
    isReddit,
    variant,
    palette,
    pattern,
    pulseLabel: parts.length > 0 ? parts.join(' · ') : undefined,
  }
}
