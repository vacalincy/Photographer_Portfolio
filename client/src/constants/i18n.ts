import type { Language } from '@/hooks/useLanguage'
import type { ProcessModeId } from './process'

export type UiStrings = {
  nav: {
    menu: string
    closeMenu: string
    home: string
    about: string
    projects: string
    additional: string
    process: string
    contact: string
    galleries: string
    quickContact: string
    language: string
  }
  hero: {
    scroll: string
  }
  additional: {
    view: string
  }
  gallery: {
    back: string
    scroll: string
  }
  lightbox: {
    close: string
    prev: string
    next: string
    hint: string
  }
  contact: {
    panelHeadingLead: string
    panelHeadingAccent: string
    panelSubtitle: string
    bullets: readonly [string, string, string]
    directChannels: string
    copy: string
    copied: string
    nameLabel: string
    namePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    channelLabel: string
    detailPlaceholderByMethod: Record<string, string>
    detailLabelByMethod: Record<string, string>
    messageLabel: string
    messagePlaceholder: string
    submit: string
    sending: string
    sent: string
    errorFallback: string
    validationName: string
    validationEmail: string
    validationDetail: string
    validationMessage: string
  }
  footer: {
    navigate: string
    connect: string
    rights: string
    locationNote: string
  }
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    nav: {
      menu: 'Menu',
      closeMenu: 'Close menu',
      home: 'Home',
      about: 'About',
      projects: 'Series',
      additional: 'Additional',
      process: 'Process',
      contact: 'Contact',
      galleries: 'Galleries',
      quickContact: 'Quick Contact',
      language: 'Language',
    },
    hero: {
      scroll: 'Scroll',
    },
    additional: {
      view: 'View →',
    },
    gallery: {
      back: 'Back',
      scroll: 'Scroll',
    },
    lightbox: {
      close: 'Close lightbox',
      prev: 'Previous photo',
      next: 'Next photo',
      hint: 'Drag, scroll, or use ← → keys',
    },
    contact: {
      panelHeadingLead: 'Have an idea?',
      panelHeadingAccent: 'Tell me.',
      panelSubtitle:
        'Share the mood, visual references or timing you have in mind, whether you want a planned creative concept or a spontaneous portrait session.',
      bullets: [
        'Base: Linz, Austria (available for travel by arrangement)',
        'Pricing & format discussed personally, curated or spontaneous',
        '100% personal reply directly from me, no automated lists',
      ],
      directChannels: 'Direct Channels',
      copy: 'Copy',
      copied: 'Copied',
      nameLabel: 'Your Name *',
      namePlaceholder: 'Your name',
      emailLabel: 'Email *',
      emailPlaceholder: 'you@example.com',
      channelLabel: 'Preferred Reply Channel',
      detailLabelByMethod: {
        'Phone / SMS': 'Phone Number *',
        WhatsApp: 'WhatsApp Handle or Number *',
        Telegram: 'Telegram Username *',
        Signal: 'Signal Handle or Number *',
        Instagram: 'Instagram Handle *',
      },
      detailPlaceholderByMethod: {
        'Phone / SMS': '+43 660 000 0000',
        WhatsApp: '+43 660 000 0000',
        Telegram: '@username',
        Signal: '+43 660 000 0000',
        Instagram: '@yourhandle',
      },
      messageLabel: 'Shoot Details *',
      messagePlaceholder:
        'Tell me about the concept, vibe, location, or preferred dates...',
      submit: 'Send Inquiry',
      sending: 'Sending...',
      sent: 'Thank you! Your inquiry has been sent — I will reply personally soon.',
      errorFallback: 'Could not send right now. Please write directly to',
      validationName: 'Please enter your name.',
      validationEmail: 'Please enter a valid email address.',
      validationDetail: 'Please enter your contact detail.',
      validationMessage: 'Please tell me a bit about your shoot idea.',
    },
    footer: {
      navigate: 'Navigate',
      connect: 'Connect',
      rights: 'All rights reserved.',
      locationNote: 'Linz, Austria',
    },
  },
  de: {
    nav: {
      menu: 'Menü',
      closeMenu: 'Menü schließen',
      home: 'Start',
      about: 'Über mich',
      projects: 'Serien',
      additional: 'Weitere Arbeiten',
      process: 'Ablauf',
      contact: 'Kontakt',
      galleries: 'Galerien',
      quickContact: 'Direktkontakt',
      language: 'Sprache',
    },
    hero: {
      scroll: 'Scrollen',
    },
    additional: {
      view: 'Ansehen →',
    },
    gallery: {
      back: 'Zurück',
      scroll: 'Scrollen',
    },
    lightbox: {
      close: 'Galerie schließen',
      prev: 'Vorheriges Foto',
      next: 'Nächstes Foto',
      hint: 'Ziehen, scrollen oder ← → Tasten nutzen',
    },
    contact: {
      panelHeadingLead: 'Du hast eine Idee?',
      panelHeadingAccent: 'Erzähl sie mir.',
      panelSubtitle:
        'Teile mir die Stimmung, visuelle Referenzen oder deinen Wunschtermin mit – egal ob geplantes Kreativkonzept oder spontanes Porträt-Shooting.',
      bullets: [
        'Standort: Linz, Österreich (Reisen nach Absprache möglich)',
        'Preise & Format persönlich besprochen – geplant oder spontan',
        '100 % persönliche Antwort direkt von mir, keine automatischen Listen',
      ],
      directChannels: 'Direkte Kanäle',
      copy: 'Kopieren',
      copied: 'Kopiert',
      nameLabel: 'Dein Name *',
      namePlaceholder: 'Dein Name',
      emailLabel: 'E-Mail *',
      emailPlaceholder: 'du@beispiel.at',
      channelLabel: 'Bevorzugter Kontaktweg',
      detailLabelByMethod: {
        'Phone / SMS': 'Telefonnummer *',
        WhatsApp: 'WhatsApp-Nummer *',
        Telegram: 'Telegram-Benutzername *',
        Signal: 'Signal-Nummer oder Name *',
        Instagram: 'Instagram-Name *',
      },
      detailPlaceholderByMethod: {
        'Phone / SMS': '+43 660 000 0000',
        WhatsApp: '+43 660 000 0000',
        Telegram: '@benutzername',
        Signal: '+43 660 000 0000',
        Instagram: '@deinname',
      },
      messageLabel: 'Details zum Shooting *',
      messagePlaceholder:
        'Erzähl mir kurz von deiner Idee, Stimmung, Location oder Wunschtermin...',
      submit: 'Anfrage senden',
      sending: 'Wird gesendet...',
      sent: 'Vielen Dank! Deine Anfrage wurde gesendet – ich melde mich bald persönlich.',
      errorFallback: 'Senden gerade nicht möglich. Bitte schreibe direkt an',
      validationName: 'Bitte gib deinen Namen ein.',
      validationEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
      validationDetail: 'Bitte gib deine Kontaktdaten ein.',
      validationMessage: 'Bitte beschreibe kurz deine Idee für das Shooting.',
    },
    footer: {
      navigate: 'Navigation',
      connect: 'Kontakt',
      rights: 'Alle Rechte vorbehalten.',
      locationNote: 'Linz, Österreich',
    },
  },
}

