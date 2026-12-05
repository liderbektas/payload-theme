import { test, expect } from '@playwright/test'

/**
 * The logged-out pages get the theme's `--pt-*` tokens too. Payload strips
 * `admin.custom` from their client config, so the tokens have to come from the
 * server. The login page has its own hero; forgot and reset password don't.
 */
test.describe('Logged-out pages', () => {
  for (const [name, path] of [
    ['login', '/admin/login'],
    ['forgot password', '/admin/forgot'],
    ['reset password', '/admin/reset/not-a-real-token'],
  ]) {
    test(`${name} has the theme's tokens`, async ({ page }) => {
      await page.goto(`http://localhost:3000${path}`)
      await expect(page.locator('.template-minimal form')).toBeVisible()
      const accent = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--pt-accent').trim(),
      )
      expect(accent).not.toBe('')
    })
  }
})
