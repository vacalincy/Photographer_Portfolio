export type ProcessModeId = "сurated" | "spontaneous";

export type ProcessFlowStep = {
  number: string;
  tag: string;
  title: string;
  description: string;
};

export const PROCESS_MODES: ReadonlyArray<{
  id: ProcessModeId;
  label: string;
  caption: string;
  steps: readonly [ProcessFlowStep, ProcessFlowStep, ProcessFlowStep];
}> = [
  {
    id: "сurated",
    label: "Curated Session",
    caption: "Best for creative portraits, editorial ideas & first-time shoots",
    steps: [
      {
        number: "01",
        tag: "FIRST STEP",
        title: "Share Your Idea & Style",
        description:
          "Send a quick message about the mood, style or idea you have in mind. Even if it's just a rough feeling, we'll talk it through together and decide what your photoshoot will look like.",
      },
      {
        number: "02",
        tag: "BEFORE WE SHOOT",
        title: "Meet Over Example Photos",
        description:
          "Before the photoshoot, we meet in person to look through visual references together. It's a chance to get comfortable with each other and agree on the mood before the camera is even turned on.",
      },
      {
        number: "03",
        tag: "SHOOT DAY",
        title: "Show Up & Shoot",
        description:
          "Once we've set a date, we just meet up and shoot, no rush. You don't need to be a pro at posing - I'll give you clear direction along the way and we'll be done on time.",
      },
    ],
  },
  {
    id: "spontaneous",
    label: "Spontaneous",
    caption: "When you already know what you want and want to shoot soon",
    steps: [
      {
        number: "01",
        tag: "FIRST STEP",
        title: "Direct Message & Timing",
        description:
          "Just send a quick note on WhatsApp, Telegram, Instagram, Signal, or email to let me know what you have in mind and when you're free. If I've got a free moment, I'm your guy.",
      },
      {
        number: "02",
        tag: "THE DETAILS",
        title: "Skip the Meeting, Lock the Spot",
        description:
          "Prep is really easy – we just go over the theme and a few example photos, then agree on a time and place.",
      },
      {
        number: "03",
        tag: "SHOOT DAY",
        title: "Show Up & Shoot",
        description:
          "Once we've set a date, we just meet up and shoot, no rush. You don't need to be a pro at posing - I'll give you clear direction along the way and we'll be done on time.",
      },
    ],
  },
] as const;
