import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Next to a live preview the form is narrow, however wide the window is: its
 * fields stack and the sidebar's card sits below the main card (#55).
 */
test.describe('Form next to a live preview', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 1000, width: 1500 } })
    page = await context.newPage()
    await login({ page, user: testUser })
    await page.goto('http://localhost:3000/admin/collections/posts')
    await page.locator('.table tbody tr a').first().click()
    await expect(page.locator('#field-title')).toBeVisible()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  const columns = () =>
    page
      .locator('.document-fields__fields.render-fields')
      .first()
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)

  /** Payload saves whether the preview is open: wait, or it still writes while cleaning up. */
  const togglePreview = async () => {
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes('/api/payload-preferences/') &&
        response.request().method() === 'POST',
    )
    await page.locator('#live-preview-toggler').click()
    await saved
  }

  test('stacks its fields and lines up the sidebar', async () => {
    await expect.poll(columns).toBe(2)

    await togglePreview()
    await expect(page.locator('.live-preview-window')).toBeVisible()
    await expect.poll(columns).toBe(1)

    const main = (await page.locator('.document-fields__fields').first().boundingBox())!
    const sidebar = (await page.locator('.document-fields__sidebar-fields').boundingBox())!
    expect(sidebar.y).toBeGreaterThan(main.y + main.height)
    expect(Math.abs(sidebar.x - main.x)).toBeLessThan(1)
    expect(Math.abs(sidebar.width - main.width)).toBeLessThan(1)

    await togglePreview()
    await expect(page.locator('.live-preview-window')).toBeHidden()
    await expect.poll(columns).toBe(2)
  })
})
