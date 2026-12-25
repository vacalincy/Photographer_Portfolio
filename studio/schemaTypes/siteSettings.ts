import { defineField, defineType } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site & Hero',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Photographer Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Subtitle under Name (Hero)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Main Hero Photo',
      type: 'image',
      options: { hotspot: true },
      description: 'Drag the circle to set the focal point of the hero portrait.',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
    }),
    defineField({
      name: 'availability',
      title: 'Availability Note',
      type: 'string',
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'string',
    }),
    defineField({
      name: 'instagramHandle',
      title: 'Instagram Handle',
      type: 'string',
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Instagram URL',
      type: 'url',
    }),
    defineField({
      name: 'additionalHeading',
      title: 'Additional Work Heading',
      type: 'string',
    }),
    defineField({
      name: 'additionalSubtitle',
      title: 'Additional Work Subtitle',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'contactHeadingLead',
      title: 'Contact Heading (Main part)',
      type: 'string',
    }),
    defineField({
      name: 'contactHeadingAccent',
      title: 'Contact Heading (Italic part)',
      type: 'string',
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Site & Hero Settings' }
    },
  },
})
