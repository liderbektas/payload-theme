import { test, expect, Locator, Page } from '@playwright/test'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** Whether the element itself is painted near all of its corners, so nothing clips it. */
const cornersVisible = (locator: Locator) =>
  locator.evaluate((el) => {
    const { top, right, bottom, left } = el.getBoundingClientRect()
    return [
      [left + 6, top + 4],
      [right - 6, top + 4],
      [left + 6, bottom - 4],
      [right - 6, bottom - 4],
    ].every(([x, y]) => el.contains(document.elementFromPoint(x, y)))
  })

/**
 * Cards round their corners, but that must not cut off the tooltips that
 * stick out of them.
 */
test.describe('Tooltips at the edge of a card', () => {
  let page: Page
  let pageId: number | string
  let mediaId: number | string

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    // without related posts, so the add button is right above the row's bottom
    const doc = await payload.create({
      collection: 'pages',
      data: {
        layout: [{ blockType: 'cta', heading: 'Read more' }],
        slug: `tooltip-test-${Date.now()}`,
        status: 'draft',
        title: 'Tooltip test',
      },
    })
    pageId = doc.id
    const data = await sharp({
      create: { background: '#0d9488', channels: 3, height: 60, width: 100 },
    })
      .png()
      .toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Tooltip test' },
      file: { name: 'tooltip-test.png', data, mimetype: 'image/png', size: data.length },
    })
    mediaId = media.id
    // low, so the page can scroll the add button to just below the header
    const context = await browser.newContext({ viewport: { height: 480, width: 1440 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'media', id: mediaId })
    await payload.delete({ collection: 'pages', id: pageId })
    await cleanupTestUser()
  })

  test('copy URL, above the file details card', async () => {
    await page.goto(`http://localhost:3000/admin/collections/media/${mediaId}`)
    const card = page.locator('.file-details')
    await card.locator('.copy-to-clipboard').hover()
    const tooltip = card.locator('.tooltip--show')
    await expect(tooltip).toBeVisible()
    await expect.poll(() => cornersVisible(tooltip)).toBe(true)

    // the thumbnail rounds its own corners, the card no longer clips them
    const thumbnail = card.locator('.thumbnail')
    await expect(thumbnail).not.toHaveCSS('border-top-left-radius', '0px')
    await expect(thumbnail).not.toHaveCSS('border-bottom-left-radius', '0px')
  })

  test('add button, below the block row', async () => {
    await page.goto(`http://localhost:3000/admin/collections/pages/${pageId}`)
    const button = page.locator('.blocks-field__rows .relationship-add-new__add-button')
    // near the top of the window Payload opens the tooltip below the button
    await expect
      .poll(async () => {
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
        return button.count()
      })
      .toBe(1)
    await expect
      .poll(async () => {
        await button.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 130))
        return Math.round((await button.boundingBox())!.y)
      })
      .toBe(130)

    await button.hover()
    const tooltip = page.locator('.relationship-add-new__tooltip.tooltip--show')
    await expect(tooltip).toHaveClass(/tooltip--position-bottom/)
    await expect.poll(() => cornersVisible(tooltip)).toBe(true)
  })
})
