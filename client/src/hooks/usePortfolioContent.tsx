import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { GERMAN_DEFAULTS, UI_STRINGS, type UiStrings } from '@/constants/i18n'
import { useLanguage, type Language } from './useLanguage'
import {
  CONTACT,
  FEATURED_SERIES,
  IMAGES,
  PHOTOS,
  PROCESS_MODES,
  SITE,
  type ProcessFlowStep,
  type ProcessModeId,
} from '@/constants'
import {
  buildSanityImageUrl,
  buildSanitySrcSet,
  hotspotToObjectPosition,
  isVisualEditingEnabled,
  sanityClient,
  type SanityImageWithHotspot,
} from '@/lib/sanity'
import type { FeaturedSeries, GalleryPhoto, PhotoLayoutSize } from '@/types'

export type PortfolioContent = {
  site: {
    name: string
    role: string
    location: string
    availability: string
    email: string
    instagramHandle: string
    instagramUrl: string
    heroImage: string
    heroSrcSet?: string
    heroPosition: string
    additionalHeading: string
    additionalSubtitle: string
    contactHeadingLead: string
    contactHeadingAccent: string
  }
  about: {
    heading: string
    paragraphs: readonly string[]
    ctaLabel: string
    portraitImage: string
    portraitSrcSet?: string
    portraitPosition: string
    highlights: ReadonlyArray<{ title: string; description: string }>
  }
  process: {
    heading: string
    subtitle: string
    ctaLabel: string
    modes: ReadonlyArray<{
      id: ProcessModeId
      label: string
      caption: string
      steps: readonly [ProcessFlowStep, ProcessFlowStep, ProcessFlowStep]
    }>
  }
  series: FeaturedSeries[]
  photos: GalleryPhoto[]
  additionalPhotoIds: string[]
  editorialCopyBySeries: Record<string, readonly string[]>
  ui: UiStrings
  refreshContent?: () => Promise<void>
}

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I’m a Slovenian portrait photographer based in Linz, Austria. To me, portraiture shouldn’t involve stiff poses - it should capture who you really are when you’re relaxed.",
  "That’s why I like to meet in person before the shoot: it lets me learn what inspires you and shape the session around your personality. Whether we plan every detail or keep things spontaneous, I bring calm energy, reliability, and deep respect for everyone’s time.",
] as const

const DEFAULT_ABOUT_HIGHLIGHTS = [
  {
    title: 'Linz & Travel',
    description:
      'Based in Linz, Austria, available for travel commissions by arrangement.',
  },
  {
    title: 'Portrait Photography',
    description:
      'Portrait photography focused on individuality, personality, and genuine expression. From natural portraits to creative concepts.',
  },
  {
    title: 'Personal Approach',
    description:
      'Every session starts with your ideas - planned or spontaneous, relaxed and shaped around you.',
  },
  {
    title: 'Personal Pricing',
    description:
      'No fixed packages. Every shoot, timeline and travel plan is discussed personally.',
  },
] as const

const DEFAULT_EDITORIAL_COPY: Record<string, readonly string[]> = {
  'creative-portraits': [
    'Creative portraits are a chance to try new things. You can experiment with light, poses, styling and different locations. This lets you create something better than a normal photo shoot.',
  ],
  portraits: [
    "Portrait photography is all about the person in front of the camera. It's about their emotions, natural beauty, and the small details that make them who they are. Wherever you take the photo, the setting is not as important.",
    'The goal is simple: real, natural photos that show who you really are.',
  ],
  'landscapes-cities': [
    "When I'm not taking pictures of people, I like to take pictures of landscapes, nature and quiet places in cities. It's a way to slow down, pay attention to the light, and capture the atmosphere of a place.",
    'Every photo here is just a view or moment that I found interesting.',
  ],
}

const DEFAULT_ADDITIONAL_IDS = [
  'creative-01',
  'creative-02',
  'creative-03',
  'portrait-02',
  'portrait-01',
  'portrait-03',
  'landscape-01',
  'landscape-02',
  'landscape-04',
]

