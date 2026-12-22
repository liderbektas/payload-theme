import { test, expect } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Payload's own `afterNavLinks` and `beforeDashboard` (dev/src/components/slots,
 * shown with ?slots=1) render in the theme's sidebar and dashboard, and the
 * stock NavGroup and `nav__link` links in them look like the theme's own.
 */
test.describe("Payload's nav and dashboard slots", () => {
  test.beforeAll(async () => {
    await seedTestUser()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 1600 })
    await login({ page, user: testUser })
  })

  test('beforeDashboard sits above the cards', async ({ page }) => {
    await page.goto('http://localhost:3000/admin?slots=1')
    const notice = page.locator('.pt-dash .pt-dash__slot--before .slots-notice')
    await expect(notice).toHaveText('2 drafts are waiting for review')
    const noticeBox = (await notice.boundingBox())!
    const gridBox = (await page.locator('.pt-dash__grid').boundingBox())!
    expect(noticeBox.y + noticeBox.height).toBeLessThanOrEqual(gridBox.y)
  })

  test('afterNavLinks follows the groups, styled and folding like them', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/account?slots=1')
    const menu = page.locator('.pt-nav__wrap')
    const group = menu.locator('.nav-group')
    await expect(group.locator('.nav-group__toggle')).toContainText('Shortcuts')
    // last in the menu, after the theme's own groups
    await expect(menu.locator('> :last-child')).toHaveClass(/nav-group/)

    // its labels line up with the theme's, and the current page is marked
    const themeLabel = (await menu.locator('.pt-nav__label').first().boundingBox())!
    const slotLabel = (await group.locator('.nav__link-label').first().boundingBox())!
    expect(Math.round(slotLabel.x)).toBe(Math.round(themeLabel.x))
    const background = (text: string) =>
      group
        .locator('.nav__link', { hasText: text })
        .evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(await background('My account')).not.toBe('rgba(0, 0, 0, 0)')
    expect(await background('All posts')).toBe('rgba(0, 0, 0, 0)')

    // it folds; the chevron turns through its wrapper alone, sideways when
    // folded (Payload puts the same class on the svg)
    const toggle = group.locator('.nav-group__toggle')
    const chevron = toggle.locator('> .nav-group__indicator')
    await toggle.click()
    await expect(toggle).toHaveClass(/nav-group__toggle--collapsed/)
    await expect(chevron).toHaveCSS('transform', 'matrix(0, -1, 1, 0, 0, 0)')
    await expect(chevron.locator('svg')).toHaveCSS('transform', 'none')
    await toggle.click()
    await expect(toggle).toHaveClass(/nav-group__toggle--open/)
  })

  test('a slot that renders nothing takes no room', async ({ page }) => {
    await page.goto('http://localhost:3000/admin')
    await expect(page.locator('.pt-dash__grid')).toBeVisible()
    await expect(page.locator('.pt-dash__slot')).toBeHidden()
    await expect(page.locator('.pt-nav__wrap .nav-group')).toHaveCount(0)
  })
})
