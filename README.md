<div align="center">

![Milan Cvijetić Banner](client/public/images/banner.svg)

<p align="center">
  <img src="https://img.shields.io/badge/-React_18-black?style=for-the-badge&logoColor=white&logo=react&color=61DAFB" alt="react" />
  <img src="https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=3178C6" alt="typescript" />
  <img src="https://img.shields.io/badge/-Vite_6-black?style=for-the-badge&logoColor=white&logo=vite&color=646CFF" alt="vite" />
  <img src="https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4" alt="tailwind" />
  <img src="https://img.shields.io/badge/-Framer_Motion-black?style=for-the-badge&logoColor=white&logo=framer&color=0055FF" alt="framer-motion" />
  <img src="https://img.shields.io/badge/-Sanity_CMS-black?style=for-the-badge&logoColor=white&logo=sanity&color=F03E2F" alt="sanity" />
  <img src="https://img.shields.io/badge/-Cloudflare_Pages-black?style=for-the-badge&logoColor=white&logo=cloudflarepages&color=F38020" alt="cloudflare-pages" />
  <img src="https://img.shields.io/badge/-All_Rights_Reserved-black?style=for-the-badge&logoColor=white&color=red" alt="license" />
</p>

[![Milan Cvijetić Live Preview](client/public/images/milan-live-card.svg)](https://photographer-portfolio-btp.pages.dev/)

</div>

---

## 📋 Table of Contents

1. [About the Project](#about-the-project)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Technical Highlights](#technical-highlights)
5. [Project Structure](#project-structure)
6. [Privacy & Security](#privacy--security)
7. [License](#license)

---

## About the Project

**Milan Cvijetić — Photography Portfolio** is a bespoke editorial portfolio website built for Linz-based portrait and concept photographer Milan Cvijetić (`@snapshotsbymilan`).

Designed around calm dark minimalism (`#0D0D0D`), atmospheric blurred backdrops, and tactile motion, the site puts photography first while giving the photographer complete self-service control over copy, galleries, image framing, and layout sizing through a dedicated Sanity Studio CMS.

---

## Features

### 🖼️ Editorial Galleries & 3D Lightbox

- **3 Curated Series:** *Portraits*, *Creative Portraits*, and *Landscapes, Nature & Cities* with alternating editorial row grids (`full-wide`, `two-vertical`, `three-columns`, `centered-feature`, `two-wide`).
- **3D Coverflow Lightbox:** Infinite circular carousel with 1:1 mouse/touch drag, wheel scrolling, keyboard navigation, and native aspect-ratio inspection.
- **Additional Work:** 3-column counter-moving parallax showcase on both mobile and desktop.

### 🌍 Automatic Bilingual Experience (DE / EN)

- **Browser Language Detection:** Automatically opens in **German (`DE`)** by default (or **English (`EN`)** when the visitor's system/browser is English).
- **Instant Switcher:** Glass sidebar `DE | EN` toggle persisted in `localStorage`, translating every section, form label, navigation item, and series copy with zero reload.

### 🛠️ Self-Service Sanity Studio CMS

- **Visual Editor (Presentation):** Click-to-edit live site preview directly inside Sanity Studio.
- **Drag & Drop Order & Sizes:** Custom visual board (`PhotoOrderBoard`) to drag-and-drop gallery order and choose each photo's layout size (`Full Width`, `Large Centered`, `Half`, `3 in a Row`).
- **Smart Image Framing:** Focal-point hotspot selector and per-photo Black & White (`mono`) toggle, delivered as automatic WebP/AVIF via Sanity CDN.

### ✉️ Direct Contact Pipeline

- Multi-channel inquiry form (`Email`, `Phone / SMS`, `WhatsApp`, `Telegram`, `Signal`, `Instagram`) with inline validation, honeypot spam protection, and serverless key resolution via Cloudflare Pages Functions (`/api/contact`).

### ⚡ Performance & Mobile Polish

- **99 / 100 Lighthouse Performance**, **100 / 100 Accessibility**, **100 / 100 SEO**.
- Responsive `srcSet` delivery (`360w`–`2000w` WebP), `localStorage` content caching, non-blocking font loading, and scroll-center step tracking on mobile.

---

## Tech Stack

### Frontend
- **React 18** & **TypeScript**
- **Vite 6**
- **Tailwind CSS**
- **Framer Motion**

### CMS & Media
- **Sanity v3 Studio** (`@sanity/client`, `@sanity/image-url`, `@sanity/visual-editing`)
- **Custom Studio Plugins:** `PhotoOrderBoard` & `LiveSitePreview`

### Hosting & Serverless
- **Cloudflare Pages** & **Cloudflare Pages Functions** (`/functions/api/contact.ts`)
- **Web3Forms** inquiry delivery

### Design & Typography
- **Source Serif 4**, **Inter**, and **Raleway**

---

## Technical Highlights

### 1. Scroll-Synchronized `AmbientBackdrop`
Fixed multi-layer blurred backdrop (`blur(56px)`, `smoothstep` scroll interpolation) that dynamically re-scans `[data-ambient-zone]` elements via `MutationObserver` as Sanity assets load, smoothly blending section tones without layout shifts.

### 2. Custom `PhotoOrderBoard` in Sanity Studio
Built directly with Sanity's authenticated `useClient`, allowing the photographer to drag-and-drop photo order and switch per-photo editorial grid sizes (`full-wide`, `two-vertical`, `three-columns`, etc.) in one visual view without writing code.

### 3. Zero-Double-Fetch Responsive WebP Pipeline
Eliminates redundant fallback downloads on initial mount, caches Sanity queries in `localStorage`, and serves tailored `srcSet` breakpoints (`360w`–`2000w`) with `preconnect` hints to `cdn.sanity.io`.

---

<div align="center">

[![Milan Cvijetić Live Preview](client/public/images/milan-live-card.svg)](https://photographer-portfolio-btp.pages.dev/)

</div>

---

## Project Structure

```
Milan_Portfolio/
├── client/                             # React 18 + TypeScript + Vite Frontend
│   ├── functions/api/contact.ts        # Cloudflare Pages Function (/api/contact)
│   ├── api/contact.ts                  # Vercel serverless fallback (/api/contact)
│   ├── public/_headers                 # Security headers (CSP, nosniff, Referrer-Policy)
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/                 # Navbar (glass drawer + DE/EN), Footer
│   │   │   ├── sections/               # Hero, About, ProjectsStack, Process, ParallaxColumns, CategoryGalleryPage, SeriesLightbox, Contact
│   │   │   └── ui/                     # AmbientBackdrop, SplitText, LongExposureCursor
│   │   ├── constants/                  # i18n (DE/EN), motion, portfolio, process, site
│   │   ├── hooks/                      # useLanguage, usePortfolioContent, useContactForm
│   │   └── lib/sanity.ts               # Sanity client, responsive srcSet & hotspot helpers
│   └── vite.config.ts                  # Vite bundler configuration
├── studio/                             # Sanity v3 Studio CMS
│   ├── components/                     # PhotoOrderBoard (Drag & Drop), LiveSitePreview
│   ├── schemaTypes/                    # siteSettings, aboutSection, processSection, series, photo
│   └── sanity.config.ts                # Studio structure, Visual Editor & category folders
├── LICENSE                             # Proprietary / All Rights Reserved Notice
└── README.md
```

---

## Privacy & Security

- **HTTP Security Headers:** Enforced via `_headers` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy: frame-ancestors` scoped to Sanity Studio).
- **Spam & Bot Protection:** Invisible honeypot field and client/server validation on contact submissions.
- **Secret Isolation:** API keys (`WEB3FORMS_KEY`) stored strictly in hosting environment variables, never exposed in repository code.

---

## License

Copyright © 2026 Alina Bezsonova. All rights reserved.

This repository and all associated source code, design assets, and documentation are **proprietary**. No part of this project may be copied, modified, distributed, reproduced, or used in any form without prior written permission from the author.
