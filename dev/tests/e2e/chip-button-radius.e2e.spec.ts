import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { createPageWithRelatedPosts } from '../helpers/relatedPosts'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The edit and remove buttons in a relationship's chips, which show a
 * background on hover, take the control radius instead of staying square.
 */
test.describe('Chip button radius', () => {
  let page: Page
  let pageId: number | string
  let cleanup: () => Promise<void>

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    ;({ cleanup, pageId } = await createPageWithRelatedPosts())
    const context = await browser.newContext({ viewport: { height: 1000, width: 1700 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanup()
    await cleanupTestUser()
  })

  test('chip buttons take the control radius', async () => {
    await page.goto(`http://localhost:3000/admin/collections/pages/${pageId}`)
    const field = page.locator('.field-type.relationship', { hasText: 'Related Posts' })
    await expect(field.locator('.rs__multi-value')).toHaveCount(4)

    const radius = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--pt-radius-ctl').trim(),
    )
    expect(radius).not.toBe('')
    for (const button of [
      field.locator('.relationship--multi-value-label__drawer-toggler').first(),
      field.locator('.rs__multi-value__remove').first(),
    ]) {
      await expect(button).toHaveCSS('border-radius', radius)
    }
  })
})
