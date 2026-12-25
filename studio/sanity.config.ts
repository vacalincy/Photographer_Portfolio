import { defineConfig } from 'sanity'
import { structureTool, type DefaultDocumentNodeResolver } from 'sanity/structure'
import { presentationTool } from 'sanity/presentation'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'
import { LiveSitePreview } from './components/LiveSitePreview'
import { PhotoOrderBoard } from './components/PhotoOrderBoard'

const SINGLETON_TYPES = new Set(['siteSettings', 'aboutSection', 'processSection'])

const defaultDocumentNode: DefaultDocumentNodeResolver = (S) =>
  S.document().views([
    S.view.form().title('Edit'),
    S.view.component(LiveSitePreview).title('Live Website'),
  ])

export default defineConfig({
  name: 'default',
  title: 'Milan Cvijetić — Studio',
  projectId: 'asnf4drn',
  dataset: 'production',
  plugins: [
    presentationTool({
      title: 'Visual Editor',
      previewUrl: 'https://photographer-portfolio-ashen-alpha.vercel.app',
    }),
    structureTool({
      defaultDocumentNode,
      structure: (S) =>
        S.list()
          .title('Portfolio Content')
          .items([
            S.listItem()
              .title('Live Website')
              .id('liveWebsite')
              .child(S.component(LiveSitePreview).title('Live Website')),
            S.divider(),
            S.listItem()
              .title('Site & Hero')
              .id('siteSettings')
              .child(
                S.document()
                  .schemaType('siteSettings')
                  .documentId('siteSettings')
                  .views([
                    S.view.form().title('Edit'),
                    S.view.component(LiveSitePreview).title('Live Website'),
                  ]),
              ),
            S.listItem()
              .title('About Photographer')
              .id('aboutSection')
              .child(
                S.document()
                  .schemaType('aboutSection')
                  .documentId('aboutSection')
                  .views([
                    S.view.form().title('Edit'),
                    S.view.component(LiveSitePreview).title('Live Website'),
                  ]),
              ),
            S.listItem()
              .title('How We’ll Work Together')
              .id('processSection')
              .child(
                S.document()
                  .schemaType('processSection')
                  .documentId('processSection')
                  .views([
                    S.view.form().title('Edit'),
                    S.view.component(LiveSitePreview).title('Live Website'),
                  ]),
              ),
            S.divider(),
            S.listItem()
              .title('Categories & Galleries')
              .id('categoriesAndGalleries')
              .child(
                S.documentTypeList('series')
                  .title('Categories')
                  .defaultOrdering([{ field: 'order', direction: 'asc' }])
                  .child((seriesId) =>
                    S.list()
                      .title('Category')
                      .items([
                        S.listItem()
                          .title('Drag & Drop Order & Sizes')
                          .id(`orderBoard-${seriesId}`)
                          .child(
                            S.component(PhotoOrderBoard)
                              .title('Drag & Drop Order & Sizes')
                              .options({ mode: 'series', seriesId }),
                          ),
                        S.listItem()
                          .title('Cover, Title & Intro Text')
                          .child(
                            S.document()
                              .schemaType('series')
                              .documentId(seriesId)
                              .views([
                                S.view.form().title('Edit'),
                                S.view
                                  .component(LiveSitePreview)
                                  .title('Live Website'),
                              ]),
                          ),
                        S.listItem()
                          .title('Photos in this Category')
                          .child(
                            S.documentList()
                              .title('Photos in this Category')
                              .schemaType('photo')
                              .filter('_type == "photo" && series._ref == $seriesId')
                              .params({ seriesId })
                              .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                          ),
                      ]),
                  ),
              ),
            S.listItem()
              .title('Additional Work')
              .id('additionalWork')
              .child(
                S.list()
                  .title('Additional Work')
                  .items([
                    S.listItem()
                      .title('Drag & Drop Order')
                      .id('additionalOrderBoard')
                      .child(
                        S.component(PhotoOrderBoard)
                          .title('Additional Work — Drag & Drop')
                          .options({ mode: 'additional' }),
                      ),
                    S.listItem()
                      .title('Additional Work Photos')
                      .id('additionalPhotosList')
                      .child(
                        S.documentList()
                          .title('Additional Work Photos')
                          .schemaType('photo')
                          .filter('_type == "photo" && showInAdditional == true')
                          .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                      ),
                  ]),
              ),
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
