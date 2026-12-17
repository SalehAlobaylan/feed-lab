import type { StitchedPartManifestEntry, SynthesisMode } from './feed'

function safeHttpUrl(value?: string): string | undefined {
  if (typeof value !== 'string' || !value) return undefined
  try {
    const url = new URL(value)
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) return url.href
  } catch { /* invalid URL */ }
  return undefined
}

export interface StitchedChapterTick {
  part_ordinal: number
  percent: number
  label: string
}

export function normalizeStitchedManifest(raw: unknown): StitchedPartManifestEntry[] {
  if (!Array.isArray(raw)) return []
  const entries: StitchedPartManifestEntry[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const ordinal = Number(rec.part_ordinal)
    const startMs = Number(rec.start_ms)
    const endMs = Number(rec.end_ms)
    const handle = typeof rec.creator_handle === 'string' ? rec.creator_handle.trim() : ''
    const originalUrl = safeHttpUrl(typeof rec.original_url === 'string' ? rec.original_url.trim() : undefined)
    if (
      !Number.isFinite(ordinal) ||
      ordinal < 1 ||
      !Number.isFinite(startMs) ||
      startMs < 0 ||
      !Number.isFinite(endMs) ||
      endMs <= startMs ||
      !handle ||
      !originalUrl
    ) {
      continue
    }
    entries.push({
      part_ordinal: Math.floor(ordinal),
      title: typeof rec.title === 'string' ? rec.title : undefined,
      platform: typeof rec.platform === 'string' ? rec.platform : undefined,
      external_id: typeof rec.external_id === 'string' ? rec.external_id : undefined,
      creator_handle: handle,
      creator_display_name: typeof rec.creator_display_name === 'string' ? rec.creator_display_name : null,
      original_url: originalUrl,
      start_ms: Math.round(startMs),
      end_ms: Math.round(endMs),
      duration_ms: typeof rec.duration_ms === 'number' && Number.isFinite(rec.duration_ms)
        ? Math.round(rec.duration_ms)
        : Math.round(endMs - startMs),
      published_at: typeof rec.published_at === 'string' ? rec.published_at : undefined,
    })
  }
  return entries.sort((a, b) => a.start_ms - b.start_ms || a.part_ordinal - b.part_ordinal)
}

export function stitchedProvenanceLabel(
  mode: SynthesisMode | string | null | undefined,
  parts: readonly StitchedPartManifestEntry[],
): string | null {
  if (parts.length === 0) return null
  if (mode === 'multi_voice_briefing') return `Multi-Voice Briefing · ${parts.length} voices`
  if (mode === 'stitched_series') return `Stitched Series · ${parts.length} parts`
  if (mode === 'creator_digest') return `Creator Digest · ${parts.length} clips`
  return null
}

export function activeStitchedPart(
  parts: readonly StitchedPartManifestEntry[],
  positionSeconds: number,
): StitchedPartManifestEntry | null {
  if (parts.length === 0) return null
  const posMs = Number.isFinite(positionSeconds) ? Math.max(0, positionSeconds * 1000) : 0
  for (const part of parts) {
    if (posMs >= part.start_ms && posMs < part.end_ms) return part
  }
  let fallback = parts[0]!
  for (const part of parts) {
    if (part.start_ms <= posMs) fallback = part
  }
  return fallback
}

export function formatActivePartPill(
  mode: SynthesisMode | string | null | undefined,
  part: StitchedPartManifestEntry | null,
  totalParts: number,
): string | null {
  if (!part || totalParts <= 0) return null
  const speaker = part.creator_display_name?.trim() || `@${part.creator_handle}`
  if (mode === 'multi_voice_briefing') return `${speaker} · Voice ${part.part_ordinal}/${totalParts}`
  if (mode === 'creator_digest') return `Clip ${part.part_ordinal}/${totalParts} · ${speaker}`
  return `Part ${part.part_ordinal}/${totalParts} · ${speaker}`
}

export function stitchedChapterTicks(
  parts: readonly StitchedPartManifestEntry[],
  durationSeconds: number,
): StitchedChapterTick[] {
  if (parts.length <= 1 || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return []
  const totalMs = durationSeconds * 1000
  const ticks: StitchedChapterTick[] = []
  for (const part of parts) {
    if (part.start_ms <= 0 || part.start_ms >= totalMs) continue
    const rawPercent = (part.start_ms / totalMs) * 100
    const percent = Math.min(99, Math.max(1, Number(rawPercent.toFixed(2))))
    const speaker = part.creator_display_name?.trim() || `@${part.creator_handle}`
    ticks.push({
      part_ordinal: part.part_ordinal,
      percent,
      label: `Part ${part.part_ordinal} · ${speaker}`,
    })
  }
  return ticks
}
