import type { Ctx } from './lib'

/**
 * Emails the admin when something new comes in on the website (order, visitor message, report).
 *
 * Uses Cloudflare's own email sending (the `EMAIL` send_email binding in wrangler.toml): free, no extra account or key.
 * The email goes to ADMIN_EMAIL if set, otherwise to the email of the admin account(s) on the site.
 * On the Workers Free plan Cloudflare only delivers to addresses verified under Email Routing → Destination addresses.
 * Sender is NOTIFY_FROM if set, otherwise alerts@<site domain> (the domain must have Email Routing turned on).
 * If sending fails, the error is logged and the visitor's form still works.
 */
export function notifyAdmin(c: Ctx, subject: string, lines: [string, string | null | undefined][], link: string) {
  const mailer = c.env.EMAIL
  if (!mailer) return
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
    const host = new URL(c.env.SITE_URL || c.req.url).hostname.replace(/^www\./, '')
    await mailer.send({
      from: c.env.NOTIFY_FROM || { name: brand, email: `alerts@${host}` },
      to,
      subject: `[${brand}] ${subject}`,
      text,
      html,
    })
  })().catch((e) => console.error('notifyAdmin failed', e))
  // Send in the background so the visitor never waits for the email.
  try {
    c.executionCtx.waitUntil(task)
  } catch {
    /* no execution context (tests) */
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!)
