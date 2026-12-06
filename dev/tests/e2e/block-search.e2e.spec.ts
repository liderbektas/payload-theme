import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The Add Layout drawer's block search isn't a `.search-filter__input`, but it
 * looks like the other inputs: control radius.
 */
test.describe('Block search', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('has the control radius', async () => {
    await page.goto('http://localhost:3000/admin/collections/pages/create')
    await page.getByRole('button', { name: /add layout/i }).click()
    const search = page.locator('.drawer--is-open .block-search__input')
    await expect(search).toBeVisible()
    const radius = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--pt-radius-ctl').trim(),
    )
    await expect(search).toHaveCSS('border-radius', radius)
  })
})
