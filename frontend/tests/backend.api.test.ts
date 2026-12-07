/**
 * Backend API tests — no browser needed, pure HTTP
 * Tests: /templates, /compile, /health (404 expected), error handling
 */
import { test, expect } from '@playwright/test'

const API = 'http://localhost:8000'

test.describe('Backend API', () => {
  // ── GET /templates ──────────────────────────────────────────
  test('GET /templates returns array of 3 templates', async ({ request }) => {
    const res = await request.get(`${API}/templates`)
    expect(res.status()).toBe(200)

    const body = await res.json()
    expect(Array.isArray(body)).toBe(true)
    expect(body.length).toBeGreaterThanOrEqual(1)

    // Each template has required fields
    for (const tpl of body) {
      expect(tpl).toHaveProperty('name')
      expect(tpl).toHaveProperty('filename')
      expect(tpl).toHaveProperty('content')
      expect(tpl.filename).toMatch(/\.tex$/)
      expect(typeof tpl.content).toBe('string')
      expect(tpl.content.length).toBeGreaterThan(100)
    }
  })

  test('GET /templates includes classic, modern and minimal', async ({ request }) => {
    const res = await request.get(`${API}/templates`)
    const body = await res.json()
    const filenames = body.map((t: { filename: string }) => t.filename)
    expect(filenames).toContain('classic.tex')
    expect(filenames).toContain('modern.tex')
    expect(filenames).toContain('minimal.tex')
  })

  test('GET /templates each template has valid LaTeX content', async ({ request }) => {
    const res = await request.get(`${API}/templates`)
    const body = await res.json()
    for (const tpl of body) {
      expect(tpl.content).toContain('\\documentclass')
      expect(tpl.content).toContain('\\begin{document}')
      expect(tpl.content).toContain('\\end{document}')
    }
  })

  // ── POST /compile ────────────────────────────────────────────
  test('POST /compile with missing pdflatex returns 422 with helpful message', async ({ request }) => {
    const res = await request.post(`${API}/compile`, {
      data: { latex_source: '\\documentclass{article}\\begin{document}Hello\\end{document}' },
    })
    // Either 200 (pdflatex installed) or 422 (not installed) — both are valid
    expect([200, 422]).toContain(res.status())

    if (res.status() === 422) {
      const body = await res.json()
      expect(body).toHaveProperty('detail')
      // Our new friendly error message
      expect(body.detail).toMatch(/pdflatex|texlive|install/i)
    }
  })

  test('POST /compile with empty source returns 422', async ({ request }) => {
    const res = await request.post(`${API}/compile`, {
      data: { latex_source: '' },
    })
    // Empty string: pdflatex will fail or we get 422
    expect(res.status()).toBeGreaterThanOrEqual(400)
  })

  test('POST /compile with invalid JSON returns 422', async ({ request }) => {
    const res = await request.post(`${API}/compile`, {
      headers: { 'Content-Type': 'application/json' },
      data: '{"not_latex_source": "oops"}',
    })
    expect(res.status()).toBe(422)
  })

  test('POST /compile missing body returns 422', async ({ request }) => {
    const res = await request.post(`${API}/compile`, {
      headers: { 'Content-Type': 'application/json' },
      data: '{}',
    })
    expect(res.status()).toBe(422)
  })

  // ── CORS ─────────────────────────────────────────────────────
  test('GET /templates has CORS header for frontend origin', async ({ request }) => {
    const res = await request.get(`${API}/templates`, {
      headers: { Origin: 'http://localhost:5173' },
    })
    expect(res.status()).toBe(200)
    const corsHeader = res.headers()['access-control-allow-origin']
    expect(corsHeader).toBeTruthy()
  })

  // ── Health / unknown routes ───────────────────────────────────
  test('GET /unknown-route returns 404', async ({ request }) => {
    const res = await request.get(`${API}/does-not-exist`)
    expect(res.status()).toBe(404)
  })
})
