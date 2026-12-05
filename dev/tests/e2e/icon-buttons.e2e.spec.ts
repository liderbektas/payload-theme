import { test, expect, Page } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Icon buttons that only show a background on hover take the control radius,
 * like every other button.
 */
test.describe('Icon buttons', () => {
  let page: Page
  let radius: string
  let postID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    // Preview and the dots menu only show for a saved document
    postID = (await payload.create({ collection: 'posts', data: { title: 'Icon buttons' } })).id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await cleanupTestUser()
  })

  test.beforeEach(async () => {
    await page.goto(`http://localhost:3000/admin/collections/posts/${postID}`)
    await expect(page.locator('.doc-controls')).toBeVisible()
    radius = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--pt-radius-ctl').trim(),
    )
  })

  test('Live Preview, Preview and the dots menu', async () => {
    for (const selector of ['.live-preview-toggler', '.preview-btn', '.doc-controls__dots']) {
      await expect(page.locator(selector)).toHaveCSS('border-radius', radius)
    }
  })

  test("a single-value relationship's edit button", async () => {
    const field = page.locator('.field-type.relationship', { hasText: 'Author' })
    await field.locator('.rs__control').click()
    await page.locator('.rs__option').first().click()
    await expect(field.locator('.relationship--single-value__drawer-toggler')).toHaveCSS(
      'border-radius',
      radius,
    )
  })
})
