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
      title: 'Subtitle under Name (EN)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'roleDe',
      title: 'Subtitle under Name (DE)',
      type: 'string',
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
      title: 'Location (EN)',
      type: 'string',
    }),
    defineField({
      name: 'locationDe',
      title: 'Location (DE)',
      type: 'string',
    }),
    defineField({
      name: 'availability',
      title: 'Availability Note (EN)',
      type: 'string',
    }),
    defineField({
      name: 'availabilityDe',
      title: 'Availability Note (DE)',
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
      title: 'Additional Work Heading (EN)',
      type: 'string',
    }),
    defineField({
      name: 'additionalHeadingDe',
      title: 'Additional Work Heading (DE)',
      type: 'string',
    }),
    defineField({
      name: 'additionalSubtitle',
      title: 'Additional Work Subtitle (EN)',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'additionalSubtitleDe',
      title: 'Additional Work Subtitle (DE)',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'contactHeadingLead',
      title: 'Contact Heading (Main part, EN)',
      type: 'string',
    }),
    defineField({
      name: 'contactHeadingLeadDe',
      title: 'Contact Heading (Main part, DE)',
      type: 'string',
    }),
    defineField({
      name: 'contactHeadingAccent',
      title: 'Contact Heading (Italic part, EN)',
      type: 'string',
    }),
    defineField({
      name: 'contactHeadingAccentDe',
      title: 'Contact Heading (Italic part, DE)',
      type: 'string',
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Site & Hero Settings' }
    },
  },
})
