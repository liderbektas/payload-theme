import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The edit view's sidebar isn't pinned, so it scrolls with the page: one
 * taller than the window has no scrollbar of its own.
 */
test.describe('Edit view sidebar', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 300, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('scrolls with the page', async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    const sidebar = page.locator('.document-fields__sidebar')
    await expect(sidebar.locator('.field-type').first()).toBeVisible()

    // The fields are taller than the window, so a sidebar kept to the window's
    // height would need to scroll.
    const fields = await sidebar.locator('.document-fields__sidebar-fields').boundingBox()
    expect(fields!.height).toBeGreaterThan(300)
    expect(await sidebar.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0)
    await expect(sidebar).toHaveCSS('overflow-y', 'visible')
  })
})
