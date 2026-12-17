import { ArrowLeft, ArrowUpRight, BadgeCheck, Bookmark, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Ellipsis, FileText, Headphones, Heart, Images, Layers, MessageCircle, Mic, Search, Share2, Sparkles, UserRound, Users } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { safeURL, type Item, type SlideGalleryItem, type StoryPerspective } from '../lib/feed'
import { editorialNewsVisual, type EditorialPattern } from '../lib/news-visuals'
import type { CheckSettings } from '../lib/evidence'

export type Surface = 'pods' | 'news' | 'saved'
export type Interaction = 'like' | 'bookmark'
export type Reader = { item: Item; title: string; text: string; coverage: Item[]; translation?: string }
export const textLanguage = (value?: string) => /[\u0600-\u06ff\u0750-\u077f]/u.test(value ?? '') ? 'ar' : 'en'

const durations = [5, 10, 15, 20, 30, 40]
const newsWindows = ['today', 'week', 'month']
const labels = { pods: 'سمعيات', news: 'الأخبار', saved: 'المحفوظات' }
const windows: Record<string, string> = { today: 'اليوم', week: 'هذا الأسبوع', month: 'هذا الشهر' }

export function FeedHeader({ surface, duration, windowName, disabled, onFeed, onDuration, onWindow }: {
  surface: Surface
  duration: string
  windowName: string
  disabled: boolean
  onFeed: (surface: Surface) => void
  onDuration: (duration: string) => void
  onWindow: (windowName: string) => void
}) {
  const [showWindows, setShowWindows] = useState(false)
  return <div className="consumer-chrome" data-pager-control>
    <header className="consumer-header">
      <button className="consumer-edge" aria-label="Search" title="Search is outside the feed preview" disabled><Search /></button>
      <nav className="consumer-tabs" aria-label="Wahb feeds" dir="rtl">
        {(['pods', 'news', 'saved'] as const).map(feed => <button key={feed} aria-pressed={surface === feed} disabled={disabled}
          aria-expanded={surface === 'news' && feed === 'news' ? showWindows : undefined}
          onClick={() => {
            if (surface === 'news' && feed === 'news') { setShowWindows(value => !value); return }
            setShowWindows(false)
            onFeed(feed)
          }}>
          {labels[feed]}{surface === 'news' && feed === 'news' && <ChevronDown size={13} />}
        </button>)}
      </nav>
      <button className="consumer-edge" aria-label="Profile" title="Profile is outside the feed preview" disabled><UserRound /></button>
    </header>
    {surface === 'pods' && <div className="consumer-duration" dir="rtl" role="group" aria-label="Pods length">
      <button aria-label="Any length" aria-pressed={!duration} disabled={disabled} onClick={() => onDuration('')}><Clock size={16} /></button>
      {durations.map(value => <button dir="ltr" key={value} aria-label={value + ' minutes'} aria-pressed={duration === String(value)} disabled={disabled}
        onClick={() => onDuration(String(value))}>{value}m</button>)}
    </div>}
    {surface === 'news' && showWindows && <div className="consumer-windows" dir="rtl" role="group" aria-label="News window">
      {newsWindows.map(window => <button key={window} aria-pressed={windowName === window} disabled={disabled} onClick={() => {
        setShowWindows(false)
        onWindow(window)
      }}>{windows[window]}</button>)}
    </div>}
  </div>
}

const count = (value?: number) => typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined

