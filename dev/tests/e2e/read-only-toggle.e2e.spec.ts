import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * A read-only checkbox field (a toggle) looks disabled: Projects' `launched` is
 * read-only, `retainer` next to it is editable.
 */
test.describe('Read-only toggle', () => {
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

  test('is faded with a muted label', async () => {
    await page.goto('http://localhost:3000/admin/collections/projects/create')
    const readOnly = page.locator('.checkbox-input--read-only:has(#field-launched)')
    const editable = page.locator('.checkbox-input:has(#field-retainer)')
    await expect(readOnly).toBeVisible()
    await expect(editable).toBeVisible()

    await expect(readOnly.locator('.checkbox-input__input')).toHaveCSS('opacity', '0.5')
    await expect(editable.locator('.checkbox-input__input')).toHaveCSS('opacity', '1')

    const muted = await page.evaluate(() => {
      const probe = document.createElement('span')
      probe.style.color = 'var(--theme-elevation-400)'
      document.body.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    })
    await expect(readOnly.locator('label')).toHaveCSS('color', muted)
    await expect(editable.locator('label')).not.toHaveCSS('color', muted)
  })
})
