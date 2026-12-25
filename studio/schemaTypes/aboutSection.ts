import { defineField, defineType } from 'sanity'

export const aboutSection = defineType({
  name: 'aboutSection',
  title: 'About Photographer',
  type: 'document',
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'paragraphs',
      title: 'Bio Paragraphs (EN)',
      type: 'array',
      of: [{ type: 'text', rows: 4 }],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'paragraphsDe',
      title: 'Bio Paragraphs (DE)',
      type: 'array',
      of: [{ type: 'text', rows: 4 }],
    }),
    defineField({
      name: 'ctaLabel',
      title: 'Button Label (EN)',
      type: 'string',
    }),
    defineField({
      name: 'ctaLabelDe',
      title: 'Button Label (DE)',
      type: 'string',
    }),
    defineField({
      name: 'portrait',
      title: 'Photographer Portrait',
      type: 'image',
      options: { hotspot: true },
      description: 'Drag the hotspot circle to frame the portrait.',
    }),
    defineField({
      name: 'highlights',
      title: '4 Highlight Blocks',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Title (EN)', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'titleDe', title: 'Title (DE)', type: 'string' }),
            defineField({ name: 'description', title: 'Description (EN)', type: 'text', rows: 3, validation: (Rule) => Rule.required() }),
            defineField({ name: 'descriptionDe', title: 'Description (DE)', type: 'text', rows: 3 }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'description' },
          },
        },
      ],
      validation: (Rule) => Rule.max(4),
    }),
  ],
  preview: {
    prepare() {
      return { title: 'About Section' }
    },
  },
})
