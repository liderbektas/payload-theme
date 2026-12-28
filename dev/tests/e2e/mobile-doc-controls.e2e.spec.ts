import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * On a phone the save and publish buttons wrap instead of being cut off.
 * German, because its labels are too long for one line.
 */
test.describe('Document controls on a phone', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 844, width: 390 } })
    await context.addCookies([{ name: 'payload-lng', value: 'de', url: 'http://localhost:3000' }])
    page = await context.newPage()
    await login({ page, user: testUser })
    await page.goto('http://localhost:3000/admin/collections/pages')
    await page.locator('.table tbody tr a').first().click()
    await expect(page.locator('.doc-controls__controls')).toBeVisible()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('the publish button is fully visible, beside the menu', async () => {
    // measure again until the page has settled
    await expect(async () => {
      const publish = (await page.locator('#action-save').boundingBox())!
      const menu = (await page.locator('.doc-controls__popup').boundingBox())!
      expect(publish.x).toBeGreaterThanOrEqual(0)
      expect(publish.x + publish.width).toBeLessThanOrEqual(menu.x)
    }).toPass({ timeout: 5000 })
  })
})
