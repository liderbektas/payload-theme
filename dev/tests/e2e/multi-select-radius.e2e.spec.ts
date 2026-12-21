import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { createPageWithRelatedPosts } from '../helpers/relatedPosts'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * With `radius: 'full'`, a multi select whose chips take several rows gets
 * rounded corners instead of turning into an oval; a one-line select stays
 * a pill.
 */
test.describe('Multi select radius', () => {
  let page: Page
  let pageId: number | string
  let cleanup: () => Promise<void>

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    ;({ cleanup, pageId } = await createPageWithRelatedPosts())
    const context = await browser.newContext({ viewport: { height: 1000, width: 1700 } })
    // what the header customizer stores when you pick the "full" radius
    await context.addInitScript(() => {
      localStorage.setItem('payload-theme-overrides', JSON.stringify({ radius: 'full' }))
    })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanup()
    await cleanupTestUser()
  })

  test('a tall multi select rounds its corners, a one-line select is a pill', async () => {
    await page.goto(`http://localhost:3000/admin/collections/pages/${pageId}`)
    const multi = page
      .locator('.field-type.relationship', { hasText: 'Related Posts' })
      .locator('.rs__control')
    await expect(multi.locator('.rs__multi-value')).toHaveCount(4)
    expect((await multi.boundingBox())!.height).toBeGreaterThan(80)
    await expect(multi).toHaveCSS('border-radius', '20px')

    const single = page.locator('.field-type.select', { hasText: 'Status' }).locator('.rs__control')
    await expect(single).toHaveCSS('border-radius', '999px')
  })
})
