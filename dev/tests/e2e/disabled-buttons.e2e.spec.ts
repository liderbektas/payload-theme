import { test, expect, Locator, Page } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../../src/payload.config.js'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

/** Checks a button's colors against theme tokens, resolved where the button is. */
const expectColors = async (
  button: Locator,
  expected: Partial<Record<'background-color' | 'border-top-color' | 'color', string>>,
) => {
  for (const [property, token] of Object.entries(expected)) {
    const value = await button.evaluate((el, token) => {
      const probe = document.createElement('span')
      probe.style.color = `var(${token})`
      el.parentElement!.append(probe)
      const color = getComputedStyle(probe).color
      probe.remove()
      return color
    }, token)
    await expect(button).toHaveCSS(property, value)
  }
}

/**
 * On a published post without changes Save Draft (secondary) and Publish
 * (primary) are disabled, and should look it until something changes.
 */
test.describe('Disabled buttons', () => {
  let page: Page
  let postID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    const post = await payload.create({
      collection: 'posts',
      data: { title: 'Disabled buttons', status: 'published', _status: 'published' },
    })
    postID = post.id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await cleanupTestUser()
  })

  test('are muted, also on hover, until the document changes', async () => {
    await page.goto(`http://localhost:3000/admin/collections/posts/${postID}`)
    // so a hover color would show right away
    await page.addStyleTag({ content: '* { transition: none !important }' })
    const saveDraft = page.locator('#action-save-draft')
    const publish = page.locator('#action-save')
    const saveDraftColors = {
      'border-top-color': '--theme-elevation-100',
      color: '--theme-elevation-400',
    }
    const publishColors = {
      'background-color': '--theme-elevation-100',
      color: '--theme-elevation-500',
    }

    await expect(saveDraft).toBeDisabled()
    await expect(publish).toBeDisabled()
    await expectColors(saveDraft, saveDraftColors)
    await expectColors(publish, publishColors)

    await saveDraft.hover({ force: true })
    await expectColors(saveDraft, saveDraftColors)
    await publish.hover({ force: true })
    await expectColors(publish, publishColors)

    await page.mouse.move(0, 0)
    await page.locator('#field-title').fill('Disabled buttons, changed')
    await expect(saveDraft).toBeEnabled()
    await expect(publish).toBeEnabled()
    await expectColors(saveDraft, { color: '--theme-text' })
    await expectColors(publish, {
      'background-color': '--pt-accent',
      color: '--pt-accent-contrast',
    })
  })
})
