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
 * Disabled buttons look disabled, also on hover: Save Draft (secondary) and
 * Publish (primary) of a post without changes, and the pills of an empty trash
 * and of a trashed, so read-only, project.
 */
test.describe('Disabled buttons', () => {
  let page: Page
  let postID: number
  let projectID: number

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    const payload = await getPayload({ config })
    const post = await payload.create({
      collection: 'posts',
      data: { title: 'Disabled buttons', status: 'published', _status: 'published' },
    })
    postID = post.id
    const project = await payload.create({
      collection: 'projects',
      data: { name: 'Disabled buttons', client: 'Client', stage: 'discovery' },
    })
    projectID = project.id
    const context = await browser.newContext({ viewport: { height: 1000, width: 1600 } })
    page = await context.newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    await payload.delete({ collection: 'posts', id: postID })
    await payload.delete({ collection: 'projects', id: projectID, trash: true })
    await cleanupTestUser()
  })

  test('Save Draft and Publish are muted until the document changes', async () => {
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

  test('Empty Trash is muted while the trash is empty', async () => {
    await page.goto('http://localhost:3000/admin/collections/projects/trash')
    await page.addStyleTag({ content: '* { transition: none !important }' })
    const emptyTrash = page.locator('#empty-trash-button')
    const colors = {
      'background-color': '--theme-elevation-0',
      'border-top-color': '--theme-elevation-100',
      color: '--theme-elevation-400',
    }
    await expect(emptyTrash).toBeDisabled()
    await expectColors(emptyTrash, colors)
    await emptyTrash.hover({ force: true })
    await expectColors(emptyTrash, colors)
  })

  test('the buttons of a read-only upload field are muted', async () => {
    const payload = await getPayload({ config })
    await payload.update({
      collection: 'projects',
      id: projectID,
      data: { deletedAt: new Date().toISOString() },
    })
    await page.goto(`http://localhost:3000/admin/collections/projects/trash/${projectID}`)
    await page.addStyleTag({ content: '* { transition: none !important }' })
    const colors = {
      'background-color': '--theme-elevation-100',
      color: '--theme-elevation-500',
    }
    for (const name of ['createNewToggler', 'listToggler']) {
      const button = page.locator(`#field-cover .upload__${name}`)
      await expect(button).toBeDisabled()
      await expectColors(button, colors)
      await button.hover({ force: true })
      await expectColors(button, colors)
    }
  })
})
