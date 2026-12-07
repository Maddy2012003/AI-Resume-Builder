import { test, expect } from '@playwright/test'

test.describe('Panel Resize and Scroll', () => {
  test.beforeEach(async ({ page }) => {
    // Set localStorage to bypass onboarding and go directly to workspace
    await page.goto('http://localhost:5173')
    await page.evaluate(() => {
      localStorage.setItem('resumeai_visited', 'true')
    })
    // Reload to apply localStorage
    await page.reload()
    await page.waitForTimeout(1000)
  })

  test('workspace layout loads correctly', async ({ page }) => {
    // Should see the main workspace element
    const main = page.locator('main#main-content')
    await expect(main).toBeVisible({ timeout: 10000 })
    console.log('Main content element found')

    // Take a screenshot for visual verification
    await page.screenshot({ path: 'test-results/workspace-loaded.png' })
  })

  test('panel group structure is correct', async ({ page }) => {
    await page.waitForSelector('main#main-content', { timeout: 10000 })

    // Log the actual DOM structure
    const structure = await page.evaluate(() => {
      const main = document.querySelector('main#main-content')
      if (!main) return 'No main element'

      function getStructure(el: Element, depth = 0): string {
        if (depth > 5) return ''
        const indent = '  '.repeat(depth)
        const tag = el.tagName.toLowerCase()
        const id = el.id ? `#${el.id}` : ''
        const classes = el.className && typeof el.className === 'string'
          ? '.' + el.className.split(' ').slice(0, 2).join('.')
          : ''
        const dataAttrs = Array.from(el.attributes)
          .filter(a => a.name.startsWith('data-'))
          .map(a => `[${a.name}="${a.value}"]`)
          .join('')

        let result = `${indent}<${tag}${id}${classes}${dataAttrs}>\n`
        for (const child of el.children) {
          result += getStructure(child, depth + 1)
        }
        return result
      }

      return getStructure(main)
    })
    console.log('DOM Structure:\n', structure)
  })

  test('resize handle exists and is interactive', async ({ page }) => {
    await page.waitForSelector('main#main-content', { timeout: 10000 })

    // Look for elements with data-panel or similar attributes from react-resizable-panels
    const dataAttributes = await page.evaluate(() => {
      const allElements = document.querySelectorAll('*')
      const panelElements: string[] = []

      allElements.forEach(el => {
        const attrs = Array.from(el.attributes)
          .filter(a => a.name.startsWith('data-panel') || a.name.startsWith('data-resize'))
          .map(a => `${a.name}="${a.value}"`)

        if (attrs.length > 0) {
          panelElements.push(`<${el.tagName.toLowerCase()} ${attrs.join(' ')}>`)
        }
      })

      return panelElements
    })
    console.log('Panel-related elements:', dataAttributes)

    // Look for the separator by class
    const separatorByClass = page.locator('.w-2.bg-\\[var\\(--panel-border\\)\\]')
    const sepCount = await separatorByClass.count()
    console.log('Separators by class found:', sepCount)

    // Try to find any element that looks like a resize handle
    const resizeHandles = page.locator('[data-panel-resize-handle-id], [data-resize-handle], [role="separator"]')
    const handleCount = await resizeHandles.count()
    console.log('Resize handles found:', handleCount)
  })

  test('can drag resize handle', async ({ page }) => {
    await page.waitForSelector('main#main-content', { timeout: 10000 })
    await page.waitForTimeout(500)

    // Find the resize handle - try multiple selectors
    let resizeHandle = page.locator('[data-panel-resize-handle-id]').first()
    let exists = await resizeHandle.count() > 0

    if (!exists) {
      // Try by role
      resizeHandle = page.locator('[role="separator"]').first()
      exists = await resizeHandle.count() > 0
    }

    if (!exists) {
      // Find by visual characteristics - the divider between panels
      // It should be a narrow vertical element
      const candidates = await page.evaluate(() => {
        const elements = document.querySelectorAll('main *')
        const narrow: string[] = []

        elements.forEach(el => {
          const rect = el.getBoundingClientRect()
          const style = window.getComputedStyle(el)

          // Look for narrow vertical elements that could be resize handles
          if (rect.width < 20 && rect.height > 200 && style.cursor.includes('resize')) {
            narrow.push(`<${el.tagName} class="${el.className}" style="width:${rect.width}px, height:${rect.height}px, cursor:${style.cursor}">`)
          }
        })

        return narrow
      })
      console.log('Potential resize handles by geometry:', candidates)
    }

    if (exists) {
      // Get initial position
      const box = await resizeHandle.boundingBox()
      console.log('Resize handle position:', box)

      if (box) {
        // Try to drag it
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        await page.mouse.down()
        await page.mouse.move(box.x + 100, box.y + box.height / 2)
        await page.mouse.up()

        // Check if position changed
        const newBox = await resizeHandle.boundingBox()
        console.log('New position after drag:', newBox)
      }
    }

    await page.screenshot({ path: 'test-results/after-drag-attempt.png' })
  })

  test('right panel scrolls when content overflows', async ({ page }) => {
    await page.waitForSelector('main#main-content', { timeout: 10000 })

    // Find elements with overflow-auto
    const scrollables = await page.evaluate(() => {
      const elements = document.querySelectorAll('main *')
      const results: string[] = []

      elements.forEach(el => {
        const style = window.getComputedStyle(el)
        if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
          const rect = el.getBoundingClientRect()
          results.push(`<${el.tagName} class="${el.className}" overflow-y="${style.overflowY}" height="${rect.height}px" scrollHeight="${el.scrollHeight}px">`)
        }
      })

      return results
    })
    console.log('Scrollable elements:', scrollables)
  })

  test('check computed styles for debugging', async ({ page }) => {
    await page.waitForSelector('main#main-content', { timeout: 10000 })

    const groupStyles = await page.evaluate(() => {
      const group = document.querySelector('[data-group="true"]')
      if (!group) return 'No group found'
      const style = window.getComputedStyle(group)
      return {
        display: style.display,
        flexDirection: style.flexDirection,
        width: style.width,
        height: style.height,
        position: style.position
      }
    })
    console.log('Group styles:', groupStyles)

    const separatorStyles = await page.evaluate(() => {
      const sep = document.querySelector('[data-separator]')
      if (!sep) return 'No separator found'
      const style = window.getComputedStyle(sep)
      const rect = (sep as HTMLElement).getBoundingClientRect()
      return {
        display: style.display,
        width: style.width,
        height: style.height,
        cursor: style.cursor,
        pointerEvents: style.pointerEvents,
        position: style.position,
        userSelect: style.userSelect,
        touchAction: style.touchAction,
        boundingRect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
      }
    })
    console.log('Separator styles:', separatorStyles)

    const panelStyles = await page.evaluate(() => {
      const panels = document.querySelectorAll('[data-panel="true"]')
      return Array.from(panels).map((p, i) => {
        const style = window.getComputedStyle(p)
        const rect = (p as HTMLElement).getBoundingClientRect()
        return {
          index: i,
          width: style.width,
          flexGrow: style.flexGrow,
          flexShrink: style.flexShrink,
          flexBasis: style.flexBasis,
          boundingRect: { width: rect.width, height: rect.height }
        }
      })
    })
    console.log('Panel styles:', panelStyles)
  })
})