export function ItemActions({ item, disabled, onInteraction, onAbout, dock = false }: {
  item: Item
  disabled: boolean
  onInteraction: (item: Item, kind: Interaction) => void
  onAbout?: () => void
  dock?: boolean
}) {
  return <div className={dock ? 'consumer-action-dock' : 'consumer-actions'} data-pager-control>
    {dock && <button className="sheet-handle" aria-label="Open episode details" onClick={onAbout}><span /></button>}
    <button data-interaction="like" className={item.is_liked ? 'is-active' : ''} aria-label={item.is_liked ? 'Unlike' : 'Like'}
      aria-pressed={!!item.is_liked} disabled={disabled} onClick={() => onInteraction(item, 'like')}><Heart />{count(item.like_count) && <small>{count(item.like_count)}</small>}</button>
    {dock && <button aria-label="Comments" title="Comments are outside this preview" disabled><MessageCircle />{count(item.comment_count) && <small>{count(item.comment_count)}</small>}</button>}
    <button data-interaction="bookmark" className={item.is_bookmarked ? 'is-active' : ''} aria-label={item.is_bookmarked ? 'Unbookmark' : 'Bookmark'}
      aria-pressed={!!item.is_bookmarked} disabled={disabled} onClick={() => onInteraction(item, 'bookmark')}><Bookmark /></button>
    {dock ? <button aria-label="More actions" onClick={onAbout}><Ellipsis /></button>
      : <button aria-label="Share" title="Sharing is outside this preview" disabled><Share2 /></button>}
  </div>
}

function EditorialPatternSvg({ pattern, accent }: { pattern: EditorialPattern; accent: string }) {
  return <svg className="editorial-pattern" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {pattern === 'circuit' && <g stroke={accent} strokeWidth="1.2" fill="none" opacity="0.28">
      <path d="M0 44 H110 L140 74 H260 L290 44 H400" />
      <path d="M0 148 H85 L120 112 H240 L275 148 H400" />
      <circle cx="140" cy="74" r="4" fill={accent} />
      <circle cx="260" cy="74" r="4" fill={accent} />
      <circle cx="120" cy="112" r="4" fill={accent} />
      <circle cx="275" cy="148" r="4" fill={accent} />
    </g>}
    {pattern === 'rings' && <g stroke={accent} strokeWidth="1.2" fill="none" opacity="0.24">
      <circle cx="315" cy="52" r="46" />
      <circle cx="315" cy="52" r="82" />
      <circle cx="315" cy="52" r="118" />
      <circle cx="72" cy="170" r="64" />
    </g>}
    {pattern === 'waves' && <g stroke={accent} strokeWidth="1.4" fill="none" opacity="0.26">
      <path d="M0 120 Q100 72 200 120 T400 120" />
      <path d="M0 146 Q100 98 200 146 T400 146" />
      <path d="M0 94 Q100 46 200 94 T400 94" />
    </g>}
    {pattern === 'diagonal' && <g stroke={accent} strokeWidth="1.1" opacity="0.2">
      <line x1="-20" y1="200" x2="180" y2="0" />
      <line x1="60" y1="200" x2="260" y2="0" />
      <line x1="140" y1="200" x2="340" y2="0" />
      <line x1="220" y1="200" x2="420" y2="0" />
    </g>}
    {pattern === 'dots' && <g fill={accent} opacity="0.25">
      <circle cx="64" cy="48" r="3" /><circle cx="112" cy="48" r="2" /><circle cx="160" cy="48" r="3" />
      <circle cx="288" cy="132" r="3" /><circle cx="336" cy="132" r="2" /><circle cx="336" cy="84" r="3" />
      <circle cx="288" cy="84" r="4" />
    </g>}
    {pattern === 'grid' && <g stroke={accent} strokeWidth="0.9" opacity="0.18">
      <path d="M0 50 H400 M0 100 H400 M0 150 H400 M80 0 V200 M160 0 V200 M240 0 V200 M320 0 V200" />
    </g>}
  </svg>
}

