import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** Payload sets a date picker's calendar in weight 100, too thin for its small numbers. */
test.describe('Calendar of a date picker', () => {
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

  test('has numbers in the normal weight, and the selected day in bold', async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    await page.locator('.date-time-picker input').first().click()

    const day = (number: number) =>
      page
        .locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)')
        .getByText(`${number}`, { exact: true })
    await day(10).click()
    await expect(day(10)).toHaveCSS('font-weight', '700')

    // days of another month are never today, which is bold as well
    const others = page.locator('.react-datepicker__day--outside-month')
    await expect(others.first()).toHaveCSS('font-weight', '400')
    await expect(page.locator('.react-datepicker__day-name').first()).toHaveCSS(
      'font-weight',
      '400',
    )
    await expect(page.locator('.react-datepicker__time-list-item').last()).toHaveCSS(
      'font-weight',
      '400',
    )
  })
})
