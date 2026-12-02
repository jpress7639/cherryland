import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './sanity/schemaTypes';

const SINGLETONS = ['homePage', 'roadMap', 'aboutPage'];

const previewUrl = (path: string) => {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const secret = process.env.NEXT_PUBLIC_SANITY_PREVIEW_SECRET ?? '';
  return `${origin}/api/draft?secret=${encodeURIComponent(secret)}&path=${encodeURIComponent(path)}`;
};

export default defineConfig({
  name: 'cherryland',
  title: 'Cherryland',
  basePath: '/studio',
  // placeholder keeps schema extraction and builds working before a project exists
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'unset',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Home page')
              .id('homePage')
              .child(S.document().schemaType('homePage').documentId('homePage')),
            S.listItem()
              .title('Road map')
              .id('roadMap')
              .child(S.document().schemaType('roadMap').documentId('roadMap')),
            S.listItem()
              .title('About page')
              .id('aboutPage')
              .child(S.document().schemaType('aboutPage').documentId('aboutPage')),
            S.divider(),
            S.listItem()
              .title('Media hub')
              .id('mediaHub')
              .child(
                S.list()
                  .title('Media hub')
                  .items([
                    S.listItem().title('All media').child(S.documentTypeList('mediaItem').title('All media').defaultLayout('detail')),
                    S.listItem()
                      .title('Photos')
                      .child(S.documentList().title('Photos').filter('_type == "mediaItem" && kind == "photo"').defaultLayout('detail')),
                    S.listItem()
                      .title('Videos')
                      .child(S.documentList().title('Videos').filter('_type == "mediaItem" && kind == "video"').defaultLayout('detail')),
                  ]),
              ),
            S.divider(),
            S.documentTypeListItem('page').title('Pages'),
            S.documentTypeListItem('service').title('Services'),
            S.documentTypeListItem('caseStudy').title('Case studies'),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    // the home page, road map and about page are singletons: no "create new" entry for them
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    newDocumentOptions: (prev) => prev.filter((o) => !SINGLETONS.includes(o.templateId)),
    actions: (prev, { schemaType }) =>
      SINGLETONS.includes(schemaType) ? prev.filter(({ action }) => action && !['unpublish', 'delete', 'duplicate'].includes(action)) : prev,
    productionUrl: async (prev, { document }) => {
      const slug = (document as { slug?: { current?: string } }).slug?.current;
      switch (document._type) {
        case 'service':
          return slug ? previewUrl(`/services/${slug}`) : prev;
        case 'caseStudy':
          return slug ? previewUrl(`/work/${slug}`) : prev;
        case 'page':
          return slug ? previewUrl(`/${slug}`) : prev;
        case 'roadMap':
        case 'homePage':
          return previewUrl('/');
        case 'aboutPage':
          return previewUrl('/about');
        default:
          return prev;
      }
    },
  },
});