export function EditorialNewsCover({ item, compact = false }: { item: Item; compact?: boolean }) {
  const visual = editorialNewsVisual(item)
  const style = {
    '--ed-bg1': visual.palette[0],
    '--ed-bg2': visual.palette[1],
    '--ed-accent': visual.palette[2],
  } as CSSProperties

  if (compact) {
    return <div className="editorial-cover-compact" style={style} aria-hidden="true">
      <EditorialPatternSvg pattern={visual.pattern} accent={visual.palette[2]} />
      <span className="editorial-monogram">{visual.monogram}</span>
    </div>
  }

  return <div className="editorial-cover" style={style} data-theme={visual.theme} dir="ltr">
    <EditorialPatternSvg pattern={visual.pattern} accent={visual.palette[2]} />
    <div className="editorial-cover-top">
      <span className="editorial-source-pill">
        <span className="editorial-source-dot" aria-hidden="true" />
        <bdi>{visual.sourceBadge}</bdi>
      </span>
      <span className="editorial-theme-chip">
        <Sparkles size={11} aria-hidden="true" />
        {visual.themeLabel}
      </span>
    </div>
    <div className="editorial-cover-bottom">
      <span className="editorial-kind-label">{visual.isReddit ? 'Reddit Discussion' : 'Editorial Brief'}</span>
      {visual.pulseLabel && <span className="editorial-pulse-pill">{visual.pulseLabel}</span>}
    </div>
  </div>
}

export function PreviewImage({ url, fallback, className }: { url?: string; fallback: ReactNode; className?: string }) {
  const [failed, setFailed] = useState<string>()
  const src = safeURL(url)
  return <div className={className}>
    {src && failed !== src ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(src)} /> : fallback}
  </div>
}

function timeAgo(value?: string) {
  if (!value) return ''
  const delta = (new Date(value).getTime() - Date.now()) / 1000
  if (!Number.isFinite(delta)) return ''
  const formatter = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' })
  if (Math.abs(delta) < 60) return formatter.format(Math.round(delta), 'second')
  if (Math.abs(delta) < 3600) return formatter.format(Math.round(delta / 60), 'minute')
  if (Math.abs(delta) < 86400) return formatter.format(Math.round(delta / 3600), 'hour')
  return formatter.format(Math.round(delta / 86400), 'day')
}

function FormatBadges({ item }: { item: Item }) {
  const fmt = item.format?.toUpperCase()
  const official = Boolean(item.is_verified_official_source || item.source_provenance?.is_verified_official)
  const breaking = Boolean(item.source_provenance?.is_breaking_announcement)
  const slideCount = item.slide_gallery?.length ?? 0
  if (!official && fmt !== 'DISPATCH' && fmt !== 'CAROUSEL' && !breaking) return null
  return <div className="sf-badges" data-testid="news-format-badges">
    {official && <span className="sf-badge sf-badge-official"><BadgeCheck size={11} aria-hidden="true" /> مصدر رسمي</span>}
    {breaking && <span className="sf-badge sf-badge-breaking">عاجل</span>}
    {fmt === 'DISPATCH' && <span className="sf-badge sf-badge-dispatch"><Mic size={11} aria-hidden="true" /> تقرير صوتي</span>}
    {fmt === 'CAROUSEL' && <span className="sf-badge sf-badge-carousel"><Images size={11} aria-hidden="true" /> شرائح{slideCount > 0 ? ` · ${slideCount}` : ''}</span>}
  </div>
}

function PerspectivesList({ perspectives }: { perspectives: readonly StoryPerspective[] }) {
  return <ul className="sf-perspectives-list" data-testid="story-perspectives-list">
    {perspectives.map(entry => {
      const speaker = entry.creator_display_name || (entry.creator_handle ? `@${entry.creator_handle}` : entry.platform)
      const link = safeURL(entry.original_url)
      return <li key={entry.id} className="sf-perspective-item">
        <div className="sf-perspective-head">
          <strong dir="auto">{speaker}</strong>
          <span className="sf-perspective-platform">{entry.platform}</span>
        </div>
        <p dir="auto">{entry.stance_summary}</p>
        {link && <a href={link} target="_blank" rel="noreferrer" className="sf-perspective-link">المصدر <ArrowUpRight size={11} aria-hidden="true" /></a>}
      </li>
    })}
  </ul>
}

