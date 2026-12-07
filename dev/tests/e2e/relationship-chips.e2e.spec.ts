import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { createPageWithRelatedPosts } from '../helpers/relatedPosts'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * A half-width relationship full of chips stays inside its field: the "+"
 * keeps its place at the field's right edge, and the chips truncate their
 * labels instead of squeezing their edit and remove buttons away.
 */
test.describe('Relationship chips', () => {
  let page: Page
  let pageId: number | string
  let cleanup: () => Promise<void>

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    ;({ cleanup, pageId } = await createPageWithRelatedPosts())
    const context = await browser.newContext({ viewport: { height: 1000, width: 1440 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanup()
    await cleanupTestUser()
  })

  test('the add button and the chip buttons stay in view', async () => {
    await page.goto(`http://localhost:3000/admin/collections/pages/${pageId}`)
    const field = page.locator('.field-type.relationship', { hasText: 'Related Posts' })
    await expect(field.locator('.rs__multi-value')).toHaveCount(4)

    const fieldBox = (await field.boundingBox())!
    const addBox = (await field.locator('.relationship-add-new').boundingBox())!
    expect(addBox.x + addBox.width).toBeLessThanOrEqual(fieldBox.x + fieldBox.width + 1)

    for (const button of await field
      .locator('.rs__multi-value__remove, .relationship--multi-value-label__drawer-toggler')
      .all()) {
      expect((await button.boundingBox())!.width).toBeGreaterThanOrEqual(16)
    }
  })
})
