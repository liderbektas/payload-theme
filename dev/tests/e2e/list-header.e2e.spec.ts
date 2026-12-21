import { test, expect, Page } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * On desktop the list header's actions are docked beside the search bar,
 * which must give up as much room as they take, whatever the language.
 */
test.describe('List header', () => {
  let page: Page
  let postID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    postID = (await payload.create({ collection: 'posts', data: { title: 'List header' } })).id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await cleanupTestUser()
  })

  test("translated labels don't overlap the search bar", async () => {
    // "Créer un(e) nouveau ou nouvelle" is far wider than "Create New"
    await page
      .context()
      .addCookies([{ name: 'payload-lng', url: 'http://localhost:3000', value: 'fr' }])
    await page.goto('http://localhost:3000/admin/collections/posts')
    const actions = page.locator('.collection-list .list-header__title-actions')
    await expect(actions.locator('.btn')).toBeVisible()

    await expect(async () => {
      const search = (await page.locator('.collection-list .search-bar').boundingBox())!
      const docked = (await actions.boundingBox())!
      expect(docked.x - (search.x + search.width)).toBeGreaterThanOrEqual(15)
    }).toPass()
  })
})