function CarouselGallery({ slides }: { slides: readonly SlideGalleryItem[] }) {
  const [index, setIndex] = useState(0)
  const safeSlides = slides.filter(slide => Boolean(safeURL(slide.image_url)))
  if (!safeSlides.length) return null
  const active = safeSlides[Math.min(index, safeSlides.length - 1)]!
  const src = safeURL(active.image_url)!
  return <section className="sf-carousel" aria-label="Carousel slides" data-testid="reader-carousel-gallery">
    <div className="sf-carousel-frame">
      <img src={src} alt={active.alt_text || `Slide ${index + 1}`} referrerPolicy="no-referrer" />
      <span className="sf-carousel-counter" dir="ltr">{index + 1} / {safeSlides.length}</span>
    </div>
    {safeSlides.length > 1 && <div className="sf-carousel-nav">
      <button type="button" aria-label="Previous slide" disabled={index <= 0} onClick={() => setIndex(i => Math.max(0, i - 1))}><ChevronRight size={15} /></button>
      <div className="sf-carousel-dots" role="tablist" aria-label="Slide selector">
        {safeSlides.map((slide, i) => <button key={slide.index + ':' + i} type="button" role="tab" aria-selected={i === index}
          aria-label={`Slide ${i + 1}`} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} />)}
      </div>
      <button type="button" aria-label="Next slide" disabled={index >= safeSlides.length - 1} onClick={() => setIndex(i => Math.min(safeSlides.length - 1, i + 1))}><ChevronLeft size={15} /></button>
    </div>}
    {active.alt_text && <p className="sf-carousel-caption" dir="auto">{active.alt_text}</p>}
  </section>
}

export function NewsPreview({ item, disabled, writesDisabled, onRead, onInteraction }: {
  item: Item
  disabled: boolean
  writesDisabled: boolean
  onRead: (item: Item, coverage?: Item[]) => void
  onInteraction: (item: Item, kind: Interaction) => void
}) {
  const [showCoverage, setShowCoverage] = useState(false)
  const [showPerspectives, setShowPerspectives] = useState(false)
  const coverage = item.members ?? []
  const perspectives = item.perspectives ?? []
  const perspectivesCount = Math.max(perspectives.length, item.perspectives_count ?? 0)
  const source = item.source_name || item.author
  const image = safeURL(item.thumbnail_url)
  const published = timeAgo(item.published_at)
  const updated = timeAgo(item.last_member_at)
  const excerpt = item.summary || item.excerpt
  return <div className="consumer-card news-card" data-item-id={item.id} dir="rtl">
    <div className="news-featured">
      <button className="news-lead" aria-label="Read article" disabled={disabled} onClick={() => onRead(item, coverage)}>
        {image ? <PreviewImage className="news-hero" url={image} fallback={<EditorialNewsCover item={item} />} />
          : <EditorialNewsCover item={item} />}
        <FormatBadges item={item} />
        <h2 dir="auto" lang={textLanguage(item.title)}>{item.title || 'Untitled item'}</h2>
        {excerpt && <p dir="auto">{excerpt}</p>}
      </button>
      <div className="news-pills">
        {coverage.length > 1 && <button className="news-coverage" aria-expanded={showCoverage} onClick={() => setShowCoverage(true)}><Layers size={13} /> تغطية من {item.source_count || coverage.length} مصادر</button>}
        {perspectivesCount > 0 && <button className="news-coverage" data-testid="news-perspectives-trigger" aria-expanded={showPerspectives}
          onClick={() => setShowPerspectives(true)}><Users size={13} /> آراء ({perspectivesCount})</button>}
      </div>
      {updated && <div className="news-updated"><Clock size={12} /> تحديث {updated}</div>}
      <div className="news-meta">
        <div>{source && <><PreviewImage className="news-avatar" url={item.source_image_url} fallback={<EditorialNewsCover item={item} compact />} /><span dir="auto">{source}</span></>}
          {published && <span><Clock size={12} /> {published}</span>}</div>
        <ItemActions item={item} disabled={writesDisabled} onInteraction={onInteraction} />
      </div>
    </div>
    {!!item.related?.length && <section className="news-related" aria-label="Related stories">
      <h3>المتعلّق</h3>
      {item.related.map(related => <button className="news-related-row" key={related.id} disabled={disabled} onClick={() => onRead(related, related.members)}>
        <PreviewImage className="news-related-image" url={related.thumbnail_url || related.source_image_url} fallback={<EditorialNewsCover item={related} compact />} />
        <span className="news-related-copy">
          <span className="news-kicker" dir="auto">{related.source_name || related.format || 'خبر'}</span>
          <strong dir="auto">{related.title || 'Untitled story'}</strong>
        </span>
        <small>{timeAgo(related.published_at)}</small>
      </button>)}
    </section>}
    {showCoverage && <PreviewSheet title="التغطية" onClose={() => setShowCoverage(false)}>
      {coverage.map(member => <button className="sheet-row" key={member.id} disabled={disabled} onClick={() => onRead(member, coverage)}>
        <strong dir="auto">{member.title || member.source_name || 'Article'}</strong>
        <span dir="auto">{member.source_name}</span>
      </button>)}
    </PreviewSheet>}
    {showPerspectives && <PreviewSheet title={`آراء صانعي المحتوى (${perspectivesCount})`} onClose={() => setShowPerspectives(false)}>
      {perspectives.length > 0 ? <PerspectivesList perspectives={perspectives} />
        : <p className="sf-empty">توجد {perspectivesCount} آراء مرتبطة بهذه القصة.</p>}
    </PreviewSheet>}
  </div>
}

