import type { Ctx } from './lib'

/**
 * Emails the admin when something new comes in on the website (order, visitor message, report).
 *
 * Uses Resend (https://resend.com, free for 3,000 emails a month). Needs the secret RESEND_API_KEY:
 *   npx wrangler secret put RESEND_API_KEY
 * The email goes to ADMIN_EMAIL if set, otherwise to the email of the admin account(s) on the site.
 * Sender is NOTIFY_FROM if set, otherwise Resend's test sender (only delivers to the Resend account's own email).
 * If RESEND_API_KEY is missing, nothing is sent and the site works as before.
 */
export function notifyAdmin(c: Ctx, subject: string, lines: [string, string | null | undefined][], link: string) {
  const key = c.env.RESEND_API_KEY
  if (!key) return
  const task = (async () => {
    let to = (c.env.ADMIN_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean)
    if (!to.length) {
      const { results } = await c.env.DB.prepare("SELECT email FROM users WHERE role = 'admin' ORDER BY id").all<{ email: string }>()
      to = results.map((r) => r.email)
    }
    if (!to.length) return
    const brand = c.env.BRAND_NAME || 'Forever'
    const rows = lines.filter(([, v]) => v && String(v).trim())
    const text = [...rows.map(([k, v]) => `${k}: ${v}`), '', `Open: ${link}`].join('\n')
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:15px;color:#222">` +
      `<p><b>${esc(subject)}</b></p><table cellpadding="4" style="border-collapse:collapse">` +
      rows.map(([k, v]) => `<tr><td style="color:#777;vertical-align:top">${esc(k)}</td><td style="white-space:pre-wrap">${esc(String(v))}</td></tr>`).join('') +
      `</table><p><a href="${esc(link)}">Open in ${esc(brand)} admin</a></p></div>`
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: c.env.NOTIFY_FROM || `${brand} <onboarding@resend.dev>`,
        to,
        subject: `[${brand}] ${subject}`,
        text,
        html,
      }),
    })
    if (!res.ok) console.error('notifyAdmin: Resend error', res.status, await res.text())
  })().catch((e) => console.error('notifyAdmin failed', e))
  // Send in the background so the visitor never waits for the email.
  try {
    c.executionCtx.waitUntil(task)
  } catch {
    /* no execution context (tests) */
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)
