import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/**
 * Block, array and collapsible cards clip their content to round their
 * corners. Rich text editors inside them render their menus in the card too,
 * so those menus must not be cut off.
 */
test.describe('Structured fields', () => {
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

  test("a rich text editor's slash menu isn't clipped by its block card", async () => {
    await page.goto('http://localhost:3000/admin/collections/posts/create')
    await page.locator('.blocks-field__drawer-toggler').click()
    await page.locator('.blocks-drawer__block', { hasText: 'Content' }).first().click()

    const editor = page.locator('.blocks-field__rows .rich-text-lexical [contenteditable="true"]')
    await editor.click()
    await page.keyboard.type('/')
    const menu = page.locator('.slash-menu-popup')
    await expect(menu).toBeVisible()

    // every corner of the menu is painted by the menu itself, not by whatever
    // lies behind a clipping card
    const hits = await menu.evaluate((el) => {
      const { top, right, bottom, left } = el.getBoundingClientRect()
      return [
        [left + 4, top + 4],
        [right - 4, top + 4],
        [left + 4, bottom - 4],
        [right - 4, bottom - 4],
      ].map(([x, y]) => el.contains(document.elementFromPoint(x, y)))
    })
    expect(hits).toEqual([true, true, true, true])
  })

  // runs on the block added above, which doesn't clip because of its editor
  test("an unclipped card's first row keeps its rounded corners", async () => {
    await page.keyboard.press('Escape')
    const list = page.locator('.blocks-field__rows').first()
    const row = list.locator('> :first-child > .collapsible')
    const header = row.locator('> .collapsible__toggle-wrap')
    await expect(list).toHaveCSS('overflow', 'visible')

    // the list's inner radius: its own radius minus its border
    const inner = await list.evaluate((el) => {
      const style = getComputedStyle(el)
      return `${parseFloat(style.borderTopLeftRadius) - parseFloat(style.borderTopWidth)}px`
    })
    expect(parseFloat(inner)).toBeGreaterThan(0)
    // the row being edited is washed, the hovered header too
    await expect(row).toHaveCSS('border-top-right-radius', inner)
    await expect(header).toHaveCSS('border-top-right-radius', inner)
  })
})
