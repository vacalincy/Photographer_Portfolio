import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@sanity/client'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const IMAGES_DIR = path.join(ROOT, 'client/public/images')

const token = process.env.SANITY_TOKEN?.trim()
if (!token) {
  console.error('Error: SANITY_TOKEN env variable is required.')
  console.error('Create an Editor token at sanity.io -> Project -> API -> Tokens')
  process.exit(1)
}

const client = createClient({
  projectId: 'asnf4drn',
  dataset: 'production',
  apiVersion: '2025-01-01',
  token,
  useCdn: false,
})

async function uploadImage(relPath) {
  const fullPath = path.join(IMAGES_DIR, relPath)
  const stream = fs.createReadStream(fullPath)
  const asset = await client.assets.upload('image', stream, {
    filename: path.basename(fullPath),
  })
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: asset._id },
  }
}

function withHotspot(imageObj, posStr = '50% 50%') {
  const [xStr = '50%', yStr = '50%'] = posStr.split(/\s+/)
  const x = Math.min(1, Math.max(0, parseFloat(xStr) / 100 || 0.5))
  const y = Math.min(1, Math.max(0, parseFloat(yStr) / 100 || 0.5))
  return {
    ...imageObj,
    hotspot: { _type: 'sanity.imageHotspot', x, y, width: 0.3, height: 0.3 },
  }
}

