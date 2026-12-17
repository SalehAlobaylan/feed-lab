import assert from 'node:assert/strict'
import test from 'node:test'
import { adapt } from '../src/lib/feed.ts'
import {
  activeStitchedPart,
  formatActivePartPill,
  normalizeStitchedManifest,
  stitchedChapterTicks,
  stitchedProvenanceLabel,
} from '../src/lib/stitched-series-model.ts'

const STORY_ID = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'
const LEAD_ID = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb'
const POD_ID = 'cccccccc-cccc-4ccc-accc-cccccccccccc'

test('Feed-Lab adapt preserves Plan 02–04 short-form News metadata and strips unsafe URLs', () => {
  const result = adapt({
    slides: [{
      featured: {
        story_id: STORY_ID,
        lead_id: LEAD_ID,
        title: 'بيان رسمي حول قطاع التقنية',
        format: 'CAROUSEL',
        is_verified_official_source: true,
        companion_audio_url: 'https://cdn.wahb.test/audio/dispatch.m4a',
        companion_audio_duration_sec: 48,
        source_provenance: {
          platform: 'TIKTOK',
          creator_handle: 'saudi_tech',
          summary_bullets: ['نقطة أولى', 'نقطة ثانية'],
          verbatim_pull_quote: 'اقتباس موثق',
          quote_verified: true,
          sections: [{ heading: 'ملخص', body: 'تفاصيل الشرائح' }],
        },
        slide_gallery: [
          { index: 0, image_url: 'https://cdn.wahb.test/slides/1.jpg', alt_text: 'Slide 1', ocr_confidence: 0.92 },
          { index: 1, image_url: 'javascript:alert(1)', alt_text: 'XSS', ocr_confidence: 0.99 },
        ],
        perspectives_count: 2,
        perspectives: [
          { id: 'p-1', platform: 'TIKTOK', creator_handle: 'analyst_1', stance_summary: 'تحليل اقتصادي', original_url: 'https://tiktok.com/@analyst_1/video/1', published_at: '2026-12-16T10:00:00Z' },
          { id: 'p-2', platform: 'INSTAGRAM', creator_handle: 'analyst_2', stance_summary: 'رأي آخر', original_url: 'javascript:evil()', published_at: '2026-12-16T11:00:00Z' },
        ],
      },
      related: [],
    }],
  }, 'news')

  assert.equal(result.items.length, 1)
  const item = result.items[0]
  assert.equal(item.format, 'CAROUSEL')
  assert.equal(item.is_verified_official_source, true)
  assert.equal(item.companion_audio_url, 'https://cdn.wahb.test/audio/dispatch.m4a')
  assert.equal(item.slide_gallery?.length, 1)
  assert.equal(item.slide_gallery?.[0].image_url, 'https://cdn.wahb.test/slides/1.jpg')
  assert.equal(item.perspectives?.length, 2)
  assert.equal(item.perspectives?.[0].original_url, 'https://tiktok.com/@analyst_1/video/1')
  assert.equal(item.perspectives?.[1].original_url, undefined)
})

test('Feed-Lab stitched-series model mirrors Wahb-Mobile boundary ticks, pills, and XSS URL guard', () => {
  const parts = normalizeStitchedManifest([
    { part_ordinal: 3, creator_handle: 'hist', creator_display_name: 'Tariq', original_url: 'https://example.wahb.test/p/3', start_ms: 211_000, end_ms: 301_000 },
    { part_ordinal: 9, creator_handle: 'bad', original_url: 'javascript:alert(1)', start_ms: 0, end_ms: 10_000 },
    { part_ordinal: 1, creator_handle: 'hist', creator_display_name: 'Tariq', original_url: 'https://example.wahb.test/p/1', start_ms: 0, end_ms: 100_000 },
    { part_ordinal: 2, creator_handle: 'hist', creator_display_name: 'Tariq', original_url: 'https://example.wahb.test/p/2', start_ms: 100_500, end_ms: 210_500 },
  ])
  assert.deepEqual(parts.map(p => p.part_ordinal), [1, 2, 3])
  assert.equal(stitchedProvenanceLabel('stitched_series', parts), 'Stitched Series · 3 parts')
  assert.equal(stitchedProvenanceLabel('multi_voice_briefing', parts), 'Multi-Voice Briefing · 3 voices')
  assert.equal(activeStitchedPart(parts, 100.6)?.part_ordinal, 2)
  assert.equal(formatActivePartPill('stitched_series', activeStitchedPart(parts, 120), 3), 'Part 2/3 · Tariq')
  const ticks = stitchedChapterTicks(parts, 301)
  assert.equal(ticks.length, 2)
  assert.equal(ticks[0].part_ordinal, 2)
  assert.equal(ticks[1].part_ordinal, 3)

  const pods = adapt({
    items: [{
      id: POD_ID,
      duration_sec: 301,
      playback_url: 'https://cdn.wahb.test/stitched.m4a',
      playback_type: 'audio',
      has_video: false,
      synthesis_mode: 'stitched_series',
      stitched_part_manifest: parts,
    }],
  }, 'pods')
  assert.equal(pods.items.length, 1)
  assert.equal(pods.items[0].synthesis_mode, 'stitched_series')
  assert.equal(pods.items[0].stitched_part_manifest?.length, 3)
})
