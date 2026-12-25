import { defineField, defineType } from 'sanity'

const stepFields = [
  defineField({ name: 'number', title: 'Step Number (01, 02, 03)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'tag', title: 'Badge Label (EN)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'tagDe', title: 'Badge Label (DE)', type: 'string' }),
  defineField({ name: 'title', title: 'Step Title (EN)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'titleDe', title: 'Step Title (DE)', type: 'string' }),
  defineField({ name: 'description', title: 'Description (EN)', type: 'text', rows: 3, validation: (Rule) => Rule.required() }),
  defineField({ name: 'descriptionDe', title: 'Description (DE)', type: 'text', rows: 3 }),
]

const modeFields = [
  defineField({ name: 'label', title: 'Tab Label (EN)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'labelDe', title: 'Tab Label (DE)', type: 'string' }),
  defineField({ name: 'caption', title: 'Small Caption Below Tabs (EN)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'captionDe', title: 'Small Caption Below Tabs (DE)', type: 'string' }),
  defineField({
    name: 'steps',
    title: '3 Steps',
    type: 'array',
    of: [{ type: 'object', fields: stepFields, preview: { select: { title: 'title', subtitle: 'number' } } }],
    validation: (Rule) => Rule.length(3),
  }),
]

export const processSection = defineType({
  name: 'processSection',
  title: 'How We Work Together',
  type: 'document',
  fields: [
    defineField({ name: 'heading', title: 'Section Heading (EN)', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'headingDe', title: 'Section Heading (DE)', type: 'string' }),
    defineField({ name: 'subtitle', title: 'Section Subtitle (EN)', type: 'text', rows: 3 }),
    defineField({ name: 'subtitleDe', title: 'Section Subtitle (DE)', type: 'text', rows: 3 }),
    defineField({ name: 'ctaLabel', title: 'Button Label (EN)', type: 'string' }),
    defineField({ name: 'ctaLabelDe', title: 'Button Label (DE)', type: 'string' }),
    defineField({
      name: 'curated',
      title: 'Mode 1: Curated Session',
      type: 'object',
      fields: modeFields,
    }),
    defineField({
      name: 'spontaneous',
      title: 'Mode 2: Spontaneous',
      type: 'object',
      fields: modeFields,
    }),
  ],
  preview: {
    prepare() {
      return { title: 'How We’ll Work Together' }
    },
  },
})
