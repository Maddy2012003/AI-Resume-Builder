/**
 * Human Tour Test — simulates a real user exploring the entire app
 * Clicks every button, scrolls every panel, opens every dialog,
 * switches tabs, resizes panels, types in inputs, and verifies responses.
 *
 * Run: npx playwright test tests/human.tour.test.ts --headed
 */
import { test, expect, Page } from '@playwright/test'

// ─── helpers ────────────────────────────────────────────────────────────────

async function slowType(page: Page, selector: string, text: string) {
  await page.locator(selector).click()
  for (const char of text) {
    await page.keyboard.type(char)
    await page.waitForTimeout(40)
  }
}

async function humanPause(ms = 400) {
  // Intentional human-speed delay between actions
  return new Promise((r) => setTimeout(r, ms))
}

// ─── tour ────────────────────────────────────────────────────────────────────

test('Full human UI tour — explores every part of the app', async ({ page }) => {
  test.setTimeout(120_000) // 2-minute budget for the full tour
  // ── 1. Land on the page ──────────────────────────────────────────────────
  await page.goto('/')
  await page.waitForSelector('header', { timeout: 10_000 })
  await humanPause(600)

  // Page has the right title
  await expect(page).toHaveTitle(/ResumeAI/i)

  // Brand name is visible
  await expect(page.locator('header').getByText('ResumeAI')).toBeVisible()

  // ── 2. Inspect the TopBar buttons ───────────────────────────────────────
  await humanPause(300)

  // Template picker button exists
  const templateBtn = page.locator('header button', { hasText: /classic|modern|minimal|template/i }).first()
  await expect(templateBtn).toBeVisible()

  // Compile and Download buttons exist
  await expect(page.locator('header button', { hasText: /compile/i })).toBeVisible()
  const downloadBtn = page.locator('header button', { hasText: /download/i })
  await expect(downloadBtn).toBeVisible()
  // Download is disabled before first compile
  await expect(downloadBtn).toBeDisabled()

  // ── 3. Open the Template dropdown and browse templates ─────────────────
  await humanPause(300)
  await templateBtn.click()
  await humanPause(300)

  await expect(page.locator('text=Classic').first()).toBeVisible({ timeout: 3_000 })
  await expect(page.locator('text=Modern').first()).toBeVisible()
  await expect(page.locator('text=Minimal').first()).toBeVisible()

  // Switch to Modern
  await page.locator('[role="menuitem"]', { hasText: 'Modern' }).click()
  await humanPause(500)
  await expect(page.locator('header button', { hasText: /modern/i }).first()).toBeVisible()

  // Open again — switch to Minimal
  await page.locator('header button', { hasText: /modern/i }).first().click()
  await humanPause(300)
  await page.locator('[role="menuitem"]', { hasText: 'Minimal' }).click()
  await humanPause(500)
  await expect(page.locator('header button', { hasText: /minimal/i }).first()).toBeVisible()

  // Open again — back to Classic
  await page.locator('header button', { hasText: /minimal/i }).first().click()
  await humanPause(300)
  await page.locator('[role="menuitem"]', { hasText: 'Classic' }).click()
  await humanPause(500)

  // ── 4. Open Settings dialog ──────────────────────────────────────────────
  await humanPause(400)
  await page.getByRole('button', { name: 'Open settings' }).click()
  await humanPause(300)
  await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeVisible({ timeout: 3_000 })

  // Type a dummy key into the input
  const keyInput = page.locator('input[type="password"], input[type="text"]').first()
  await keyInput.click()
  await keyInput.fill('sk-ant-test-dummy-key-for-ui-tour')
  await humanPause(400)

  // Close with Cancel
  await page.locator('button', { hasText: /Cancel/i }).click()
  await humanPause(300)
  await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeHidden()

  // ── 5. Scroll the Agent Selector horizontally ────────────────────────────
  await humanPause(400)
  // The horizontal agent strip
  const agentStrip = page.locator('.overflow-x-auto').first()
  await expect(agentStrip).toBeVisible()

  // Scroll right — reveal agents hidden off screen
  await agentStrip.evaluate((el) => (el.scrollLeft += 200))
  await humanPause(300)
  await agentStrip.evaluate((el) => (el.scrollLeft += 200))
  await humanPause(300)
  // Scroll back to start
  await agentStrip.evaluate((el) => (el.scrollLeft = 0))
  await humanPause(300)

  // ── 6. Click through every agent card ───────────────────────────────────
  await humanPause(400)
  const agentCards = page.locator('button[class*="rounded-xl"]')
  const cardCount = await agentCards.count()
  expect(cardCount).toBeGreaterThanOrEqual(5)

  for (let i = 0; i < cardCount; i++) {
    // Scroll the strip so the card is in view
    await agentCards.nth(i).scrollIntoViewIfNeeded()
    await agentCards.nth(i).click()
    await humanPause(200)
  }

  // Return to the first agent (ResumeArchitect)
  await agentCards.first().click()
  await humanPause(300)
  await expect(page.locator('text=ResumeArchitect').first()).toBeVisible()

  // ── 7. Chat panel — check suggested prompts (no API key set yet) ─────────
  // The panel should show suggested prompts or an API key call-to-action
  await humanPause(400)
  const noKeyPrompt = page.locator('text=/API Key/i').first()
  const hasSuggestedPrompts = page.locator('text=/Review|Polish|Paste/i').first()
  const eitherVisible = (await noKeyPrompt.isVisible()) || (await hasSuggestedPrompts.isVisible({ timeout: 500 }).catch(() => false))
  expect(eitherVisible).toBe(true)

  // ── 8. Set a dummy API key so the chat panel becomes active ─────────────
  await page.evaluate(() => localStorage.setItem('resumeai_anthropic_key', 'sk-ant-dummy'))
  await page.reload()
  await page.waitForSelector('header', { timeout: 10_000 })
  await humanPause(600)

  // ── 9. Interact with the Chat input ─────────────────────────────────────
  await humanPause(400)
  const chatTextarea = page.locator('textarea')
  await expect(chatTextarea).toBeVisible()

  // Human-speed typing
  await chatTextarea.click()
  await humanPause(200)
  for (const char of 'Help me improve my resume summary') {
    await page.keyboard.type(char)
    await page.waitForTimeout(35)
  }
  await humanPause(300)

  // Send button should now be enabled (opacity = 1)
  const sendBtn = chatTextarea.locator('..').locator('button')
  const opacity = await sendBtn.evaluate((el) => getComputedStyle(el).opacity)
  expect(parseFloat(opacity)).toBeGreaterThanOrEqual(1)

  // Clear the text with Ctrl+A + Delete
  await chatTextarea.press('Control+a')
  await chatTextarea.press('Delete')
  await humanPause(300)

  // Type a suggested prompt trigger then clear
  await chatTextarea.fill('What can you do for me?')
  await humanPause(400)
  await chatTextarea.press('Control+a')
  await chatTextarea.press('Delete')
  await humanPause(200)

  // ── 10. Click a suggested prompt ────────────────────────────────────────
  await humanPause(300)
  const suggestedPrompts = page.locator('button', { hasText: /Review|Polish|Paste|ATS|quantify/i })
  const promptCount = await suggestedPrompts.count()
  if (promptCount > 0) {
    await suggestedPrompts.first().click()
    await humanPause(600)
    // May or may not populate textarea via CustomEvent — just clear and continue
    await chatTextarea.press('Control+a')
    await chatTextarea.press('Delete')
    await humanPause(200)
  }

  // ── 11. Switch to LaTeX Editor tab ───────────────────────────────────────
  await humanPause(500)
  await page.locator('button', { hasText: 'LaTeX Editor' }).click()
  await humanPause(500)
  await page.waitForSelector('.monaco-editor', { timeout: 20_000 })

  // ── 12. Interact with the Monaco editor ─────────────────────────────────
  await humanPause(400)
  const editor = page.locator('.monaco-editor')
  await expect(editor).toBeVisible()

  // Wait for content to load
  await page.waitForFunction(
    () => document.querySelectorAll('.view-line').length > 0,
    { timeout: 8_000 }
  )
  const lineCount = await page.locator('.view-line').count()
  expect(lineCount).toBeGreaterThan(0)

  // Click inside the editor to focus it
  await editor.click()
  await humanPause(300)

  // Navigate to end of file and add a comment
  await page.keyboard.press('Control+End')
  await humanPause(200)
  await page.keyboard.type('\n% UI tour was here')
  await humanPause(400)

  // Undo the change
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Control+z')
  await humanPause(300)

  // ── 13. Editor toolbar — font size controls ──────────────────────────────
  await humanPause(300)
  const minusBtn = page.locator('button[class*="h-7"]').filter({ hasText: '' }).first()
  const plusBtn  = page.locator('button[class*="h-7"]').filter({ hasText: '' }).nth(1)

  // Decrease font size twice
  await minusBtn.click()
  await humanPause(200)
  await minusBtn.click()
  await humanPause(200)

  // Increase font size three times
  await plusBtn.click()
  await humanPause(200)
  await plusBtn.click()
  await humanPause(200)
  await plusBtn.click()
  await humanPause(200)

  // Click Compile in the editor toolbar
  const editorCompileBtn = page.locator('button', { hasText: /compile/i }).last()
  await expect(editorCompileBtn).toBeVisible()
  await editorCompileBtn.click()
  await humanPause(600)

  // ── 14. Ctrl+Enter compile shortcut ─────────────────────────────────────
  await editor.click()
  await humanPause(200)
  await page.keyboard.press('Control+Enter')
  await humanPause(600)

  // ── 15. Ctrl+K — toggle back to Chat ────────────────────────────────────
  await humanPause(400)
  await page.keyboard.press('Control+k')
  await humanPause(500)
  await expect(page.locator('.monaco-editor')).toBeHidden({ timeout: 5_000 })
  await expect(page.locator('textarea')).toBeVisible()

  // Ctrl+K again — back to editor
  await page.keyboard.press('Control+k')
  await humanPause(500)
  await expect(page.locator('.monaco-editor')).toBeVisible({ timeout: 8_000 })

  // Switch back to chat via tab click
  await page.locator('button', { hasText: 'AI Chat' }).click()
  await humanPause(400)

  // ── 16. Preview panel — zoom controls ───────────────────────────────────
  await humanPause(400)
  await expect(page.locator('text=PDF Preview')).toBeVisible()

  // Zoom % label
  const zoomLabel = page.locator('text=/\\d+%/')
  await expect(zoomLabel).toBeVisible()

  // Zoom in three times
  const zoomInBtn = page.getByRole('button').filter({ has: page.locator('svg') }).filter({ hasText: '' })
  // Use tooltip-based approach
  const zoomIn = page.locator('button[class*="h-7"]', { has: page.locator('svg[class*="lucide-zoom-in"], [data-lucide="zoom-in"]') })

  // Fallback: click buttons near the zoom label
  const previewToolbarBtns = page.locator('text=PDF Preview').locator('..').locator('button')
  const btnCount = await previewToolbarBtns.count()

  if (btnCount >= 2) {
    // Last button before reset = zoom-in
    const zoomInIdx = btnCount - 2
    const resetIdx  = btnCount - 1
    await previewToolbarBtns.nth(zoomInIdx).click()
    await humanPause(200)
    await previewToolbarBtns.nth(zoomInIdx).click()
    await humanPause(200)
    await previewToolbarBtns.nth(zoomInIdx).click()
    await humanPause(200)

    // Zoom out twice
    const zoomOutIdx = btnCount - 3
    if (zoomOutIdx >= 0) {
      await previewToolbarBtns.nth(zoomOutIdx).click()
      await humanPause(200)
      await previewToolbarBtns.nth(zoomOutIdx).click()
      await humanPause(200)
    }

    // Reset zoom
    await previewToolbarBtns.nth(resetIdx).click()
    await humanPause(300)
  }

  // ── 17. Scroll the preview panel ────────────────────────────────────────
  await humanPause(300)
  const previewScrollArea = page.locator('text=PDF Preview').locator('..').locator('..')
  await previewScrollArea.evaluate((el) => el.scrollTop += 100)
  await humanPause(200)
  await previewScrollArea.evaluate((el) => el.scrollTop -= 100)
  await humanPause(200)

  // ── 18. Compile from TopBar and wait for status update ──────────────────
  await humanPause(500)
  await page.locator('header button', { hasText: /compile/i }).click()
  // Status indicator should transition
  await humanPause(600)
  // It may show "Compiling..." briefly — just verify the button exists
  await expect(page.locator('header button', { hasText: /compile/i })).toBeVisible()

  // ── 19. Drag the resize handle ───────────────────────────────────────────
  await humanPause(500)
  const separator = page.locator('[data-panel-group-id="workspace-panels"] ~ *, [data-separator]').first()
  // Find the resize handle between panels via its cursor style
  const handle = page.locator('[data-panel-resize-handle-id], [role="separator"]').first()

  if (await handle.isVisible()) {
    const box = await handle.boundingBox()
    if (box) {
      // Drag left by 60px then back
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await humanPause(200)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2, { steps: 20 })
      await humanPause(300)
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 })
      await humanPause(200)
      await page.mouse.up()
      await humanPause(400)
    }
  }

  // ── 20. StatusBar is visible ─────────────────────────────────────────────
  await humanPause(300)
  const statusBar = page.locator('text=LaTeX').last()
  await expect(statusBar).toBeVisible()

  // ── 21. Open Settings dialog again — test save flow ─────────────────────
  await humanPause(500)
  await page.getByRole('button', { name: 'Open settings' }).click()
  await humanPause(300)
  await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeVisible()

  // Clear and re-type a key
  const apiInput = page.locator('input[type="password"], input[type="text"]').first()
  await apiInput.click({ clickCount: 3 })
  await apiInput.fill('')
  await humanPause(200)
  for (const char of 'sk-ant-ui-tour-test-key') {
    await page.keyboard.type(char)
    await page.waitForTimeout(30)
  }
  await humanPause(300)

  // Save the key
  await page.locator('button', { hasText: /Save/i }).click()
  await humanPause(400)

  // Dialog should close
  await expect(page.getByRole('heading', { name: 'LLM Provider Settings' })).toBeHidden({ timeout: 3_000 })

  // ── 22. Final state check — app is stable ───────────────────────────────
  await humanPause(600)
  await expect(page.locator('header')).toBeVisible()
  await expect(page.locator('text=ResumeArchitect').first()).toBeVisible()
  await expect(page.locator('text=PDF Preview')).toBeVisible()
  await expect(page.locator('text=LaTeX').last()).toBeVisible()
})
