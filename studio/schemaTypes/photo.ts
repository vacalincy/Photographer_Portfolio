import { defineField, defineType } from 'sanity'

export const photo = defineType({
  name: 'photo',
  title: 'Photos',
  type: 'document',
  fields: [
    defineField({
      name: 'image',
      title: 'Photo File',
      type: 'image',
      options: { hotspot: true },
      description: 'Drag the focal point circle to control how this photo is cropped on cards.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      title: 'Title (internal / lightbox)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alt Description (for accessibility)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'series',
      title: 'Category / Series',
      type: 'reference',
      to: [{ type: 'series' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Order inside Series',
      type: 'number',
      initialValue: 10,
    }),
    defineField({
      name: 'showInAdditional',
      title: 'Show in "Additional Work" grid on Homepage',
      type: 'boolean',
      initialValue: false,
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
      seriesTitle: 'series.title',
      media: 'image',
    },
    prepare({ title, seriesTitle, media }) {
      return {
        title: title || 'Untitled photo',
        subtitle: seriesTitle || 'No series assigned',
        media,
      }
    },
  },
})
