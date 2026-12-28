import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * On a phone the actions of an array or blocks field stay readable and in view.
 * German, because its labels are longer.
 */
test.describe('Array and blocks field actions on a phone', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const context = await browser.newContext({ viewport: { height: 844, width: 390 } })
    await context.addCookies([{ name: 'payload-lng', value: 'de', url: 'http://localhost:3000' }])
    page = await context.newPage()
    await login({ page, user: testUser })
    await page.goto('http://localhost:3000/admin/collections/pages')
    await page.locator('.table tbody tr a').first().click()
    await expect(page.locator('.doc-controls__controls')).toBeVisible()
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('the actions of a blocks field stay on one line, inside the field', async () => {
    // measure again until the page has settled
    await expect(async () => {
      const header = page.locator('.blocks-field__header-wrap').first()
      const box = (await header.boundingBox())!
      const actions = header.locator('button.blocks-field__header-action')
      await expect(actions).toHaveCount(2)
      for (const action of await actions.all()) {
        const { height, width, x } = (await action.boundingBox())!
        expect(x).toBeGreaterThanOrEqual(box.x)
        expect(x + width).toBeLessThanOrEqual(box.x + box.width)
        // a label broken over two lines makes the button about 48px high
        expect(height).toBeLessThan(35)
      }
    }).toPass({ timeout: 5000 })
  })

  test('the label of a blocks field lines up with its actions', async () => {
    const header = page.locator('.blocks-field__header-wrap').first()
    const middle = (selector: string) =>
      header
        .locator(selector)
        .first()
        .evaluate((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          const { height, top } = range.getBoundingClientRect()
          return top + height / 2
        })
    await expect(async () => {
      const label = await middle('.field-label')
      const action = await middle('button.blocks-field__header-action')
      expect(Math.abs(label - action)).toBeLessThan(1)
    }).toPass({ timeout: 5000 })
  })
})