const DEFAULT_CONTENT: PortfolioContent = {
  site: {
    name: SITE.name,
    role: SITE.role,
    location: SITE.location,
    availability: SITE.availability,
    email: CONTACT.email,
    instagramHandle: CONTACT.instagram.handle,
    instagramUrl: CONTACT.instagram.url,
    heroImage: '',
    heroPosition: '50% 50%',
    additionalHeading: 'Additional Work',
    additionalSubtitle:
      'Sports, movement, and candid frames beyond the main portrait series.',
    contactHeadingLead: 'Let’s Create',
    contactHeadingAccent: 'Something Real.',
  },
  about: {
    heading: SITE.name,
    paragraphs: DEFAULT_ABOUT_PARAGRAPHS,
    ctaLabel: 'Get in Touch',
    portraitImage: '',
    portraitPosition: '50% 50%',
    highlights: DEFAULT_ABOUT_HIGHLIGHTS,
  },
  process: {
    heading: 'How We’ll Work Together',
    subtitle:
      'There are two ways to shoot, depending on your pace. You can either plan every detail in advance, or you can just go with the flow and do it spontaneously.',
    ctaLabel: 'Book a Shoot',
    modes: PROCESS_MODES,
  },
  series: FEATURED_SERIES.map((s) => ({ ...s, cover: '' })),
  photos: [],
  additionalPhotoIds: DEFAULT_ADDITIONAL_IDS,
  editorialCopyBySeries: DEFAULT_EDITORIAL_COPY,
  ui: UI_STRINGS.de,
}

const FALLBACK_DRIVE_CONTENT: PortfolioContent = {
  ...DEFAULT_CONTENT,
  site: {
    ...DEFAULT_CONTENT.site,
    heroImage: IMAGES.hero.main,
  },
  about: {
    ...DEFAULT_CONTENT.about,
    portraitImage: IMAGES.sections.milanPortrait,
  },
  series: FEATURED_SERIES,
  photos: PHOTOS,
}

const SANITY_CACHE_KEY = 'milan_sanity_cache_v1'

const SANITY_QUERY = `{
  "siteSettings": *[_type == "siteSettings"][0],
  "aboutSection": *[_type == "aboutSection"][0],
  "processSection": *[_type == "processSection"][0],
  "series": *[_type == "series"] | order(order asc) {
    _id,
    "id": seriesId.current,
    index,
    title,
    titleDe,
    subtitle,
    subtitleDe,
    tag,
    editorialCopy,
    editorialCopyDe,
    cover,
    mono
  },
  "photos": *[_type == "photo"] | order(order asc) {
    _id,
    title,
    alt,
    image,
    mono,
    layoutSize,
    showInAdditional,
    "seriesSlug": series->seriesId.current,
    "seriesTag": series->tag
  }
}`

type SanityPayload = {
  siteSettings?: {
    name?: string
    role?: string
    roleDe?: string
    location?: string
    locationDe?: string
    availability?: string
    availabilityDe?: string
    email?: string
    instagramHandle?: string
    instagramUrl?: string
    heroImage?: SanityImageWithHotspot
    additionalHeading?: string
    additionalHeadingDe?: string
    additionalSubtitle?: string
    additionalSubtitleDe?: string
    contactHeadingLead?: string
    contactHeadingLeadDe?: string
    contactHeadingAccent?: string
    contactHeadingAccentDe?: string
  } | null
  aboutSection?: {
    heading?: string
    paragraphs?: string[]
    paragraphsDe?: string[]
    ctaLabel?: string
    ctaLabelDe?: string
    portrait?: SanityImageWithHotspot
    highlights?: Array<{
      title?: string
      titleDe?: string
      description?: string
      descriptionDe?: string
    }>
  } | null
  processSection?: {
    heading?: string
    headingDe?: string
    subtitle?: string
    subtitleDe?: string
    ctaLabel?: string
    ctaLabelDe?: string
    curated?: {
      label?: string
      labelDe?: string
      caption?: string
      captionDe?: string
      steps?: Array<
        ProcessFlowStep & {
          tagDe?: string
          titleDe?: string
          descriptionDe?: string
        }
      >
    }
    spontaneous?: {
      label?: string
      labelDe?: string
      caption?: string
      captionDe?: string
      steps?: Array<
        ProcessFlowStep & {
          tagDe?: string
          titleDe?: string
          descriptionDe?: string
        }
      >
    }
  } | null
  series?: Array<{
    _id: string
    id?: string
    index?: string
    title?: string
    titleDe?: string
    subtitle?: string
    subtitleDe?: string
    tag?: string
    editorialCopy?: string[]
    editorialCopyDe?: string[]
    cover?: SanityImageWithHotspot
    mono?: boolean
  }>
  photos?: Array<{
    _id: string
    title?: string
    alt?: string
    image?: SanityImageWithHotspot
    mono?: boolean
    layoutSize?: PhotoLayoutSize
    showInAdditional?: boolean
    seriesSlug?: string
    seriesTag?: string
  }>
}

