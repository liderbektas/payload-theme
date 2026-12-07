import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The Schedule Publish drawer's time input isn't inside a `.field-type`, but
 * it looks like the other text inputs: control radius.
 */
test.describe('Schedule Publish drawer', () => {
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

  test('time input', async () => {
    await page.goto('http://localhost:3000/admin/collections/pages')
    await page.locator('.table tbody tr a').first().click()
    await page.locator('#action-save-popup .popup-button').click()
    await page.locator('#schedule-publish').click()

    const input = page.locator(
      '.schedule-publish__scheduler .react-datepicker__input-container input',
    )
    await expect(input).toBeVisible()
    const radius = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--pt-radius-ctl').trim(),
    )
    await expect(input).toHaveCSS('border-radius', radius)
  })
})
