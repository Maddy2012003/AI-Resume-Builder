/**
 * Frontend UI tests — Playwright browser tests
 * Tests: page load, layout, agent selector, tabs, editor, preview, dialogs
 */
import { test, expect } from '@playwright/test'

test.describe('Frontend — Page Load & Layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Wait for the app shell to be rendered
    await page.waitForSelector('header', { timeout: 10_000 })
  })

  test('page title is ResumeAI', async ({ page }) => {
    await expect(page).toHaveTitle(/ResumeAI/i)
  })

  test('TopBar renders logo and brand name', async ({ page }) => {
    const topbar = page.locator('header')
    await expect(topbar).toBeVisible()
    await expect(topbar.getByText('ResumeAI')).toBeVisible()
  })

  test('TopBar has template picker button', async ({ page }) => {
    // The template dropdown trigger
    const templateBtn = page.locator('header button', { hasText: /template|classic|modern|minimal/i })
    await expect(templateBtn.first()).toBeVisible()
  })

  test('TopBar has Compile and Download buttons', async ({ page }) => {
    await expect(page.locator('header button', { hasText: /compile/i })).toBeVisible()
    await expect(page.locator('header button', { hasText: /download/i })).toBeVisible()
  })

  test('Download button is disabled before first compile', async ({ page }) => {
    const download = page.locator('header button', { hasText: /download/i })
    await expect(download).toBeDisabled()
  })

  test('StatusBar is visible at bottom', async ({ page }) => {
    // Status bar contains LaTeX label
    const statusBar = page.locator('text=LaTeX').last()
    await expect(statusBar).toBeVisible()
  })

  test('left and right panels are visible', async ({ page }) => {
    // The resizable panel group should render two panels
    await expect(page.locator('[data-group]')).toBeVisible()
  })
})

test.describe('Frontend — Tab Switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('Chat and LaTeX Editor tabs are visible', async ({ page }) => {
    await expect(page.locator('button', { hasText: 'AI Chat' })).toBeVisible()
    await expect(page.locator('button', { hasText: 'LaTeX Editor' })).toBeVisible()
  })

  test('AI Chat tab is active by default', async ({ page }) => {
    const chatTab = page.locator('button', { hasText: 'AI Chat' })
    // Active tab has brand border — check it has a distinguishing class or style
    await expect(chatTab).toHaveClass(/border-/)
  })

  test('clicking LaTeX Editor tab switches content', async ({ page }) => {
    await page.locator('button', { hasText: 'LaTeX Editor' }).click()
    // Monaco editor container should appear
    await expect(page.locator('.monaco-editor')).toBeVisible({ timeout: 8_000 })
  })

  test('Ctrl+K toggles between tabs', async ({ page }) => {
    // Start on Chat
    await expect(page.locator('button', { hasText: 'AI Chat' })).toBeVisible()
    // Press Ctrl+K
    await page.keyboard.press('Control+k')
    // Should now show editor
    await expect(page.locator('.monaco-editor')).toBeVisible({ timeout: 8_000 })
    // Press again — back to chat
    await page.keyboard.press('Control+k')
    await expect(page.locator('.monaco-editor')).toBeHidden({ timeout: 5_000 })
  })
})

test.describe('Frontend — Agent Selector', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('agent selector shows active agent name', async ({ page }) => {
    // ResumeArchitect is the default agent — use first() since name appears in both label and card
    await expect(page.locator('text=ResumeArchitect').first()).toBeVisible()
  })

  test('all 10 agents render as cards', async ({ page }) => {
    const agentNames = [
      'ResumeArchitect',
      'ContentPolisher',
      'ATS Optimizer',
      'Achievement Quantifier',
      'SkillsMapper',
      'FormatStylist',
      'KeywordHunter',
      'CareerStoryteller',
      'GrammarGuardian',
      'IndustryExpert',
    ]
    for (const name of agentNames) {
      // Agent names are split by camelCase in card — check at least first word
      const firstWord = name.split(/(?=[A-Z])/)[0]
      await expect(page.locator(`text=${firstWord}`).first()).toBeVisible()
    }
  })

  test('clicking an agent card makes it active', async ({ page }) => {
    // Click on Content Polisher area
    const cards = page.locator('button[class*="rounded-xl"]')
    const count = await cards.count()
    expect(count).toBeGreaterThan(1)

    // Click the second agent card
    await cards.nth(1).click()
    // The second agent (ContentPolisher) info should now appear
    await expect(page.locator('text=ContentPolisher').first()).toBeVisible()
  })
})