async function run() {
  console.log('Uploading hero and portrait...')
  const heroImg = withHotspot(await uploadImage('hero/hero-main.jpg'), '50% 50%')
  const milanPortrait = withHotspot(
    await uploadImage('sections/milan-portrait.png'),
    '50% 45%',
  )

  await client.createOrReplace({
    _id: 'siteSettings',
    _type: 'siteSettings',
    name: 'Milan Cvijetić',
    role: 'Portrait & Concept Photographer',
    heroImage: heroImg,
    location: 'Linz, Austria',
    availability: 'Available for travel',
    email: 'milan.cvijetic76@gmail.com',
    instagramHandle: '@snapshotsbymilan',
    instagramUrl: 'https://www.instagram.com/snapshotsbymilan/',
    additionalHeading: 'Additional Work',
    additionalSubtitle:
      'Sports, movement, and candid frames beyond the main portrait series.',
    contactHeadingLead: 'Let’s Create',
    contactHeadingAccent: 'Something Real.',
  })

  await client.createOrReplace({
    _id: 'aboutSection',
    _type: 'aboutSection',
    heading: 'Milan Cvijetić',
    paragraphs: [
      'I’m a Slovenian portrait photographer based in Linz, Austria. To me, portraiture shouldn’t involve stiff poses - it should capture who you really are when you’re relaxed.',
      'That’s why I like to meet in person before the shoot: it lets me learn what inspires you and shape the session around your personality. Whether we plan every detail or keep things spontaneous, I bring calm energy, reliability, and deep respect for everyone’s time.',
    ],
    ctaLabel: 'Get in Touch',
    portrait: milanPortrait,
    highlights: [
      {
        _key: 'h1',
        title: 'Linz & Travel',
        description:
          'Based in Linz, Austria, available for travel commissions by arrangement.',
      },
      {
        _key: 'h2',
        title: 'Portrait Photography',
        description:
          'Portrait photography focused on individuality, personality, and genuine expression. From natural portraits to creative concepts.',
      },
      {
        _key: 'h3',
        title: 'Personal Approach',
        description:
          'Every session starts with your ideas - planned or spontaneous, relaxed and shaped around you.',
      },
      {
        _key: 'h4',
        title: 'Personal Pricing',
        description:
          'No fixed packages. Every shoot, timeline and travel plan is discussed personally.',
      },
    ],
  })

  await client.createOrReplace({
    _id: 'processSection',
    _type: 'processSection',
    heading: 'How We’ll Work Together',
    subtitle:
      'There are two ways to shoot, depending on your pace. You can either plan every detail in advance, or you can just go with the flow and do it spontaneously.',
    ctaLabel: 'Book a Shoot',
    curated: {
      label: 'Curated Session',
      caption: 'Best for creative portraits, editorial ideas & first-time shoots',
      steps: [
        {
          _key: 'c1',
          number: '01',
          tag: 'FIRST STEP',
          title: 'Share Your Idea & Style',
          description:
            "Send a quick message about the mood, style or idea you have in mind. Even if it's just a rough feeling, we'll talk it through together and decide what your photoshoot will look like.",
        },
        {
          _key: 'c2',
          number: '02',
          tag: 'BEFORE WE SHOOT',
          title: 'Meet Over Example Photos',
          description:
            "Before the photoshoot, we meet in person to look through visual references together. It's a chance to get comfortable with each other and agree on the mood before the camera is even turned on.",
        },
        {
          _key: 'c3',
          number: '03',
          tag: 'SHOOT DAY',
          title: 'Show Up & Shoot',
          description:
            "Once we've set a date, we just meet up and shoot, no rush. You don't need to be a pro at posing - I'll give you clear direction along the way and we'll be done on time.",
        },
      ],
    },
    spontaneous: {
      label: 'Spontaneous',
      caption: 'When you already know what you want and want to shoot soon',
      steps: [
        {
          _key: 's1',
          number: '01',
          tag: 'FIRST STEP',
          title: 'Direct Message & Timing',
          description:
            "Just send a quick note on WhatsApp, Telegram, Instagram, Signal, or email to let me know what you have in mind and when you're free. If I've got a free moment, I'm your guy.",
        },
        {
          _key: 's2',
          number: '02',
          tag: 'THE DETAILS',
          title: 'Skip the Meeting, Lock the Spot',
          description:
            'Prep is really easy – we just go over the theme and a few example photos, then agree on a time and place.',
        },
        {
          _key: 's3',
          number: '03',
          tag: 'SHOOT DAY',
          title: 'Show Up & Shoot',
          description:
            "Once we've set a date, we just meet up and shoot, no rush. You don't need to be a pro at posing - I'll give you clear direction along the way and we'll be done on time.",
        },
      ],
    },
  })

  const seriesSpecs = [
    {
      _id: 'series-portraits',
      order: 1,
      slug: 'portraits',
      index: '01',
      title: 'PORTRAITS',
      tag: '#Portraits',
      subtitle: 'Honest monochrome & natural-light portrait sessions',
      coverFile: 'gallery/portrait-02.jpg',
      coverPos: '50% 28%',
      editorialCopy: [
        "Portrait photography is all about the person in front of the camera. It's about their emotions, natural beauty, and the small details that make them who they are. Wherever you take the photo, the setting is not as important.",
        'The goal is simple: real, natural photos that show who you really are.',
      ],
    },
    {
      _id: 'series-creative',
      order: 2,
      slug: 'creative-portraits',
      index: '02',
      title: 'CREATIVE PORTRAITS',
      tag: '#CreativePortraits',
      subtitle: 'Sculpted studio light, bold color & creative visual concepts',
      coverFile: 'gallery/creative-02.jpg',
      coverPos: '50% 26%',
      editorialCopy: [
        'Creative portraits are a chance to try new things. You can experiment with light, poses, styling and different locations. This lets you create something better than a normal photo shoot.',
      ],
    },
    {
      _id: 'series-landscapes',
      order: 3,
      slug: 'landscapes-cities',
      index: '03',
      title: 'LANDSCAPES, NATURE & CITIES',
      tag: '#LandscapesNatureCities',
      subtitle: 'Quiet urban geometry, alpine horizons & natural atmospheres',
      coverFile: 'gallery/landscape-02.jpg',
      coverPos: '50% 50%',
      editorialCopy: [
        "When I'm not taking pictures of people, I like to take pictures of landscapes, nature and quiet places in cities. It's a way to slow down, pay attention to the light, and capture the atmosphere of a place.",
        'Every photo here is just a view or moment that I found interesting.',
      ],
    },
  ]

  for (const s of seriesSpecs) {
    console.log(`Uploading series ${s.title}...`)
    const coverImg = withHotspot(await uploadImage(s.coverFile), s.coverPos)
    await client.createOrReplace({
      _id: s._id,
      _type: 'series',
      order: s.order,
      seriesId: { _type: 'slug', current: s.slug },
      index: s.index,
      title: s.title,
      tag: s.tag,
      subtitle: s.subtitle,
      editorialCopy: s.editorialCopy,
      cover: coverImg,
      mono: false,
    })
  }

  const additionalSet = new Set([
    'creative-01',
    'creative-02',
    'creative-03',
    'portrait-02',
    'portrait-01',
    'portrait-03',
    'landscape-01',
    'landscape-02',
    'landscape-04',
  ])

  const photoGroups = [
    { prefix: 'portrait', seriesId: 'series-portraits', count: 10, pos: '50% 28%' },
    { prefix: 'creative', seriesId: 'series-creative', count: 10, pos: '50% 28%' },
    { prefix: 'landscape', seriesId: 'series-landscapes', count: 10, pos: '50% 50%' },
  ]

  for (const grp of photoGroups) {
    for (let i = 1; i <= grp.count; i++) {
      const num = String(i).padStart(2, '0')
      const id = `${grp.prefix}-${num}`
      const file = `gallery/${id}.jpg`
      console.log(`Uploading ${file}...`)
      const img = withHotspot(await uploadImage(file), grp.pos)
      await client.createOrReplace({
        _id: `photo-${id}`,
        _type: 'photo',
        title: `${grp.prefix[0].toUpperCase()}${grp.prefix.slice(1)} ${num}`,
        alt: `${grp.prefix} photograph ${num}`,
        image: img,
        series: { _type: 'reference', _ref: grp.seriesId },
        order: i,
        showInAdditional: additionalSet.has(id),
        mono: false,
      })
    }
  }

  console.log('✅ All content and 30 photos uploaded to Sanity!')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
