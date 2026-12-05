import { test, expect, Page } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The row actions cell makes list rows taller than a line of text; the other
 * cells' content must stay centered in the row.
 */
test.describe('List table', () => {
  let page: Page
  let postID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    postID = (await payload.create({ collection: 'posts', data: { title: 'List table' } })).id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await cleanupTestUser()
  })

  test('cells center their content vertically', async () => {
    await page.goto('http://localhost:3000/admin/collections/posts')
    const row = page.locator('.collection-list .table tbody tr').first()
    await expect(row.locator('.pt-actions-cell a')).toBeVisible()

    const rowBox = (await row.boundingBox())!
    const rowMiddle = rowBox.y + rowBox.height / 2
    // the select checkbox and the title link
    for (const content of [
      row.locator('td').first().locator('> *').first(),
      row.locator('td a').first(),
    ]) {
      const box = (await content.boundingBox())!
      expect(Math.abs(box.y + box.height / 2 - rowMiddle)).toBeLessThan(1)
    }
  })
})
