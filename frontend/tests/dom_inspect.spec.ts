import { test } from '@playwright/test'
test('dump localStorage panel keys', async ({ page }) => {
  await page.goto('/')
  const keys = await page.evaluate(() => {
    const result: Record<string, string> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!
      result[k] = localStorage.getItem(k)!
    }
    return result
  })
  console.log(JSON.stringify(keys, null, 2))
})
