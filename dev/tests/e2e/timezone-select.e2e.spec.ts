import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Payload draws the timezone select without a border, background or side
 * padding. With the theme's select border it gets the background and padding
 * of the other selects, so its text and chevron don't touch the border.
 */
test.describe('Timezone select', () => {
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

  test('in the Schedule Publish drawer', async () => {
    await page.goto('http://localhost:3000/admin/collections/pages')
    await page.locator('.table tbody tr a').first().click()

    const select = page.locator('.field-type .react-select .rs__control').first()
    await expect(select).toBeVisible()
    const { background, paddingLeft, paddingRight } = await select.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        background: style.backgroundColor,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
      }
    })

    await page.locator('#action-save-popup .popup-button').click()
    await page.locator('#schedule-publish').click()

    const timezone = page.locator('.timezone-picker-wrapper .timezone-picker .rs__control')
    await expect(timezone).toBeVisible()
    await expect(timezone).toHaveCSS('background-color', background)
    await expect(timezone).toHaveCSS('padding-left', paddingLeft)
    await expect(timezone).toHaveCSS('padding-right', paddingRight)
  })
})
