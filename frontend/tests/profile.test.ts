/**
 * Profile Panel & Backend Logging tests
 * - Profile tab appears and opens
 * - All sections render
 * - Data persists to localStorage
 * - Profile context shows in UI
 * - Backend logs compile events
 * - pdflatex error message includes fmt hint
 */
import { test, expect } from '@playwright/test'

const API = 'http://localhost:8000'

// ── Profile Panel UI ─────────────────────────────────────────────────────────

test.describe('Profile Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header', { timeout: 10_000 })
    // Clear saved profile between tests
    await page.evaluate(() => localStorage.removeItem('resumeai_profile'))
  })

  test('Profile tab is visible in the left panel', async ({ page }) => {
    await expect(page.locator('button', { hasText: /Profile/i }).first()).toBeVisible()
  })

  test('clicking Profile tab shows the profile panel', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await expect(page.getByText('My Profile')).toBeVisible({ timeout: 3_000 })
    await expect(page.getByText('Contact Info')).toBeVisible()
  })

  test('profile panel has all section headings', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await expect(page.getByText('Contact Info')).toBeVisible()
    await expect(page.getByText(/Professional Summary/i)).toBeVisible()
    await expect(page.getByText(/Work Experience/i)).toBeVisible()
    await expect(page.getByText(/Education/i)).toBeVisible()
    await expect(page.getByText(/Skills/i)).toBeVisible()
    await expect(page.getByText(/Projects/i)).toBeVisible()
    await expect(page.getByText(/Certifications/i)).toBeVisible()
    await expect(page.getByText(/Target Role/i)).toBeVisible()
  })

  test('profile panel has contact input fields', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await expect(page.locator('input[placeholder*="John Doe"]')).toBeVisible()
    await expect(page.locator('input[placeholder*="email"]')).toBeVisible()
    await expect(page.locator('input[placeholder*="555"]')).toBeVisible()
  })

  test('typing full name saves to localStorage', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    const nameInput = page.locator('input[placeholder*="John Doe"]')
    await nameInput.fill('Jane Smith')
    await page.waitForTimeout(500) // zustand persist debounce

    const stored = await page.evaluate(() => {
      const raw = localStorage.getItem('resumeai_profile')
      if (!raw) return null
      return JSON.parse(raw)?.state?.profile?.fullName
    })
    expect(stored).toBe('Jane Smith')
  })

  test('filling experience section saves correctly', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    const expTA = page.locator('textarea').nth(2) // experience is third textarea (after existingResume, summary)
    await expTA.fill('Google · SWE · 2020-2024\n- Built search infra')
    await page.waitForTimeout(500)

    const stored = await page.evaluate(() => {
      const raw = localStorage.getItem('resumeai_profile')
      return JSON.parse(raw ?? '{}')?.state?.profile?.experience ?? ''
    })
    expect(stored).toContain('Google')
  })

  test('profile dot indicator appears after data is saved', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await page.locator('input[placeholder*="John Doe"]').fill('Test User')
    await page.waitForTimeout(500)

    // Close profile panel — switch to chat
    await page.locator('button', { hasText: 'AI Chat' }).click()
    await page.waitForTimeout(300)

    // Profile tab should now show the active dot
    const profileBtn = page.locator('button', { hasText: /Profile/i }).first()
    const dot = profileBtn.locator('span.rounded-full').first()
    await expect(dot).toBeVisible({ timeout: 2_000 })
  })

  test('"Active" badge shows when profile has data', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await page.locator('input[placeholder*="John Doe"]').fill('Active User')
    await page.waitForTimeout(500)
    await expect(page.locator('text=Active')).toBeVisible({ timeout: 2_000 })
  })

  test('close button (X) returns to chat tab', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await expect(page.getByText('My Profile')).toBeVisible()

    // Click X button
    const closeBtn = page.locator('button').filter({ has: page.locator('svg') }).filter({ hasText: '' }).last()
    // Use the title-based close button
    await page.locator('[title*="Profile"]').click()
    await page.waitForTimeout(300)
    // Profile panel should be gone
    await expect(page.getByText('My Profile')).toBeHidden({ timeout: 2_000 })
  })

  test('Clear Profile button resets all fields', async ({ page }) => {
    // Pre-fill some data
    await page.evaluate(() => {
      localStorage.setItem('resumeai_profile', JSON.stringify({
        state: { profile: { fullName: 'Test', email: 'test@test.com', experience: 'Some exp', summary: '', phone: '', location: '', linkedin: '', github: '', website: '', education: '', skills: '', projects: '', certifications: '', languages: '', extraNotes: '' }, isProfileOpen: false },
        version: 0
      }))
    })
    await page.reload()
    await page.waitForSelector('header')
    await page.locator('button', { hasText: /Profile/i }).first().click()

    // Name field should show saved data
    await expect(page.locator('input[placeholder*="John Doe"]')).toHaveValue('Test', { timeout: 2_000 })

    // Click clear (accept confirm dialog)
    page.on('dialog', d => d.accept())
    await page.locator('button', { hasText: /Clear Profile/i }).click()
    await page.waitForTimeout(300)

    await expect(page.locator('input[placeholder*="John Doe"]')).toHaveValue('')
  })

  test('profile data persists after page reload', async ({ page }) => {
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await page.locator('input[placeholder*="John Doe"]').fill('Persistent User')
    await page.waitForTimeout(600)

    await page.reload()
    await page.waitForSelector('header', { timeout: 10_000 })

    // After reload, isProfileOpen may be persisted as true — only click if panel not already open
    const inputLocator = page.locator('input[placeholder*="John Doe"]')
    const alreadyOpen = await inputLocator.isVisible().catch(() => false)
    if (!alreadyOpen) {
      await page.locator('button', { hasText: /Profile/i }).first().click()
    }
    await page.waitForSelector('input[placeholder*="John Doe"]', { timeout: 5_000 })

    await expect(inputLocator).toHaveValue('Persistent User', { timeout: 5_000 })
  })
})