export function PreviewSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const opener = document.activeElement
    close.current?.focus({ preventScroll: true })
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }) }
  }, [])
  return <section className="consumer-sheet" aria-label={title} data-pager-control onKeyDown={event => {
    if (event.key === 'Escape') { event.stopPropagation(); onClose() }
  }}>
    <div className="consumer-sheet-head"><strong dir="auto">{title}</strong><button ref={close} aria-label="Close details" onClick={onClose}><ChevronUp /></button></div>
    <div className="consumer-sheet-content">{children}</div>
  </section>
}

export function ArticleReader({ reader, disabled, writesDisabled, onBack, onRead, onInteraction }: {
  reader: Reader
  disabled: boolean
  writesDisabled: boolean
  onBack: () => void
  onRead: (item: Item, coverage?: Item[]) => void
  onInteraction: (item: Item, kind: Interaction) => void
}) {
  const date = reader.item.published_at ? new Date(reader.item.published_at) : null
  const published = date && Number.isFinite(date.getTime()) ? date.toLocaleDateString('ar', { dateStyle: 'medium' }) : ''
  const otherCoverage = reader.coverage.filter(item => item.id !== reader.item.id)
  const source = reader.item.source_name || reader.item.author || 'WAHB'
  const provenance = reader.item.source_provenance
  const original = safeURL(reader.item.original_url || provenance?.original_url || undefined)
  const companionAudio = safeURL(reader.item.companion_audio_url ?? undefined)
  const slides = reader.item.slide_gallery ?? []
  const sections = provenance?.sections ?? []
  const bullets = provenance?.summary_bullets ?? []
  const pullQuote = provenance?.verbatim_pull_quote && provenance.quote_verified !== false ? provenance.verbatim_pull_quote : null
  const perspectives = reader.item.perspectives ?? []
  const [perspectivesOpen, setPerspectivesOpen] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => { back.current?.focus({ preventScroll: true }) }, [])
  return <article className="article-reader" aria-label="Article reader" data-item-id={reader.item.id} data-pager-control dir="rtl" onKeyDown={event => {
    if (event.key === 'Escape' && !disabled) onBack()
  }}>
    <header>
      <button ref={back} aria-label="Back to preview" onClick={onBack} disabled={disabled}><ArrowLeft className="article-back" /></button>
      <strong dir="auto">{source}</strong>
      <div className="article-actions">
        <button className={reader.item.is_bookmarked ? 'is-active' : ''} disabled={writesDisabled} aria-pressed={!!reader.item.is_bookmarked}
          aria-label={reader.item.is_bookmarked ? 'Unbookmark article' : 'Bookmark article'} onClick={() => onInteraction(reader.item, 'bookmark')}><Bookmark /></button>
        <button disabled aria-label="Share" title="Sharing is outside this preview"><Share2 /></button>
      </div>
    </header>
    <div className="article-body">
      {slides.length > 0 ? <CarouselGallery slides={slides} />
        : safeURL(reader.item.thumbnail_url) && <PreviewImage className="article-image" url={reader.item.thumbnail_url} fallback={<FileText />} />}
      <FormatBadges item={reader.item} />
      <h2 dir="auto" lang={textLanguage(reader.title)}>{reader.title}</h2>
      <div className="article-byline">
        <PreviewImage className="news-avatar" url={reader.item.source_image_url} fallback={<span aria-hidden="true">{source.slice(0, 1)}</span>} />
        <div>
          <strong dir="auto">{provenance?.creator_display_name || source}</strong>
          {provenance?.creator_handle && <span className="sf-handle" dir="ltr">@{provenance.creator_handle}{provenance.platform ? ` · ${provenance.platform}` : ''}</span>}
          {published && <time dateTime={reader.item.published_at}>{published}</time>}
        </div>
      </div>
      {original && <a className="article-original" href={original} target="_blank" rel="noreferrer">المصدر الأصلي <ArrowUpRight /></a>}
      {companionAudio && <section className="sf-companion-audio" aria-label="Companion audio" data-testid="reader-companion-audio">
        <div className="sf-companion-head">
          <span><Headphones size={13} aria-hidden="true" /> المقطع الصوتي المرافق</span>
          {typeof reader.item.companion_audio_duration_sec === 'number' && <small dir="ltr">{Math.floor(reader.item.companion_audio_duration_sec / 60)}:{String(reader.item.companion_audio_duration_sec % 60).padStart(2, '0')}</small>}
        </div>
        <audio controls preload="metadata" src={companionAudio} />
      </section>}
      {bullets.length > 0 && <ul className="sf-bullets" data-testid="reader-dispatch-bullets">
        {bullets.map((bullet, i) => <li key={i} dir="auto">{bullet}</li>)}
      </ul>}
      {pullQuote && <blockquote className="sf-quote" dir="auto" data-testid="reader-dispatch-quote">«{pullQuote}»</blockquote>}
      {sections.length > 0 ? <div className="sf-sections" data-testid="reader-carousel-sections">
        {sections.map((section, i) => <section key={i} className="sf-section">
          <h3 dir="auto">{section.heading}</h3>
          <p dir="auto">{section.body}</p>
        </section>)}
      </div> : <p dir="auto">{reader.text}</p>}
      {perspectives.length > 0 && <section className="reader-coverage" aria-label="Creator perspectives">
        <button type="button" className="sf-perspectives-toggle" aria-expanded={perspectivesOpen} onClick={() => setPerspectivesOpen(open => !open)}>
          <span><Users size={14} aria-hidden="true" /> آراء صانعي المحتوى ({perspectives.length})</span>
          {perspectivesOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {perspectivesOpen && <PerspectivesList perspectives={perspectives} />}
      </section>}
      {!!otherCoverage.length && <section className="reader-coverage" aria-label="Other coverage">
        <h3>المزيد من التغطية</h3>
        {otherCoverage.map(item => <button className="sheet-row" key={item.id} disabled={disabled} onClick={() => onRead(item, reader.coverage)}><strong dir="auto">{item.title || item.source_name || 'Article'}</strong><ArrowUpRight size={15} /></button>)}
      </section>}
    </div>
  </article>
}

