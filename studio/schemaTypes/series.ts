import { defineField, defineType } from 'sanity'

export const series = defineType({
  name: 'series',
  title: 'Photography Series',
  type: 'document',
  fields: [
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 1,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'seriesId',
      title: 'URL Slug (portraits, creative-portraits, landscapes-cities)',
      type: 'slug',
      options: { source: 'title', maxLength: 64 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'index',
      title: 'Index Number (01, 02, 03)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Series Title (EN)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'titleDe',
      title: 'Series Title (DE)',
      type: 'string',
    }),
    defineField({
      name: 'subtitle',
      title: 'Series Subtitle (EN)',
      type: 'string',
    }),
    defineField({
      name: 'subtitleDe',
      title: 'Series Subtitle (DE)',
      type: 'string',
    }),
    defineField({
      name: 'tag',
      title: 'Hashtag',
      type: 'string',
    }),
    defineField({
      name: 'editorialCopy',
      title: 'Intro Paragraphs on Category Page (EN)',
      type: 'array',
      of: [{ type: 'text', rows: 3 }],
    }),
    defineField({
      name: 'editorialCopyDe',
      title: 'Intro Paragraphs on Category Page (DE)',
      type: 'array',
      of: [{ type: 'text', rows: 3 }],
    }),
    defineField({
      name: 'cover',
      title: 'Cover Photo',
      type: 'image',
      options: { hotspot: true },
      description: 'Drag the circle to choose which part of the cover photo stays centered.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'mono',
      title: 'Display in Black & White',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  orderings: [
    {
      title: 'Order (Ascending)',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'subtitle',
      media: 'cover',
    },
  },
})
