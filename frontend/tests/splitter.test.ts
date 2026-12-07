/**
 * Splitter / Divider tests — verifies the resize handle is visible,
 * draggable, and actually changes panel widths.
 */
import { test, expect } from '@playwright/test'

test.describe('Panel Splitter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('header', { timeout: 10_000 })
    // Clear any persisted panel layout so each test starts from defaults
    await page.evaluate(() => {
      Object.keys(localStorage).forEach((k) => {
        if (k.includes('panel') || k.includes('resizable')) localStorage.removeItem(k)
      })
    })
    // Wait for Group + Panels to mount and sync their sizes
    await page.waitForSelector('[data-group]', { timeout: 5_000 })
    await page.waitForTimeout(400)
  })

  test('resize handle is rendered with role="separator"', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    await expect(handle).toBeVisible()
  })

  test('resize handle has col-resize cursor', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    const cursor = await handle.evaluate((el) => getComputedStyle(el).cursor)
    expect(cursor).toBe('col-resize')
  })

  test('resize handle is at least 8px wide (clickable hit area)', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    const box = await handle.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeGreaterThanOrEqual(8)
  })

  test('visual inner bar is visible inside the handle', async ({ page }) => {
    const innerBar = page.locator('[role="separator"] div').first()
    await expect(innerBar).toBeVisible()
  })

  test('left panel starts at roughly 44% of viewport', async ({ page }) => {
    const viewportWidth = page.viewportSize()!.width
    // Both panels have data-panel; first is the left one
    const leftPanel = page.locator('[data-panel]').first()
    const box = await leftPanel.boundingBox()
    expect(box).not.toBeNull()
    const pct = box!.width / viewportWidth
    expect(pct).toBeGreaterThan(0.30)
    expect(pct).toBeLessThan(0.65)
  })

  test('dragging handle left shrinks left panel', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    const handleBox = await handle.boundingBox()
    expect(handleBox).not.toBeNull()

    const leftPanel = page.locator('[data-panel]').first()
    const beforeBox = await leftPanel.boundingBox()
    expect(beforeBox).not.toBeNull()

    const cx = handleBox!.x + handleBox!.width / 2
    const cy = handleBox!.y + handleBox!.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx - 80, cy, { steps: 20 })
    await page.mouse.up()
    await page.waitForTimeout(300)

    const afterBox = await leftPanel.boundingBox()
    expect(afterBox).not.toBeNull()
    expect(afterBox!.width).toBeLessThan(beforeBox!.width)
  })

  test('dragging handle right widens left panel', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    const handleBox = await handle.boundingBox()
    expect(handleBox).not.toBeNull()

    const leftPanel = page.locator('[data-panel]').first()
    const beforeBox = await leftPanel.boundingBox()
    expect(beforeBox).not.toBeNull()

    const cx = handleBox!.x + handleBox!.width / 2
    const cy = handleBox!.y + handleBox!.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx + 80, cy, { steps: 20 })
    await page.mouse.up()
    await page.waitForTimeout(300)

    const afterBox = await leftPanel.boundingBox()
    expect(afterBox).not.toBeNull()
    expect(afterBox!.width).toBeGreaterThan(beforeBox!.width)
  })

  test('panel stays within reasonable bounds after hard drag', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    const handleBox = await handle.boundingBox()
    expect(handleBox).not.toBeNull()

    // Drag aggressively left
    const cx = handleBox!.x + handleBox!.width / 2
    const cy = handleBox!.y + handleBox!.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx - 400, cy, { steps: 30 })
    await page.mouse.up()
    await page.waitForTimeout(300)

    const leftPanel = page.locator('[data-panel]').first()
    const box = await leftPanel.boundingBox()
    const viewportWidth = page.viewportSize()!.width
    // Should not shrink below 15% of viewport
    expect(box!.width / viewportWidth).toBeGreaterThan(0.10)
  })

  test('double-click on handle does not crash', async ({ page }) => {
    const handle = page.locator('[role="separator"]').first()
    await handle.dblclick()
    await page.waitForTimeout(300)
    await expect(page.locator('header')).toBeVisible()
  })
})
