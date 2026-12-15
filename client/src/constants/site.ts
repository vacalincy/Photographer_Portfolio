import type { ContactMethod, ShootFocus } from "@/types";

export const SITE = {
  name: "Milan Cvijetić",
  firstName: "Milan",
  lastName: "Cvijetić",
  alias: "Snapshots By Milan",
  wordmarkTop: "MILAN CVIJETIĆ",
  wordmarkSub: "PHOTOGRAPHY",
  role: "Portrait & Concept Photographer",
  location: "Linz, Austria",
  availability: "Available for travel",
  principle: "Respect for everyone's time is important to me.",
} as const;

export const CONTACT = {
  email: "milan.cvijetic76@gmail.com",
  instagram: {
    handle: "@snapshotsbymilan",
    url: "https://www.instagram.com/snapshotsbymilan/",
  },
  channels: [
    "Email",
    "Phone call or SMS",
    "WhatsApp",
    "Telegram",
    "Signal",
    "Instagram",
  ] as const,
} as const;

export const CONTACT_METHODS: readonly ContactMethod[] = [
  "Email",
  "Phone / SMS",
  "WhatsApp",
  "Telegram",
  "Signal",
  "Instagram",
];

export const SHOOT_FOCUS_OPTIONS: readonly ShootFocus[] = [
  "Creative Portrait",
  "Portrait Session",
  "Editorial Concept",
  "Cities & Landscapes",
  "Spontaneous Shoot",
];
