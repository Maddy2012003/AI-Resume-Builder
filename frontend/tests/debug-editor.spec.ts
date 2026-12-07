import { test, expect } from '@playwright/test'

test('editor should show by default with valid LaTeX', async ({ page }) => {
  // Clear everything first
  await page.goto('http://localhost:5173')
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  // Set up to skip onboarding
  await page.evaluate(() => {
    localStorage.setItem('resumeai_visited', 'true')
    localStorage.setItem('onboarding-storage', JSON.stringify({ state: { hasCompletedOnboarding: true } }))
  })

  // Reload with clean state
  await page.reload()
  await page.waitForLoadState('networkidle')

  // Wait for templates to load and editor to switch
  await page.waitForTimeout(3000)

  // Screenshot
  await page.screenshot({ path: '/tmp/test-auto-editor.png', fullPage: true })

  // Check if Monaco editor is visible WITHOUT clicking tab
  const monacoEditor = page.locator('.monaco-editor')
  const isVisible = await monacoEditor.isVisible().catch(() => false)
  console.log('Monaco editor visible by default:', isVisible)

  // Check which tab is active
  const activeTab = await page.evaluate(() => {
    const tabs = document.querySelectorAll('button')
    for (const tab of tabs) {
      if (tab.textContent?.includes('LaTeX Editor') || tab.textContent?.includes('AI Chat')) {
        const isActive = tab.getAttribute('data-active') === 'true' ||
                         tab.classList.contains('active') ||
                         tab.getAttribute('aria-selected') === 'true' ||
                         getComputedStyle(tab).backgroundColor !== 'rgba(0, 0, 0, 0)'
        if (isActive) return tab.textContent
      }
    }
    return 'unknown'
  })
  console.log('Active tab:', activeTab)

  // Check store
  const storeState = await page.evaluate(() => {
    const stored = localStorage.getItem('resume-creator-storage')
    if (stored) {
      const parsed = JSON.parse(stored)
      return {
        latexLength: parsed.state?.latexSource?.length || 0,
      }
    }
    return { latexLength: 0 }
  })
  console.log('Store latexLength:', storeState.latexLength)

  // Verify editor shows content
  if (isVisible) {
    const hasContent = await page.evaluate(() => {
      const lines = document.querySelectorAll('.view-line')
      return lines.length > 0 && Array.from(lines).some(l => l.textContent?.includes('documentclass'))
    })
    console.log('Editor has documentclass:', hasContent)
    expect(hasContent).toBe(true)
  }

  expect(isVisible).toBe(true)
})