const PortfolioContentContext = createContext<PortfolioContent>(DEFAULT_CONTENT)

function baseForLang(lang: Language, useDriveFallback = false): PortfolioContent {
  const base = useDriveFallback ? FALLBACK_DRIVE_CONTENT : DEFAULT_CONTENT
  if (lang === 'en') {
    return { ...base, ui: UI_STRINGS.en }
  }
  const deEditorial: Record<string, readonly string[]> = {
    ...base.editorialCopyBySeries,
  }
  for (const [k, v] of Object.entries(GERMAN_DEFAULTS.series)) {
    deEditorial[k] = v.editorialCopy
  }
  return {
    ...base,
    site: {
      ...base.site,
      ...GERMAN_DEFAULTS.site,
    },
    about: {
      ...base.about,
      ...GERMAN_DEFAULTS.about,
    },
    process: {
      ...base.process,
      ...GERMAN_DEFAULTS.process,
    },
    series: base.series.map((item) => {
      const de = GERMAN_DEFAULTS.series[item.id]
      return de ? { ...item, title: de.title, subtitle: de.subtitle } : item
    }),
    editorialCopyBySeries: deEditorial,
    ui: UI_STRINGS.de,
  }
}

function mapSanityPayload(
  prev: PortfolioContent,
  data: SanityPayload,
  lang: Language,
): PortfolioContent {
  const s = data.siteSettings
  const a = data.aboutSection
  const p = data.processSection
  const isDe = lang === 'de'

  const mappedPhotos: GalleryPhoto[] = (data.photos ?? [])
    .filter((item) => item.image?.asset?._ref)
    .map((item) => ({
      id: item._id,
      src: buildSanityImageUrl(item.image!, 1400, 82),
      srcSet: buildSanitySrcSet(item.image!, [360, 640, 1080, 1600], 80),
      thumb: buildSanityImageUrl(item.image!, 420, 76),
      alt: item.alt || item.title || 'Photography frame',
      title: item.title || 'Untitled',
      seriesTag: item.seriesTag || '#Portfolio',
      category: item.seriesSlug || 'portraits',
      position: hotspotToObjectPosition(item.image?.hotspot),
      mono: Boolean(item.mono),
      layoutSize: item.layoutSize ?? 'auto',
    }))

  const mappedSeries: FeaturedSeries[] = (data.series ?? [])
    .filter((item) => item.id && item.cover?.asset?._ref)
    .map((item, idx) => {
      const sid = item.id!
      const deSeries = GERMAN_DEFAULTS.series[sid]
      const matchingIds = mappedPhotos
        .filter((ph) => ph.category === sid)
        .map((ph) => ph.id)
      return {
        id: sid,
        index: item.index || String(idx + 1).padStart(2, '0'),
        title:
          (isDe ? item.titleDe || deSeries?.title : item.title) ||
          sid.toUpperCase(),
        tag: item.tag || `#${sid}`,
        subtitle:
          (isDe ? item.subtitleDe || deSeries?.subtitle : item.subtitle) || '',
        cover: buildSanityImageUrl(item.cover!, 1400, 80),
        coverSrcSet: buildSanitySrcSet(item.cover!, [640, 1080, 1600], 80),
        position: hotspotToObjectPosition(item.cover?.hotspot),
        mono: Boolean(item.mono),
        photoIds: matchingIds,
      }
    })

  const nextEditorialCopy: Record<string, readonly string[]> = {
    ...prev.editorialCopyBySeries,
  }
  for (const item of data.series ?? []) {
    if (!item.id) continue
    if (isDe) {
      if (item.editorialCopyDe && item.editorialCopyDe.length > 0) {
        nextEditorialCopy[item.id] = item.editorialCopyDe
      } else if (GERMAN_DEFAULTS.series[item.id]) {
        nextEditorialCopy[item.id] = GERMAN_DEFAULTS.series[item.id].editorialCopy
      }
    } else if (item.editorialCopy && item.editorialCopy.length > 0) {
      nextEditorialCopy[item.id] = item.editorialCopy
    }
  }

  const additionalIds = (data.photos ?? [])
    .filter((item) => item.showInAdditional && item.image?.asset?._ref)
    .map((item) => item._id)

  const mapMode = (
    raw:
      | NonNullable<SanityPayload['processSection']>['curated']
      | undefined,
    fallbackMode: PortfolioContent['process']['modes'][number],
  ) => {
    if (!raw?.steps || raw.steps.length !== 3) return fallbackMode
    return {
      id: fallbackMode.id,
      label: (isDe ? raw.labelDe : raw.label) || fallbackMode.label,
      caption: (isDe ? raw.captionDe : raw.caption) || fallbackMode.caption,
      steps: raw.steps.map((st, i) => ({
        number: st.number || fallbackMode.steps[i]?.number || `0${i + 1}`,
        tag:
          (isDe ? st.tagDe || fallbackMode.steps[i]?.tag : st.tag) ||
          fallbackMode.steps[i]?.tag ||
          '',
        title:
          (isDe ? st.titleDe || fallbackMode.steps[i]?.title : st.title) ||
          fallbackMode.steps[i]?.title ||
          '',
        description:
          (isDe
            ? st.descriptionDe || fallbackMode.steps[i]?.description
            : st.description) ||
          fallbackMode.steps[i]?.description ||
          '',
      })) as unknown as readonly [
        ProcessFlowStep,
        ProcessFlowStep,
        ProcessFlowStep,
      ],
    }
  }

  const nextCurated = mapMode(p?.curated, prev.process.modes[0])
  const nextSpontaneous = mapMode(p?.spontaneous, prev.process.modes[1])

  return {
    site: {
      name: s?.name || prev.site.name,
      role: (isDe ? s?.roleDe : s?.role) || prev.site.role,
      location: (isDe ? s?.locationDe : s?.location) || prev.site.location,
      availability:
        (isDe ? s?.availabilityDe : s?.availability) || prev.site.availability,
      email: s?.email || prev.site.email,
      instagramHandle: s?.instagramHandle || prev.site.instagramHandle,
      instagramUrl: s?.instagramUrl || prev.site.instagramUrl,
      heroImage: s?.heroImage?.asset?._ref
        ? buildSanityImageUrl(s.heroImage, 1400, 82)
        : prev.site.heroImage,
      heroSrcSet: s?.heroImage?.asset?._ref
        ? buildSanitySrcSet(s.heroImage, [640, 1080, 1600, 2000], 82)
        : prev.site.heroSrcSet,
      heroPosition: s?.heroImage?.hotspot
        ? hotspotToObjectPosition(s.heroImage.hotspot)
        : prev.site.heroPosition,
      additionalHeading:
        (isDe ? s?.additionalHeadingDe : s?.additionalHeading) ||
        prev.site.additionalHeading,
      additionalSubtitle:
        (isDe ? s?.additionalSubtitleDe : s?.additionalSubtitle) ||
        prev.site.additionalSubtitle,
      contactHeadingLead:
        (isDe ? s?.contactHeadingLeadDe : s?.contactHeadingLead) ||
        prev.site.contactHeadingLead,
      contactHeadingAccent:
        (isDe ? s?.contactHeadingAccentDe : s?.contactHeadingAccent) ||
        prev.site.contactHeadingAccent,
    },
    about: {
      heading: a?.heading || prev.about.heading,
      paragraphs: isDe
        ? a?.paragraphsDe && a.paragraphsDe.length > 0
          ? a.paragraphsDe
          : prev.about.paragraphs
        : a?.paragraphs && a.paragraphs.length > 0
          ? a.paragraphs
          : prev.about.paragraphs,
      ctaLabel: (isDe ? a?.ctaLabelDe : a?.ctaLabel) || prev.about.ctaLabel,
      portraitImage: a?.portrait?.asset?._ref
        ? buildSanityImageUrl(a.portrait, 900, 80)
        : prev.about.portraitImage,
      portraitSrcSet: a?.portrait?.asset?._ref
        ? buildSanitySrcSet(a.portrait, [480, 800, 1200], 80)
        : prev.about.portraitSrcSet,
      portraitPosition: a?.portrait?.hotspot
        ? hotspotToObjectPosition(a.portrait.hotspot)
        : prev.about.portraitPosition,
      highlights:
        a?.highlights && a.highlights.length > 0
          ? a.highlights.map((h, i) => ({
              title:
                (isDe
                  ? h.titleDe || prev.about.highlights[i]?.title
                  : h.title) ||
                prev.about.highlights[i]?.title ||
                '',
              description:
                (isDe
                  ? h.descriptionDe || prev.about.highlights[i]?.description
                  : h.description) ||
                prev.about.highlights[i]?.description ||
                '',
            }))
          : prev.about.highlights,
    },
    process: {
      heading: (isDe ? p?.headingDe : p?.heading) || prev.process.heading,
      subtitle: (isDe ? p?.subtitleDe : p?.subtitle) || prev.process.subtitle,
      ctaLabel: (isDe ? p?.ctaLabelDe : p?.ctaLabel) || prev.process.ctaLabel,
      modes: [nextCurated, nextSpontaneous],
    },
    series: mappedSeries.length > 0 ? mappedSeries : prev.series,
    photos: mappedPhotos.length > 0 ? mappedPhotos : prev.photos,
    additionalPhotoIds:
      additionalIds.length > 0 ? additionalIds : prev.additionalPhotoIds,
    editorialCopyBySeries: nextEditorialCopy,
    ui: UI_STRINGS[lang],
  }
}