export const GERMAN_DEFAULTS = {
  site: {
    role: 'Porträt- & Konzeptfotograf',
    location: 'Linz, Österreich',
    availability: 'Für Reisen nach Absprache verfügbar',
    additionalHeading: 'Weitere Arbeiten',
    additionalSubtitle:
      'Sport, Bewegung und authentische Momente abseits der Hauptserien.',
    contactHeadingLead: 'Erschaffen wir',
    contactHeadingAccent: 'etwas Echtes.',
  },
  about: {
    heading: 'Milan Cvijetić',
    paragraphs: [
      'Ich bin ein slowenischer Porträtfotograf mit Sitz in Linz, Österreich. Für mich hat gute Porträtfotografie nichts mit steifen Posen zu tun – sie zeigt, wer du wirklich bist, wenn du dich wohlfühlst.',
      'Deshalb treffe ich mich vor dem Shooting gern persönlich: So lerne ich kennen, was dich inspiriert, und kann das Shooting genau auf deine Persönlichkeit abstimmen. Ob bis ins Detail geplant oder ganz spontan – ich bringe ruhige Energie, Verlässlichkeit und Respekt für deine Zeit mit.',
    ] as const,
    ctaLabel: 'Kontakt aufnehmen',
    highlights: [
      {
        title: 'Linz & Reisen',
        description:
          'Ansässig in Linz, Österreich – nach Absprache auch für Shootings unterwegs verfügbar.',
      },
      {
        title: 'Porträtfotografie',
        description:
          'Porträts mit Fokus auf Individualität, Persönlichkeit und echten Ausdruck. Von natürlich bis kreativ inszeniert.',
      },
      {
        title: 'Persönlicher Ansatz',
        description:
          'Jedes Shooting beginnt mit deinen Ideen – geplant oder spontan, entspannt und ganz auf dich abgestimmt.',
      },
      {
        title: 'Individuelle Preise',
        description:
          'Keine starren Pakete. Jedes Shooting, der Zeitplan und eventuelle Reisen werden persönlich besprochen.',
      },
    ] as const,
  },
  process: {
    heading: 'So arbeiten wir zusammen',
    subtitle:
      'Es gibt zwei Wege zum Shooting – je nach deinem Tempo. Entweder planen wir jedes Detail im Voraus, oder wir lassen uns treiben und fotografieren spontan.',
    ctaLabel: 'Shooting anfragen',
    modes: [
      {
        id: 'сurated' as ProcessModeId,
        label: 'Geplantes Shooting',
        caption: 'Ideal für kreative Porträts, Editorial-Ideen & erste Shootings',
        steps: [
          {
            number: '01',
            tag: 'Erster Schritt',
            title: 'Idee & Stil teilen',
            description:
              'Schreib mir kurz, welche Stimmung, welchen Stil oder welche Idee du im Kopf hast. Auch wenn es nur ein erstes Gefühl ist – wir sprechen darüber und formen gemeinsam dein Shooting.',
          },
          {
            number: '02',
            tag: 'Vor dem Shooting',
            title: 'Treffen & Bildideen',
            description:
              'Vor dem Shooting treffen wir uns persönlich und schauen gemeinsam visuelle Referenzen an. So lernen wir uns kennen und stimmen die Stimmung ab, bevor die Kamera überhaupt angeht.',
          },
          {
            number: '03',
            tag: 'Shooting-Tag',
            title: 'Ankommen & Fotografieren',
            description:
              'Sobald das Datum steht, treffen wir uns und legen los. Kein Druck, keine steifen Posen – nur klare Anleitung, angenehme Energie und echte Momente.',
          },
        ] as const,
      },
      {
        id: 'spontaneous' as ProcessModeId,
        label: 'Spontan',
        caption: 'Ideal für natürliche Porträts, Outdoor-Sessions & lockere Tage',
        steps: [
          {
            number: '01',
            tag: 'Erster Schritt',
            title: 'Kurze Nachricht',
            description:
              'Schick mir einfach eine kurze Nachricht über dein Lieblings-Netzwerk mit einem Wunschtag und der ungefähren Stimmung – ganz ohne langes Konzept.',
          },
          {
            number: '02',
            tag: 'Treffpunkt',
            title: 'Licht & Location wählen',
            description:
              'Wir suchen eine schöne Location in Linz aus – einen ruhigen Spaziergang, ein Café oder gutes Abendlicht – und bleiben flexibel für das, was der Tag bringt.',
          },
          {
            number: '03',
            tag: 'Shooting-Tag',
            title: 'Mit dem Flow gehen',
            description:
              'Wir laufen los, unterhalten uns und fotografieren unterwegs. Authentische, ehrliche Aufnahmen entstehen ganz von selbst.',
          },
        ] as const,
      },
    ] as const,
  },
  series: {
    portraits: {
      title: 'PORTRÄTS',
      subtitle:
        'Ehrliche Schwarz-Weiß- & Tageslicht-Porträts mit Fokus auf ruhigen Ausdruck.',
      editorialCopy: [
        'Bei der Porträtfotografie dreht sich alles um den Menschen vor der Kamera – um Emotionen, natürliche Ausstrahlung und die kleinen Details, die dich ausmachen. Der Ort ist dabei zweitrangig.',
        'Das Ziel ist einfach: echte, natürliche Fotos, die zeigen, wer du wirklich bist.',
      ],
    },
    'creative-portraits': {
      title: 'KREATIVE PORTRÄTS',
      subtitle:
        'Geformtes Studiolicht, kräftige Farben & ausdrucksstarke Konzept-Sessions.',
      editorialCopy: [
        'Kreative Porträts sind eine Einladung, Neues auszuprobieren. Wir experimentieren mit Licht, Posen, Styling und besonderen Locations – so entsteht etwas Stärkeres als ein normales Fotoshooting.',
      ],
    },
    'landscapes-cities': {
      title: 'LANDSCHAFTEN, NATUR & STÄDTE',
      subtitle:
        'Ruhige Stadtgeometrie, alpine Horizonte & stimmungsvolle Reisefotografie.',
      editorialCopy: [
        'Wenn ich keine Menschen fotografiere, richte ich die Kamera auf Landschaften, Natur und stille Orte in Städten. Es ist eine Art zu entschleunigen, auf das Licht zu achten und die Atmosphäre eines Ortes festzuhalten.',
        'Jedes Bild hier ist einfach ein Blick oder Moment, der mich berührt hat.',
      ],
    },
  } as Record<string, { title: string; subtitle: string; editorialCopy: string[] }>,
}
