import { useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import ProjectsStack from '@/components/sections/ProjectsStack'
import About from '@/components/sections/About'
import ParallaxColumns from '@/components/sections/ParallaxColumns'
import Process from '@/components/sections/Process'
import Contact from '@/components/sections/Contact'
import SeriesLightbox from '@/components/sections/SeriesLightbox'
import LongExposureCursor from '@/components/ui/LongExposureCursor'
import { PHOTOS, SECTION_IDS } from '@/constants'
import type { GalleryPhoto } from '@/types'

type LightboxState = {
  open: boolean
  photos: GalleryPhoto[]
  index: number
  title: string
}

export default function App() {
  const [lightbox, setLightbox] = useState<LightboxState>({
    open: false,
    photos: PHOTOS,
    index: 0,
    title: 'Portfolio',
  })

  const openLightbox = (photos: GalleryPhoto[], index: number, title: string) => {
    setLightbox({ open: true, photos, index, title })
  }

  return (
    <div className="min-h-screen bg-canvas text-paper">
      <a
        href={`#${SECTION_IDS.projects}`}
        className="eyebrow sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to projects
      </a>

      <Navbar />

      <main>
        <Hero />
        <ProjectsStack onOpenSeries={openLightbox} />
        <About />
        <ParallaxColumns onOpenPhoto={openLightbox} />
        <Process />
        <Contact />
      </main>

      <Footer />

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
