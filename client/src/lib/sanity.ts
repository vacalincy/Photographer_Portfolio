import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'

export const SANITY_PROJECT_ID = 'asnf4drn'
export const SANITY_DATASET = 'production'

export const isVisualEditingEnabled =
  typeof window !== 'undefined' &&
  (window.self !== window.top ||
    new URLSearchParams(window.location.search).has('sanity-preview'))

export const sanityClient = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: '2025-01-01',
  useCdn: false,
  perspective: 'published',
  stega: {
    enabled: isVisualEditingEnabled,
    studioUrl: 'https://milan-portfolio.sanity.studio',
  },
})

const builder = createImageUrlBuilder(sanityClient)
type SanityImageInput = Parameters<typeof builder.image>[0]

export type SanityImageWithHotspot = {
  asset?: { _ref?: string }
  hotspot?: { x?: number; y?: number }
}

export function buildSanityImageUrl(
  source: SanityImageInput,
  width: number,
  quality = 80,
): string {
  return builder
    .image(source)
    .width(width)
    .quality(quality)
    .auto('format')
    .url()
}

export function buildSanitySrcSet(
  source: SanityImageInput,
  widths: readonly number[] = [480, 900, 1400, 1800],
  quality = 80,
): string {
  return widths
    .map((w) => `${buildSanityImageUrl(source, w, quality)} ${w}w`)
    .join(', ')
}

export function hotspotToObjectPosition(
  hotspot?: { x?: number; y?: number } | null,
  fallback = '50% 50%',
): string {
  if (!hotspot || typeof hotspot.x !== 'number' || typeof hotspot.y !== 'number') {
    return fallback
  }
  const x = Math.round(Math.min(1, Math.max(0, hotspot.x)) * 100)
  const y = Math.round(Math.min(1, Math.max(0, hotspot.y)) * 100)
  return `${x}% ${y}%`
}