export function SavedLibrary({ items, index, scroll, disabled, writesDisabled, filter, sort, hasMore, onFilter, onSort, onOpen, onRemove, onMore }: {
  items: Item[]; index: number; scroll: RefObject<number>; disabled: boolean; writesDisabled: boolean
  filter: NonNullable<CheckSettings['savedFilter']>; sort: NonNullable<CheckSettings['savedSort']>; hasMore: boolean
  onFilter: (filter: NonNullable<CheckSettings['savedFilter']>) => void
  onSort: (sort: NonNullable<CheckSettings['savedSort']>) => void
  onOpen: (item: Item, index: number) => void
  onRemove: (item: Item) => void
  onMore: () => void
}) {
  const container = useRef<HTMLDivElement>(null)
  const selected = useRef<HTMLLIElement>(null)
  useLayoutEffect(() => {
    if (container.current) container.current.scrollTop = scroll.current
  }, [scroll])
  useLayoutEffect(() => {
    const list = container.current, row = selected.current
    if (!list || !row) return
    const frame = list.getBoundingClientRect(), target = row.getBoundingClientRect()
    if (target.top < frame.top + 64) list.scrollTop += target.top - frame.top - 64
    else if (target.bottom > frame.bottom) list.scrollTop += target.bottom - frame.bottom
  }, [index])
  return <div ref={container} className="consumer-card saved-card" dir="rtl" data-pager-control
    onScroll={event => { scroll.current = event.currentTarget.scrollTop }}>
    <div className="saved-library-controls">
      <h2>المحفوظات</h2>
      <div role="group" aria-label="Saved filter">
        {([['all', 'الكل'], ['pods', 'سمعيات'], ['news', 'الأخبار']] as const).map(([value, label]) =>
          <button key={value} type="button" aria-pressed={filter === value} disabled={disabled} onClick={() => onFilter(value)}>{label}</button>)}
      </div>
      <label>الترتيب <select aria-label="Saved order" value={sort} disabled={disabled}
        onChange={event => onSort(event.target.value as typeof sort)}>
        <option value="saved_desc">الأحدث أولاً</option><option value="saved_asc">الأقدم أولاً</option>
      </select></label>
    </div>
    {!items.length && <p className="saved-empty">{hasMore ? 'لا توجد عناصر في هذه الصفحة.' : 'لا توجد عناصر محفوظة.'}</p>}
    <ul className="saved-library-list">
      {items.map((item, i) => <li ref={i === index ? selected : undefined} className="saved-item" key={item.id + '/' + item.capture?.id + '/' + i}
        data-saved-id={item.id} data-selected={i === index}>
        <button className="saved-link" disabled={disabled} onClick={() => onOpen(item, i)}>
          <PreviewImage className="news-related-image" url={item.thumbnail_url || item.source_image_url}
            fallback={item.type === 'PODCAST' || item.type === 'VIDEO' || item.playback_url ? <Headphones /> : <EditorialNewsCover item={item} compact />} />
          <span><strong dir="auto">{item.title || 'Untitled item'}</strong>
            {item.source_name && <small dir="auto">{item.source_name}</small>}
            {item.bookmarked_at && Number.isFinite(Date.parse(item.bookmarked_at)) && <small>{new Date(item.bookmarked_at).toLocaleDateString('ar')}</small>}
          </span>
        </button>
        <button className="saved-remove is-active" type="button" disabled={writesDisabled} aria-label={'Remove bookmark: ' + (item.title || item.id)}
          onClick={() => onRemove(item)}><Bookmark fill="currentColor" /></button>
      </li>)}
    </ul>
    {hasMore && <button type="button" className="saved-more" disabled={disabled} onClick={onMore}>تحميل المزيد</button>}
  </div>
}
