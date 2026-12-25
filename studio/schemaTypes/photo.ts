import { defineField, defineType } from 'sanity'

const LAYOUT_SIZE_LABELS: Record<string, string> = {
  auto: 'Auto',
  'full-wide': 'Full Width',
  'centered-feature': 'Large Centered',
  'two-vertical': 'Half Vertical (3:4)',
  'two-wide': 'Half Wide (4:3)',
  'three-columns': 'Third (3 in row)',
}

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
      name: 'series',
      title: 'Category / Series',
      type: 'reference',
      to: [{ type: 'series' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Position in Category (1, 2, 3...)',
      type: 'number',
      description: 'Smaller numbers appear higher on the category page.',
      initialValue: 10,
    }),
    defineField({
      name: 'layoutSize',
      title: 'Size / Layout on Category Page',
      type: 'string',
      description: 'Choose how big this photo appears in the category gallery.',
      initialValue: 'auto',
      options: {
        list: [
          { title: 'Auto (editorial mix)', value: 'auto' },
          { title: 'Full Width Panorama (100%)', value: 'full-wide' },
          { title: 'Large Centered Frame (78%)', value: 'centered-feature' },
          { title: 'Half Width — Vertical (3:4)', value: 'two-vertical' },
          { title: 'Half Width — Wide (4:3)', value: 'two-wide' },
          { title: 'Third Width — 3 in a Row (3:4)', value: 'three-columns' },
        ],
        layout: 'dropdown',
      },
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
      title: 'Position (1 → 99)',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      seriesTitle: 'series.title',
      order: 'order',
      layoutSize: 'layoutSize',
      media: 'image',
    },
    prepare({ title, seriesTitle, order, layoutSize, media }) {
      const pos = typeof order === 'number' ? `#${order}` : '#?'
      const sizeLabel =
        layoutSize && layoutSize !== 'auto'
          ? ` · ${LAYOUT_SIZE_LABELS[layoutSize] || layoutSize}`
          : ''
      return {
        title: title || 'Untitled photo',
        subtitle: `${pos} · ${seriesTitle || 'No series'}${sizeLabel}`,
        media,
      }
    },
  },
})
