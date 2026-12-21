import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The tint beside a drawer sits on the blurred background, which also runs
 * behind the drawer's rounded corners, instead of on the close button, which
 * stops where the drawer starts. The close button still closes the drawer.
 */
test.describe('Drawer tint', () => {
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

  test('tints behind the corners and still closes', async () => {
    await page.goto('http://localhost:3000/admin/collections/pages/create')
    await page.getByRole('button', { name: /add layout/i }).click()
    const drawer = page.locator('.drawer--is-open')
    await expect(drawer).toBeVisible()

    const close = drawer.locator('.drawer__close')
    await expect(close).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    const tint = await drawer
      .locator('.drawer__blur-bg')
      .evaluate((el) => getComputedStyle(el, '::after').backgroundColor)
    expect(tint).not.toBe('rgba(0, 0, 0, 0)')

    await close.click()
    await expect(drawer).toHaveCount(0)
  })
})