function readCachedPayload(): SanityPayload | null {
  if (typeof window === 'undefined' || isVisualEditingEnabled) {
    return null
  }
  try {
    const raw = window.localStorage.getItem(SANITY_CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SanityPayload
  } catch {
    return null
  }
}

export function PortfolioContentProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage()
  const [rawPayload, setRawPayload] = useState<SanityPayload | null>(readCachedPayload)
  const [failed, setFailed] = useState(false)

  const loadContent = useCallback(async () => {
    try {
      const data = await sanityClient.fetch<SanityPayload>(SANITY_QUERY)
      if (!data) return
      if (typeof window !== 'undefined' && !isVisualEditingEnabled) {
        try {
          window.localStorage.setItem(SANITY_CACHE_KEY, JSON.stringify(data))
        } catch {
          // ignore quota errors
        }
      }
      setRawPayload(data)
      setFailed(false)
    } catch (err) {
      // При недоступности сети или пустом проекте остаются локальные данные
      console.warn('Sanity fetch skipped, using local content:', err)
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    void loadContent()
  }, [loadContent])

  const content = useMemo(() => {
    const base = baseForLang(lang, failed && !rawPayload)
    if (!rawPayload) return base
    return mapSanityPayload(base, rawPayload, lang)
  }, [lang, rawPayload, failed])

  return (
    <PortfolioContentContext.Provider value={{ ...content, refreshContent: loadContent }}>
      {children}
    </PortfolioContentContext.Provider>
  )
}

export function usePortfolioContent() {
  return useContext(PortfolioContentContext)
}
