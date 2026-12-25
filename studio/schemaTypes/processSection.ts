import { defineField, defineType } from 'sanity'

const stepFields = [
  defineField({ name: 'number', title: 'Step Number (01, 02, 03)', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'tag', title: 'Badge Label', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'title', title: 'Step Title', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'description', title: 'Description', type: 'text', rows: 3, validation: (Rule) => Rule.required() }),
]

const modeFields = [
  defineField({ name: 'label', title: 'Tab Label', type: 'string', validation: (Rule) => Rule.required() }),
  defineField({ name: 'caption', title: 'Small Caption Below Tabs', type: 'string', validation: (Rule) => Rule.required() }),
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
    defineField({ name: 'heading', title: 'Section Heading', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'subtitle', title: 'Section Subtitle', type: 'text', rows: 3 }),
    defineField({ name: 'ctaLabel', title: 'Button Label', type: 'string' }),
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
