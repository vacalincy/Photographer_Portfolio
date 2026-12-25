import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'

const SINGLETON_TYPES = new Set(['siteSettings', 'aboutSection', 'processSection'])

export default defineConfig({
  name: 'default',
  title: 'Milan Cvijetić — Studio',
  projectId: 'asnf4drn',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Portfolio Content')
          .items([
            S.listItem()
              .title('Site & Hero')
              .id('siteSettings')
              .child(
                S.document()
                  .schemaType('siteSettings')
                  .documentId('siteSettings'),
              ),
            S.listItem()
              .title('About Photographer')
              .id('aboutSection')
              .child(
                S.document()
                  .schemaType('aboutSection')
                  .documentId('aboutSection'),
              ),
            S.listItem()
              .title('How We’ll Work Together')
              .id('processSection')
              .child(
                S.document()
                  .schemaType('processSection')
                  .documentId('processSection'),
              ),
            S.divider(),
            S.documentTypeListItem('series').title('Photography Series'),
            S.documentTypeListItem('photo').title('All Photos'),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
})
