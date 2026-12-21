import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * react-select's control wears the input frame and focus ring; the search
 * input inside it must not get a frame of its own.
 */
test.describe('Select', () => {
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

  test('the search input has no frame or focus ring of its own', async () => {
    await page.goto('http://localhost:3000/admin/collections/projects/create')
    const field = page.locator('.field-type.select', { hasText: 'Services' })
    const input = field.locator('.rs__control input.rs__input')
    await input.focus()

    await expect(field.locator('.rs__control')).toHaveClass(/rs__control--is-focused/)
    await expect(input).toHaveCSS('box-shadow', 'none')
    await expect(input).toHaveCSS('border-top-width', '0px')
  })
})
