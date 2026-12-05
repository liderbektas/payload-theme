import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * A checkbox field's toggle keeps its thumb the same distance from the track's
 * edge whether it's on or off. Uses Projects' editable `retainer` toggle.
 */
test.describe('Toggle thumb', () => {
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

  test('has the same gap to the track when on and off', async () => {
    await page.goto('http://localhost:3000/admin/collections/projects/create')
    const toggle = page.locator('.checkbox-input:has(#field-retainer)')
    await expect(toggle).toBeVisible()

    // Gap between the thumb and the track's nearest edge, once the slide has ended
    const gap = () =>
      toggle.evaluate(async (el) => {
        const thumb = el.querySelector('.checkbox-input__icon')!
        await Promise.all(thumb.getAnimations().map((animation) => animation.finished))
        const t = el.querySelector('.checkbox-input__input')!.getBoundingClientRect()
        const th = thumb.getBoundingClientRect()
        return Math.min(th.left - t.left, t.right - th.right)
      })

    await expect(toggle).not.toHaveClass(/checkbox-input--checked/)
    const off = await gap()
    await toggle.locator('input').check()
    await expect(toggle).toHaveClass(/checkbox-input--checked/)
    expect(await gap()).toBe(off)
  })
})