test.describe('Frontend — Chat Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('shows API key required prompt when no key is set', async ({ page }) => {
    // Clear any stored key
    await page.evaluate(() => localStorage.removeItem('resumeai_anthropic_key'))
    await page.reload()
    await page.waitForSelector('header')
    // Should show API key prompt
    await expect(page.locator('text=/API Key/i').first()).toBeVisible()
  })

  test('suggested prompts are visible when conversation is empty', async ({ page }) => {
    // Set a dummy API key so chat panel shows
    await page.evaluate(() => localStorage.setItem('resumeai_anthropic_key', 'sk-test-dummy'))
    await page.reload()
    await page.waitForSelector('header')
    // Suggested prompts should be visible
    await expect(page.locator('text=/Review my overall structure|Polish my work|Paste a job/i').first()).toBeVisible({ timeout: 5_000 })
  })

  test('chat input is present when API key is set', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('resumeai_anthropic_key', 'sk-test-dummy'))
    await page.reload()
    await page.waitForSelector('header')
    await expect(page.locator('textarea')).toBeVisible()
  })

  test('chat input send button is disabled when empty', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('resumeai_anthropic_key', 'sk-test-dummy'))
    await page.reload()
    await page.waitForSelector('header')
    const sendBtn = page.locator('textarea + * button, textarea ~ button').first()
    // Button should be in a disabled/low-opacity state
    const opacity = await sendBtn.evaluate((el) => getComputedStyle(el).opacity)
    expect(parseFloat(opacity)).toBeLessThan(1)
  })

  test('typing in chat input enables send button', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('resumeai_anthropic_key', 'sk-test-dummy'))
    await page.reload()
    await page.waitForSelector('header')
    await page.locator('textarea').fill('Help me improve my resume')
    const sendBtn = page.locator('textarea').locator('..').locator('button')
    const opacity = await sendBtn.evaluate((el) => getComputedStyle(el).opacity)
    expect(parseFloat(opacity)).toBeGreaterThanOrEqual(1)
  })
})

test.describe('Frontend — LaTeX Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
    await page.locator('button', { hasText: 'LaTeX Editor' }).click()
    await page.waitForSelector('.monaco-editor', { timeout: 8_000 })
  })

  test('Monaco editor loads with LaTeX content', async ({ page }) => {
    const editor = page.locator('.monaco-editor')
    await expect(editor).toBeVisible()
    // Monaco virtualises lines — check at least one view-line has text
    await page.waitForFunction(
      () => document.querySelectorAll('.view-line').length > 0,
      { timeout: 6_000 }
    )
    const lineCount = await page.locator('.view-line').count()
    expect(lineCount).toBeGreaterThan(0)
  })

  test('editor toolbar is visible with font size controls', async ({ page }) => {
    await expect(page.locator('text=LaTeX Editor').first()).toBeVisible()
    // Font size controls (- and + buttons)
    const minusBtn = page.locator('button[class*="h-7"]').filter({ hasText: '' }).first()
    await expect(minusBtn).toBeVisible()
  })

  test('editor toolbar has Compile button', async ({ page }) => {
    const compileBtn = page.locator('button', { hasText: /compile/i }).last()
    await expect(compileBtn).toBeVisible()
  })
})

test.describe('Frontend — Preview Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('preview panel toolbar is visible', async ({ page }) => {
    await expect(page.locator('text=PDF Preview')).toBeVisible()
  })

  test('zoom controls are present', async ({ page }) => {
    // Zoom percentage label
    await expect(page.locator('text=/\\d+%/')).toBeVisible()
  })

  test('shows empty state when no PDF compiled', async ({ page }) => {
    await expect(page.locator('text=/No preview yet|Compiling/i').first()).toBeVisible()
  })
})

test.describe('Frontend — Settings Dialog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('settings gear opens API key dialog', async ({ page }) => {
    const settingsBtn = page.getByRole('button', { name: 'Open settings' })
    await settingsBtn.click()
    // Use the dialog heading specifically to avoid matching the chat panel text
    await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeVisible({ timeout: 3_000 })
  })

  test('API key dialog has input and save button', async ({ page }) => {
    const settingsBtn = page.getByRole('button', { name: 'Open settings' })
    await settingsBtn.click()
    await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeVisible({ timeout: 3_000 })
    await expect(page.locator('input[type="password"], input[type="text"]').first()).toBeVisible()
    await expect(page.locator('button', { hasText: /Save/i })).toBeVisible()
  })

  test('API key dialog can be closed with Cancel', async ({ page }) => {
    const settingsBtn = page.getByRole('button', { name: 'Open settings' })
    await settingsBtn.click()
    await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeVisible({ timeout: 3_000 })
    await page.locator('button', { hasText: /Cancel/i }).click()
    await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeHidden({ timeout: 2_000 })
  })
})

test.describe('Frontend — Template Picker', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
  })

  test('template dropdown opens and shows templates', async ({ page }) => {
    // Click template button in topbar
    const templateBtn = page.locator('header button', { hasText: /template|classic|modern|minimal/i }).first()
    await templateBtn.click()
    // Dropdown items should appear
    await expect(page.locator('text=Classic').first()).toBeVisible({ timeout: 3_000 })
    await expect(page.locator('text=Modern').first()).toBeVisible()
    await expect(page.locator('text=Minimal').first()).toBeVisible()
  })

  test('selecting a template changes the active template name in topbar', async ({ page }) => {
    // Pick Modern from dropdown
    const templateBtn = page.locator('header button', { hasText: /template|classic|modern|minimal/i }).first()
    await templateBtn.click()
    await page.locator('[role="menuitem"]', { hasText: 'Modern' }).click()
    // The dropdown trigger button text should now say "Modern"
    await expect(
      page.locator('header button', { hasText: /modern/i }).first()
    ).toBeVisible({ timeout: 5_000 })
  })
})

test.describe('Frontend — Panel Resizer', () => {
  test('resizable handle is present between panels', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')
    // The Separator/divider between panels
    const handle = page.locator('[data-group] + *, [data-separator]').first()
    await expect(handle).toBeVisible()
  })
})
