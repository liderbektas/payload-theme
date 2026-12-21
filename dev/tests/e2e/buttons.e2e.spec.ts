import { test, expect, Page, Locator } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** Distance between the middle of a button and the middle of its label. */
const labelOffset = async (button: Locator): Promise<number> => {
  const box = (await button.boundingBox())!
  const label = (await button.locator('.btn__label').boundingBox())!
  return label.y + label.height / 2 - (box.y + box.height / 2)
}

/**
 * The theme puts a glyph beside the label of the primary action buttons; the
 * label must stay centered in the button.
 */
test.describe('Action buttons', () => {
  let page: Page
  let postID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    postID = (await payload.create({ collection: 'posts', data: { title: 'Action buttons' } })).id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await cleanupTestUser()
  })

  test('Create New centers its label', async () => {
    await page.goto('http://localhost:3000/admin/collections/posts')
    const button = page.locator('.list-create-new-doc__create-new-button')
    await expect(button).toBeVisible()
    expect(Math.abs(await labelOffset(button))).toBeLessThan(0.5)
  })

  test('Save Draft and Publish center their labels', async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    for (const id of ['#action-save-draft', '#action-save']) {
      const button = page.locator(id)
      await expect(button).toBeVisible()
      expect(Math.abs(await labelOffset(button))).toBeLessThan(0.5)
    }
  })
})
