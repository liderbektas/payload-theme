import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Array rows sit in a card that clips its content to round its corners. A
 * date picker's calendar is rendered inside that card and is taller than a
 * row, so it must not be cut off.
 */
test.describe('Date picker in an array row', () => {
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

  test("the calendar isn't clipped by the card", async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    await page.locator('#field-gallery .array-field__add-row').click()

    const list = page.locator('#field-gallery .array-field__draggable-rows')
    await expect(list).toHaveCSS('overflow', 'hidden')
    await list.locator('.date-time-picker input').click()
    const calendar = list.locator('.react-datepicker')
    await expect(calendar).toBeVisible()

    // every corner of the calendar is painted by the calendar itself, not by
    // whatever lies behind a clipping card
    await expect
      .poll(() =>
        calendar.evaluate((el) => {
          const { top, right, bottom, left } = el.getBoundingClientRect()
          return [
            [left + 8, top + 8],
            [right - 8, top + 8],
            [left + 8, bottom - 8],
            [right - 8, bottom - 8],
          ].map(([x, y]) => el.contains(document.elementFromPoint(x, y)))
        }),
      )
      .toEqual([true, true, true, true])

    // closed again, the card goes back to clipping
    await page.keyboard.press('Escape')
    await expect(calendar).toBeHidden()
    await expect(list).toHaveCSS('overflow', 'hidden')
  })
})
