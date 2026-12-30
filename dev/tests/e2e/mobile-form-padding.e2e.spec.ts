import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** On phones the cards of a form have less padding, to leave room for the fields. */
test.describe('Padding around fields on small screens', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext()
    page = await context.newPage()
    await login({ page, user: testUser })
    await page.goto('http://localhost:3000/admin/collections/posts')
    await page.locator('.table tbody tr a').first().click()
    await expect(page.locator('#field-title')).toBeVisible()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  const paddings = () =>
    page.evaluate(() =>
      [
        '.document-fields__fields',
        '.group-field--top-level',
        '.document-fields__sidebar-fields',
        '.blocks-field__rows .collapsible__content',
      ].map((selector) => {
        const { paddingLeft, paddingRight } = getComputedStyle(document.querySelector(selector)!)
        return `${paddingLeft} ${paddingRight}`
      }),
    )

  test('is smaller up to 768px wide', async () => {
    await page.setViewportSize({ width: 390, height: 800 })
    await expect.poll(paddings).toEqual(['16px 16px', '16px 16px', '16px 16px', '14px 14px'])

    await page.setViewportSize({ width: 769, height: 800 })
    await expect.poll(paddings).toEqual(['32px 32px', '26px 26px', '26px 26px', '18px 18px'])
  })
})
