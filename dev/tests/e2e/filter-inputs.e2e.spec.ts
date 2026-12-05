import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The list filter's value inputs aren't inside a `.field-type`, but they look
 * like the other text inputs: control radius, next to the filter's selects.
 */
test.describe('Filter value inputs', () => {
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

  const cases = [
    { kind: 'text', collection: 'posts', field: 'title', input: '.condition-value-text' },
    { kind: 'number', collection: 'projects', field: 'budget', input: '.condition-value-number' },
    {
      kind: 'date',
      collection: 'projects',
      field: 'launchDate',
      input: '.react-datepicker__input-container input',
    },
  ]

  for (const { kind, collection, field, input } of cases) {
    test(`${kind} input`, async () => {
      // a condition in the URL opens the filter with that condition
      await page.goto(
        `http://localhost:3000/admin/collections/${collection}?where[or][0][and][0][${field}][equals]=`,
      )
      const value = page.locator(`.condition__value ${input}`)
      await expect(value).toBeVisible()
      const radius = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--pt-radius-ctl').trim(),
      )
      await expect(value).toHaveCSS('border-radius', radius)
    })
  }
})
