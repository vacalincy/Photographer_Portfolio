import { useEffect, useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import ProjectsStack from '@/components/sections/ProjectsStack'
import About from '@/components/sections/About'
import ParallaxColumns from '@/components/sections/ParallaxColumns'
import Process from '@/components/sections/Process'
import Contact from '@/components/sections/Contact'
import CategoryGalleryPage from '@/components/sections/CategoryGalleryPage'
import SeriesLightbox from '@/components/sections/SeriesLightbox'
import LongExposureCursor from '@/components/ui/LongExposureCursor'
import AmbientBackdrop from '@/components/ui/AmbientBackdrop'
import { SECTION_IDS } from '@/constants'
import { PortfolioContentProvider, usePortfolioContent } from '@/hooks/usePortfolioContent'
import { LanguageProvider } from '@/hooks/useLanguage'
import { isVisualEditingEnabled } from '@/lib/sanity'
import type { GalleryPhoto, SeriesId } from '@/types'
import { scrollToSection } from '@/utils'

type LightboxState = {
  open: boolean
  photos: GalleryPhoto[]
  index: number
  title: string
}

function PortfolioShell() {
  const { series, photos, refreshContent } = usePortfolioContent()
  const [activeSeriesId, setActiveSeriesId] = useState<SeriesId | null>(null)
  const [lightbox, setLightbox] = useState<LightboxState>({
    open: false,
    photos,
    index: 0,
    title: 'Portfolio',
  })

  useEffect(() => {
    if (!isVisualEditingEnabled) return
    let cleanup: (() => void) | undefined
    let cancelled = false
    import('@sanity/visual-editing').then(({ enableVisualEditing }) => {
      if (cancelled) return
      cleanup = enableVisualEditing({
        refresh: () => (refreshContent ? refreshContent() : false),
      })
    })
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [refreshContent])

  // Синхронизация с кнопкой «Назад» в браузере
  useEffect(() => {
    const syncFromHash = () => {
      const match = window.location.hash.match(/^#\/series\/([a-z0-9-]+)$/)
      if (match) {
        const found = series.find((s) => s.id === match[1])
        setActiveSeriesId(found ? found.id : null)
      } else {
        setActiveSeriesId(null)
      }
    }
    syncFromHash()
    window.addEventListener('popstate', syncFromHash)
    return () => window.removeEventListener('popstate', syncFromHash)
  }, [series])

  const openSeriesPage = (seriesId: SeriesId) => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setActiveSeriesId(seriesId)
    window.history.pushState({ seriesId }, '', `#/series/${seriesId}`)
  }

  const closeSeriesPage = (scrollToId?: string) => {
    setActiveSeriesId(null)
    if (window.location.hash.startsWith('#/series/')) {
      window.history.pushState({}, '', window.location.pathname)
    }
    if (scrollToId) {
      requestAnimationFrame(() => {
        scrollToSection(scrollToId)
      })
    }
  }

  const openLightbox = (nextPhotos: GalleryPhoto[], index: number, title: string) => {
    setLightbox({ open: true, photos: nextPhotos, index, title })
  }

  const activeSeries = activeSeriesId
    ? series.find((s) => s.id === activeSeriesId) ?? null
    : null

  const activeSeriesPhotos = activeSeries
    ? activeSeries.photoIds
        .map((id) => photos.find((p) => p.id === id))
        .filter((p): p is GalleryPhoto => p !== undefined)
    : []

  return (
    <div className="relative min-h-screen bg-canvas text-paper">
      <AmbientBackdrop routeKey={activeSeriesId ?? 'home'} />

      <a
        href={`#${SECTION_IDS.projects}`}
        className="eyebrow sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to projects
      </a>

      <Navbar
        activeSeriesId={activeSeriesId}
        onNavigateSection={(id) => closeSeriesPage(id)}
        onOpenSeries={(seriesId) => openSeriesPage(seriesId)}
      />

      <main className="relative z-10">
        {activeSeries ? (
          <CategoryGalleryPage
            series={activeSeries}
            photos={activeSeriesPhotos}
            onBack={() => closeSeriesPage(SECTION_IDS.projects)}
            onOpenLightbox={openLightbox}
          />
        ) : (
          <>
            <Hero />
            <About />
            <ProjectsStack onOpenSeries={(s) => openSeriesPage(s.id)} />
            <Process />
            <ParallaxColumns onOpenPhoto={openLightbox} />
            <Contact />
          </>
        )}
      </main>

      <div className="relative z-10">
        <Footer onNavigateSection={(id) => closeSeriesPage(id)} />
      </div>

      <SeriesLightbox
        isOpen={lightbox.open}
        photos={lightbox.photos}
        initialIndex={lightbox.index}
        title={lightbox.title}
        onClose={() => setLightbox((prev) => ({ ...prev, open: false }))}
      />

      <LongExposureCursor />
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <PortfolioContentProvider>
        <PortfolioShell />
      </PortfolioContentProvider>
    </LanguageProvider>
  )
}
