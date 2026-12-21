import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { createPageWithRelatedPosts } from '../helpers/relatedPosts'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * The tooltips of a relationship in a block row aren't cut off: the chips'
 * value container doesn't clip them, and the "+" tooltip opens to the left,
 * inside the field, instead of past the row's clipped edge.
 */
test.describe('Relationship tooltips', () => {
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

  test('chip and add button tooltips stay visible', async () => {
    await page.goto(`http://localhost:3000/admin/collections/pages/${pageId}`)
    const field = page.locator('.field-type.relationship', { hasText: 'Related Posts' })
    await expect(field.locator('.rs__multi-value')).toHaveCount(4)

    await expect(field.locator('.rs__value-container')).toHaveCSS('overflow', 'visible')

    await field.locator('.relationship-add-new__add-button').hover()
    const tooltip = field.locator('.relationship-add-new__tooltip.tooltip--show')
    await expect(tooltip).toBeVisible()
    const tooltipBox = (await tooltip.boundingBox())!
    const fieldBox = (await field.boundingBox())!
    expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(fieldBox.x + fieldBox.width + 1)
  })
})
