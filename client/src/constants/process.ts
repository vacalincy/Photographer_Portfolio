export const ABOUT_COPY = {
  lead: 'Based in Linz, Austria — available for travel.',
  statement: "Respect for everyone's time is important to me.",
  columns: [
    'Milan Cvijetić (known on Instagram as Snapshots By Milan) is a Linz-based photographer focused on creative portraits and character-driven portrait sessions, steadily expanding into editorial direction — while occasionally turning his lens toward landscapes, nature and cities.',
    'There are no preset price tables or rigid packages on this site. Every shoot — including travel arrangements outside Linz — is discussed personally so the session fits your idea, pace and timeline.',
  ],
} as const

export const PROCESS_STEPS = [
  {
    number: '01',
    badge: 'Phase 01',
    title: 'Wishes, Ideas & Style',
    description:
      'We connect to discuss your wishes and ideas, getting an authentic insight into your personal style — or the visual direction we want to build for the shoot.',
    metaA: { label: 'Focus', value: 'Ideas, mood & personal style' },
    metaB: { label: 'Format', value: 'Message or brief call' },
  },
  {
    number: '02',
    badge: 'Or Spontaneous',
    title: 'Pre-Shoot Reference Meeting',
    description:
      'We meet in person beforehand to walk through example photos and shape the concept — or, if you already know the details and want a spontaneous shoot, we can make that happen within reason.',
    metaA: { label: 'Preparation', value: 'In-person over references' },
    metaB: { label: 'Flexibility', value: 'Spontaneous shoot option' },
  },
  {
    number: '03',
    badge: 'Phase 03',
    title: 'Set the Date & Shoot',
    description:
      'Once the direction clicks, we lock in a date and shoot in a focused, respectful atmosphere — unhurried yet punctual from first frame to wrap.',
    metaA: { label: 'Location', value: 'Linz, Austria & travel' },
    metaB: { label: 'Pricing', value: 'Discussed personally' },
  },
] as const
