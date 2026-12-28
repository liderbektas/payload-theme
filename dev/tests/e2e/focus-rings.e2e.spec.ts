import { test, expect, Locator, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** How far the element's focus ring sticks out of the nearest ancestor that clips. */
const ringOverflow = (locator: Locator) =>
  locator.evaluate((el) => {
    const { outlineOffset, outlineStyle, outlineWidth } = getComputedStyle(el)
    if (outlineStyle === 'none') return 'no focus ring'
    const ring = parseFloat(outlineWidth) + parseFloat(outlineOffset)
    let clip = el.parentElement
    while (clip && getComputedStyle(clip).overflowY === 'visible') clip = clip.parentElement
    if (!clip) return 0
    const inner = el.getBoundingClientRect()
    const outer = clip.getBoundingClientRect()
    return Math.max(
      0,
      outer.top - (inner.top - ring),
      outer.left - (inner.left - ring),
      inner.right + ring - outer.right,
      inner.bottom + ring - outer.bottom,
    )
  })

/** The focus rings of controls at the edge of something that clips stay whole. */
test.describe('Focus rings', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 1000, width: 1440 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('of a tab', async () => {
    await page.goto('http://localhost:3000/admin/collections/projects/create')
    const tab = page.locator('.tabs-field__tab-button').first()
    await expect(tab).toBeVisible()
    await page.keyboard.press('Tab') // so focus() counts as keyboard focus
    await tab.focus()
    expect(await ringOverflow(tab)).toBe(0)
  })

  test("of a row's header", async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    await page.locator('#field-gallery .array-field__add-row').click()
    const toggle = page.locator('#field-gallery .collapsible__toggle')
    await expect(toggle).toBeVisible()
    await page.keyboard.press('Tab')
    await toggle.focus()
    expect(await ringOverflow(toggle)).toBe(0)
  })
})
