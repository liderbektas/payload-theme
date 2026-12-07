import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

const titles = [
  'Welcome to the Theme Playground',
  'Designing Admin Themes with Payload',
  'Docking the Sidebar on Laptop Widths',
  'Translating the Admin Panel into Russian',
]

/**
 * Creates four posts with long titles and a page whose Call to Action block
 * relates to all of them, so its half-width relationship field is full of
 * chips. Returns the page's id and a cleanup that deletes what it created.
 */
export async function createPageWithRelatedPosts(): Promise<{
  cleanup: () => Promise<void>
  pageId: number | string
}> {
  const payload = await getPayload({ config })

  const posts = []
  for (const title of titles) {
    posts.push(await payload.create({ collection: 'posts', data: { status: 'draft', title } }))
  }
  const page = await payload.create({
    collection: 'pages',
    data: {
      layout: [
        { blockType: 'cta', heading: 'Read more', relatedPosts: posts.map((post) => post.id) },
      ],
      slug: `related-posts-${Date.now()}`,
      status: 'draft',
      title: 'Related posts',
    },
  })

  return {
    cleanup: async () => {
      await payload.delete({ collection: 'pages', id: page.id })
      for (const post of posts) await payload.delete({ collection: 'posts', id: post.id })
    },
    pageId: page.id,
  }
}