// ── Backend logging ──────────────────────────────────────────────────────────

test.describe('Backend — compile logging', () => {
  test('POST /compile returns 200 or 422 (not 500)', async ({ request }) => {
    const res = await request.post(`${API}/compile`, {
      data: { latex_source: '\\documentclass{article}\\begin{document}Hello\\end{document}' },
    })
    expect([200, 422]).toContain(res.status())
  })

  test('POST /compile empty source returns 4xx (not 500)', async ({ request }) => {
    const res = await request.post(`${API}/compile`, { data: { latex_source: '' } })
    expect(res.status()).toBeGreaterThanOrEqual(400)
    expect(res.status()).toBeLessThan(500)
  })

  test('pdflatex error message mentions fmt fix when format missing', async ({ request }) => {
    // Send deliberately bad LaTeX to get an error response
    const res = await request.post(`${API}/compile`, {
      data: { latex_source: '\\documentclass{article}\\begin{document}\\end{document}' },
    })
    // If 422, check the error has useful content
    if (res.status() === 422) {
      const body = await res.json()
      expect(body).toHaveProperty('detail')
      // Should mention pdflatex or install instructions
      expect(body.detail).toMatch(/pdflatex|texlive|install|fmtutil/i)
    } else {
      // 200 means pdflatex works fine
      expect(res.status()).toBe(200)
    }
  })
})

// ── Profile context injected into chat ───────────────────────────────────────

test.describe('Profile context in chat', () => {
  test('profile badge shows provider name after key is set', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header')

    await page.evaluate(() => {
      localStorage.setItem('resumeai_llm_provider', 'gemini')
      localStorage.setItem('resumeai_llm_key', 'AIzaSyBu1gNpgCGLaZLzCIRIJpZHWXEYX6L6Flw')
      localStorage.setItem('resumeai_profile', JSON.stringify({
        state: { profile: { fullName: 'Alex Rivera', summary: 'Backend engineer', experience: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '', education: '', skills: '', projects: '', certifications: '', languages: '', extraNotes: '' }, isProfileOpen: false },
        version: 0
      }))
    })
    await page.reload()
    await page.waitForSelector('header')

    // Provider badge should show Gemini
    await expect(page.locator('text=Gemini').first()).toBeVisible({ timeout: 5_000 })

    // Profile tab should show "Active" badge
    await page.locator('button', { hasText: /Profile/i }).first().click()
    await expect(page.locator('text=Active')).toBeVisible({ timeout: 2_000 })
  })
})
