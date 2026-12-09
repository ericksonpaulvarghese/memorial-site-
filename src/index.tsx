import { Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
// @ts-ignore no types
import QRCode from 'qrcode-svg'
import {
  type AppEnv,
  type Ctx,
  type Memorial,
  type User,
  FAITHS,
  canEdit,
  createSession,
  destroySession,
  hashPassword,
  linesToDates,
  linesToFamily,
  linesToTimeline,
  loadUser,
  randomToken,
  sameOrigin,
  slugify,
  str,
  tempPassword,
  verifyPassword,
  year,
} from './lib'
import { CSS } from './styles'
import { ensureSchema } from './schema'
import { notifyAdmin } from './notify'
import { FAVICON_SVG, APPLE_ICON_B64, OG_JPG_B64 } from './brand'
import { Layout } from './views/layout'
import { Home, OrderPage, PLANS, PrivacyPage, TermsPage } from './views/public'
import { MemorialPage, PinPage, ReportPage } from './views/memorial'
import {
  AdminMemorials,
  AdminOrders,
  AdminOverview,
  AdminReports,
  AdminShell,
  AdminUsers,
  Dashboard,
  Editor,
  LoginPage,
  MessageTable,
  PasswordPage,
  SetupPage,
} from './views/app'

const app = new Hono<AppEnv>()

// ---------- middleware ----------
app.use('*', async (c, next) => {
  if (c.req.method === 'POST' && !sameOrigin(c)) return c.text('Bad origin', 403)
  if (!c.req.path.startsWith('/static/')) await ensureSchema(c.env.DB)
  c.set('user', await loadUser(c))
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
})

const brand = (c: Ctx) => c.env.BRAND_NAME || 'Forever'
const origin = (c: Ctx) => (c.env.SITE_URL && !c.env.SITE_URL.includes('localhost') ? c.env.SITE_URL : new URL(c.req.url).origin)
const wa = (c: Ctx, text = 'Hi, I would like to know about memory pages.') => `https://wa.me/${c.env.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
const page = (c: Ctx, body: any, opts: { title?: string; description?: string; noindex?: boolean; ogImage?: string } = {}) =>
  c.html(
    <Layout brand={brand(c)} user={c.get('user')} {...opts} ogImage={opts.ogImage ?? `${origin(c)}/og.jpg`}>
      {body}
    </Layout>
  )

function requireUser(c: Ctx): User | Response {
  const u = c.get('user')
  if (!u) return c.redirect(`/login?next=${encodeURIComponent(new URL(c.req.url).pathname)}`)
  if (u.must_change_password && !new URL(c.req.url).pathname.startsWith('/account/password')) return c.redirect('/account/password')
  return u
}
function requireAdmin(c: Ctx): User | Response {
  const u = requireUser(c)
  if (u instanceof Response) return u
  if (u.role !== 'admin') return c.text('Not allowed', 403)
  return u
}

async function getMemorial(c: Ctx, id: number) {
  return c.env.DB.prepare('SELECT * FROM memorials WHERE id = ?').bind(id).first<Memorial>()
}
async function editableMemorial(c: Ctx): Promise<{ user: User; m: Memorial } | Response> {
  const u = requireUser(c)
  if (u instanceof Response) return u
  const m = await getMemorial(c, Number(c.req.param('id')))
  if (!m || !canEdit(u, m)) return c.text('Not found', 404)
  return { user: u, m }
}

function qrSvg(url: string, size = 512) {
  return new QRCode({ content: url, padding: 2, width: size, height: size, color: '#0C1B16', background: '#FFFFFF', ecl: 'M', join: true, container: 'svg-viewbox' }).svg() as string
}

async function uniqueSlug(c: Ctx, name: string) {
  const base = slugify(name)
  let slug = base
  for (let i = 0; i < 20; i++) {
    const hit = await c.env.DB.prepare('SELECT 1 FROM memorials WHERE slug = ?').bind(slug).first()
    if (!hit) return slug
    slug = `${base}-${randomToken(2)}`
  }
  return `${base}-${randomToken(4)}`
}

// ---------- static ----------
app.get('/static/app.css', (c) => c.body(CSS, 200, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }))
app.get('/favicon.svg', (c) => c.body(FAVICON_SVG, 200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }))
app.get('/favicon.ico', (c) => c.redirect('/favicon.svg', 301))
app.get('/apple-touch-icon.png', (c) => {
  const bin = Uint8Array.from(atob(APPLE_ICON_B64), (ch) => ch.charCodeAt(0))
  return c.body(bin, 200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' })
})
app.get('/og.jpg', (c) => {
  const bin = Uint8Array.from(atob(OG_JPG_B64), (ch) => ch.charCodeAt(0))
  return c.body(bin, 200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' })
})
app.get('/robots.txt', (c) => c.text('User-agent: *\nDisallow: /dashboard\nDisallow: /admin\n'))
app.get('/media/*', async (c) => {
  const key = c.req.path.slice('/media/'.length)
  const obj = await c.env.PHOTOS.get(key)
  if (!obj) return c.notFound()
  const h = new Headers()
  obj.writeHttpMetadata(h)
  h.set('Cache-Control', 'public, max-age=31536000, immutable')
  return new Response(obj.body, { headers: h })
})

// ---------- public ----------
app.get('/', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM memorials WHERE is_sample = 1 AND published = 1 ORDER BY id LIMIT 6').all<Memorial>()
  return page(c, <Home brand={brand(c)} samples={results} wa={wa(c)} />)
})

app.get('/order', (c) => page(c, <OrderPage plan={c.req.query('plan')} wa={wa(c)} />, { title: 'Order' }))
app.post('/order', async (c) => {
  const f = await c.req.parseBody()
  if (str(f.website)) return c.redirect('/order?ok=1') // honeypot
  const name = str(f.name, 100)
  const phone = str(f.phone, 20)
  const plan = PLANS.some((p) => p.id === f.plan) ? String(f.plan) : 'page'
  if (!name || phone.replace(/\D/g, '').length < 8) return page(c, <OrderPage plan={plan} err="Please give your name and a valid WhatsApp number." wa={wa(c)} />, { title: 'Order' })
  await c.env.DB.prepare('INSERT INTO orders (name, phone, email, country, plan, deceased_name, note) VALUES (?,?,?,?,?,?,?)')
    .bind(name, phone, str(f.email, 120) || null, str(f.country, 60) || null, plan, str(f.deceased_name, 120) || null, str(f.note, 2000) || null)
    .run()
  notifyAdmin(c, `New order from ${name}`, [
    ['Name', name],
    ['WhatsApp', phone],
    ['Email', str(f.email, 120)],
    ['Country', str(f.country, 60)],
    ['Plan', PLANS.find((p) => p.id === plan)?.name ?? plan],
    ['For (loved one)', str(f.deceased_name, 120)],
    ['Note', str(f.note, 2000)],
  ], `${origin(c)}/admin/orders`)
  return page(c, <OrderPage ok wa={wa(c, `Hi, I just placed an order for a memory page. My name is ${name}.`)} />, { title: 'Order' })
})
app.get('/privacy', (c) => page(c, <PrivacyPage brand={brand(c)} />, { title: 'Privacy' }))
app.get('/terms', (c) => page(c, <TermsPage brand={brand(c)} />, { title: 'Terms' }))

// ---------- memorial pages ----------
async function findBySlug(c: Ctx) {
  return c.env.DB.prepare('SELECT * FROM memorials WHERE slug = ?').bind(c.req.param('slug')).first<Memorial>()
}
const pinCookie = (m: Memorial) => `pin_${m.id}`

async function renderMemorial(c: Ctx, m: Memorial, extra: { posted?: boolean; pending?: boolean; err?: string } = {}) {
  const user = c.get('user')
  const editable = canEdit(user, m)
  if (!m.published && !editable) return c.notFound()
  if (m.privacy === 'pin' && !editable && getCookie(c, pinCookie(m)) !== 'ok') {
    return page(c, <PinPage m={m} />, { title: m.full_name, noindex: true })
  }
  const [photos, msgs] = await Promise.all([
    c.env.DB.prepare('SELECT id, r2_key, caption FROM photos WHERE memorial_id = ? ORDER BY sort, id').bind(m.id).all<any>(),
    c.env.DB.prepare("SELECT id, author_name, relation, body, created_at FROM messages WHERE memorial_id = ? AND status = 'approved' ORDER BY id DESC LIMIT 200")
      .bind(m.id)
      .all<any>(),
  ])
  const url = `${origin(c)}/m/${m.slug}`
  const dates = [year(m.birth_date), year(m.death_date)].filter(Boolean).join(' – ')
  return page(c, <MemorialPage m={m} photos={photos.results} messages={msgs.results} canEdit={editable} url={url} {...extra} />, {
    title: `In memory of ${m.full_name}`,
    description: [dates, m.tagline].filter(Boolean).join(' · ') || `A memory page for ${m.full_name}`,
    noindex: m.privacy !== 'public',
    ogImage: m.photo_key ? `${origin(c)}/media/${m.photo_key}` : undefined,
  })
}

app.get('/m/:slug', async (c) => {
  const m = await findBySlug(c)
  if (!m) return c.notFound()
  return renderMemorial(c, m, { posted: c.req.query('posted') === '1', pending: c.req.query('pending') === '1' })
})

app.post('/m/:slug/pin', async (c) => {
  const m = await findBySlug(c)
  if (!m) return c.notFound()
  const f = await c.req.parseBody()
  if (m.pin && str(f.pin, 12) === m.pin) {
    setCookie(c, pinCookie(m), 'ok', { httpOnly: true, sameSite: 'Lax', path: `/m/${m.slug}`, maxAge: 60 * 60 * 24 * 30 })
    return c.redirect(`/m/${m.slug}`)
  }
  return page(c, <PinPage m={m} err="That PIN is not right." />, { noindex: true })
})

app.post('/m/:slug/message', async (c) => {
  const m = await findBySlug(c)
  if (!m || !m.published) return c.notFound()
  if (m.privacy === 'pin' && !canEdit(c.get('user'), m) && getCookie(c, pinCookie(m)) !== 'ok') return c.redirect(`/m/${m.slug}`)
  const f = await c.req.parseBody()
  if (str(f.website)) return c.redirect(`/m/${m.slug}?posted=1&pending=1#write`)
  const author = str(f.author_name, 80)
  const body = str(f.body, 2000)
  if (!author || body.length < 2) return renderMemorial(c, m, { err: 'Please write your name and a message.' })
  const status = m.auto_approve || canEdit(c.get('user'), m) ? 'approved' : 'pending'
  await c.env.DB.prepare('INSERT INTO messages (memorial_id, author_name, relation, body, status) VALUES (?,?,?,?,?)').bind(m.id, author, str(f.relation, 80) || null, body, status).run()
  if (!m.is_sample) notifyAdmin(c, `New message on ${m.full_name}'s page${status === 'pending' ? ' (waiting for approval)' : ''}`, [
    ['Page', m.full_name],
    ['From', author],
    ['Relation', str(f.relation, 80)],
    ['Message', body],
    ['Status', status === 'pending' ? 'Waiting for approval' : 'Shown on the page'],
  ], status === 'pending' ? `${origin(c)}/admin/messages` : `${origin(c)}/m/${m.slug}#messages`)
  return c.redirect(`/m/${m.slug}?posted=1${status === 'pending' ? '&pending=1' : ''}#write`)
})

app.get('/m/:slug/report', async (c) => {
  const m = await findBySlug(c)
  if (!m) return c.notFound()
  return page(c, <ReportPage m={m} />, { title: 'Report', noindex: true })
})
app.post('/m/:slug/report', async (c) => {
  const m = await findBySlug(c)
  if (!m) return c.notFound()
  const f = await c.req.parseBody()
  const reason = str(f.reason, 2000)
  if (reason && !str(f.website)) {
    await c.env.DB.prepare('INSERT INTO reports (memorial_id, reason, contact) VALUES (?,?,?)').bind(m.id, reason, str(f.contact, 120) || null).run()
    notifyAdmin(c, `Page reported: ${m.full_name}`, [
      ['Page', m.full_name],
      ['Reason', reason],
      ['Contact', str(f.contact, 120)],
    ], `${origin(c)}/admin/reports`)
  }
  return page(c, <ReportPage m={m} ok />, { title: 'Report', noindex: true })
})

app.get('/m/:slug/qr.svg', async (c) => {
  const m = await findBySlug(c)
  if (!m) return c.notFound()
  return c.body(qrSvg(`${origin(c)}/m/${m.slug}`, 1024), 200, { 'Content-Type': 'image/svg+xml', 'Content-Disposition': `inline; filename="${m.slug}-qr.svg"` })
})

// ---------- auth ----------
app.get('/setup', async (c) => {
  const n = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM users').first<{ n: number }>()
  if (n && n.n > 0) return c.redirect('/login')
  return page(c, <SetupPage />, { title: 'Setup', noindex: true })
})
app.post('/setup', async (c) => {
  const n = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM users').first<{ n: number }>()
  if (n && n.n > 0) return c.redirect('/login')
  const f = await c.req.parseBody()
  const email = str(f.email, 120).toLowerCase()
  const password = typeof f.password === 'string' ? f.password : ''
  if (!email || password.length < 10) return page(c, <SetupPage err="Email and a password of at least 10 characters are needed." />, { noindex: true })
  const r = await c.env.DB.prepare("INSERT INTO users (email, name, password_hash, role) VALUES (?,?,?, 'admin')").bind(email, str(f.name, 100) || 'Admin', await hashPassword(password)).run()
  await createSession(c, Number(r.meta.last_row_id))
  return c.redirect('/admin')
})

app.get('/login', (c) => {
  const u = c.get('user')
  if (u) return c.redirect(u.role === 'admin' ? '/admin' : '/dashboard')
  return page(c, <LoginPage next={c.req.query('next')} />, { title: 'Family login', noindex: true })
})
app.post('/login', async (c) => {
  const f = await c.req.parseBody()
  const email = str(f.email, 120).toLowerCase()
  const password = typeof f.password === 'string' ? f.password : ''
  const row = await c.env.DB.prepare('SELECT id, role, password_hash FROM users WHERE email = ?').bind(email).first<{ id: number; role: string; password_hash: string }>()
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    return page(c, <LoginPage err="Email or password is wrong." next={str(f.next, 200)} />, { title: 'Family login', noindex: true })
  }
  await createSession(c, row.id)
  const next = str(f.next, 200)
  return c.redirect(next.startsWith('/') && !next.startsWith('//') ? next : row.role === 'admin' ? '/admin' : '/dashboard')
})
app.post('/logout', async (c) => {
  await destroySession(c)
  return c.redirect('/')
})

app.get('/account/password', (c) => {
  const u = requireUser(c)
  if (u instanceof Response) return u
  return page(c, <PasswordPage user={u} forced={!!u.must_change_password} />, { title: 'Password', noindex: true })
})
app.post('/account/password', async (c) => {
  const u = requireUser(c)
  if (u instanceof Response) return u
  const f = await c.req.parseBody()
  const row = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(u.id).first<{ password_hash: string }>()
  const current = typeof f.current === 'string' ? f.current : ''
  const next = typeof f.password === 'string' ? f.password : ''
  if (!row || !(await verifyPassword(current, row.password_hash))) return page(c, <PasswordPage user={u} forced={!!u.must_change_password} err="Current password is wrong." />, { noindex: true })
  if (next.length < 8) return page(c, <PasswordPage user={u} forced={!!u.must_change_password} err="New password must be at least 8 characters." />, { noindex: true })
  await c.env.DB.prepare('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?').bind(await hashPassword(next), u.id).run()
  return c.redirect(u.role === 'admin' ? '/admin?flash=Password+changed' : '/dashboard?flash=Password+changed')
})

// ---------- family dashboard ----------
app.get('/dashboard', async (c) => {
  const u = requireUser(c)
  if (u instanceof Response) return u
  const { results } = await c.env.DB.prepare(
    `SELECT m.*, (SELECT COUNT(*) FROM messages x WHERE x.memorial_id = m.id AND x.status = 'pending') AS pending
     FROM memorials m WHERE m.owner_id = ? ORDER BY m.id DESC`
  )
    .bind(u.id)
    .all<Memorial & { pending: number }>()
  return page(c, <Dashboard user={u} memorials={results} flash={c.req.query('flash')} />, { title: 'My pages', noindex: true })
})

app.get('/dashboard/m/:id', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const { user, m } = r
  const tab = c.req.query('tab') || 'details'
  const [photos, messages, owners] = await Promise.all([
    c.env.DB.prepare('SELECT id, r2_key, caption FROM photos WHERE memorial_id = ? ORDER BY sort, id').bind(m.id).all<any>(),
    c.env.DB.prepare("SELECT * FROM messages WHERE memorial_id = ? ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, id DESC").bind(m.id).all<any>(),
    user.role === 'admin' ? c.env.DB.prepare("SELECT id, name, email FROM users WHERE role = 'family' ORDER BY name").all<any>() : Promise.resolve({ results: [] }),
  ])
  const url = `${origin(c)}/m/${m.slug}`
  return page(
    c,
    <Editor user={user} m={m} tab={tab} photos={photos.results} messages={messages.results} owners={owners.results as any} qrSvg={tab === 'qr' ? qrSvg(url) : ''} url={url} flash={c.req.query('flash')} err={c.req.query('err')} />,
    { title: `Edit ${m.full_name}`, noindex: true }
  )
})

app.post('/dashboard/m/:id/details', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const { m } = r
  const f = await c.req.parseBody()
  const faith = str(f.faith) in FAITHS ? str(f.faith) : 'none'
  const date = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? str(v) : null)
  const mapUrl = str(f.map_url, 500)
  const videos = str(f.videos, 3000)
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => /^https?:\/\//.test(s))
    .slice(0, 10)
  await c.env.DB.prepare(
    `UPDATE memorials SET full_name=?, tagline=?, birth_date=?, death_date=?, faith=?, opening_line=?, show_symbol=?, story=?, house_name=?, native_place=?, community=?,
     resting_place=?, map_url=?, timeline_json=?, dates_json=?, family_json=?, videos_json=?, updated_at=datetime('now') WHERE id=?`
  )
    .bind(
      str(f.full_name, 120) || m.full_name,
      str(f.tagline, 160) || null,
      date(f.birth_date),
      date(f.death_date),
      faith,
      str(f.opening_line, 120) || null,
      f.show_symbol ? 1 : 0,
      str(f.story, 20000) || null,
      str(f.house_name, 120) || null,
      str(f.native_place, 120) || null,
      str(f.community, 120) || null,
      str(f.resting_place, 200) || null,
      /^https?:\/\//.test(mapUrl) ? mapUrl : null,
      JSON.stringify(linesToTimeline(str(f.timeline, 5000)).slice(0, 50)),
      JSON.stringify(linesToDates(str(f.dates, 2000)).slice(0, 20)),
      JSON.stringify(linesToFamily(str(f.family, 3000)).slice(0, 50)),
      JSON.stringify(videos),
      m.id
    )
    .run()
  return c.redirect(`/dashboard/m/${m.id}?tab=details&flash=Saved`)
})

app.post('/dashboard/m/:id/settings', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const { user, m } = r
  const f = await c.req.parseBody()
  const privacy = ['public', 'link', 'pin'].includes(str(f.privacy)) ? str(f.privacy) : 'link'
  const pin = str(f.pin, 8)
  if (privacy === 'pin' && !/^\d{4,8}$/.test(pin)) return c.redirect(`/dashboard/m/${m.id}?tab=settings&err=${encodeURIComponent('A private page needs a PIN of 4 to 8 digits.')}`)
  await c.env.DB.prepare("UPDATE memorials SET privacy=?, pin=?, auto_approve=?, updated_at=datetime('now') WHERE id=?")
    .bind(privacy, /^\d{4,8}$/.test(pin) ? pin : null, f.auto_approve ? 1 : 0, m.id)
    .run()
  if (user.role === 'admin') {
    const slug = str(f.slug, 60)
    if (slug && slug !== m.slug) {
      if (!/^[a-z0-9-]{3,60}$/.test(slug)) return c.redirect(`/dashboard/m/${m.id}?tab=settings&err=${encodeURIComponent('Address can use only a-z, 0-9 and dashes.')}`)
      const taken = await c.env.DB.prepare('SELECT 1 FROM memorials WHERE slug = ? AND id != ?').bind(slug, m.id).first()
      if (taken) return c.redirect(`/dashboard/m/${m.id}?tab=settings&err=${encodeURIComponent('That address is taken.')}`)
    }
    const owner = Number(str(f.owner_id)) || null
    await c.env.DB.prepare('UPDATE memorials SET slug=?, owner_id=?, is_sample=?, published=? WHERE id=?')
      .bind(slug || m.slug, owner, f.is_sample ? 1 : 0, f.published ? 1 : 0, m.id)
      .run()
  }
  return c.redirect(`/dashboard/m/${m.id}?tab=settings&flash=Saved`)
})

app.post('/dashboard/m/:id/auto-approve', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const f = await c.req.parseBody()
  const on = str(f.value) === '1' ? 1 : 0
  await c.env.DB.prepare('UPDATE memorials SET auto_approve=? WHERE id=?').bind(on, r.m.id).run()
  return c.redirect(`/dashboard/m/${r.m.id}?tab=messages&flash=${on ? 'Auto-approve+is+on' : 'Auto-approve+is+off'}`)
})

app.post('/dashboard/m/:id/messages/:mid/:action', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const mid = Number(c.req.param('mid'))
  const action = c.req.param('action')
  if (action === 'delete') await c.env.DB.prepare('DELETE FROM messages WHERE id=? AND memorial_id=?').bind(mid, r.m.id).run()
  else if (action === 'approved' || action === 'hidden') await c.env.DB.prepare('UPDATE messages SET status=? WHERE id=? AND memorial_id=?').bind(action, mid, r.m.id).run()
  const back = c.req.header('referer')
  return c.redirect(back && back.includes('/admin/messages') ? '/admin/messages' : `/dashboard/m/${r.m.id}?tab=messages`)
})

const MAX_PHOTO = 8 * 1024 * 1024
const PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/pjpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
/** Detect the real image type from the first bytes, since phones sometimes send an empty or wrong type. */
function sniffImage(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png'
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp'
  return null
}
app.post('/dashboard/m/:id/photos', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const { m } = r
  const f = await c.req.parseBody({ all: true })
  const files = ([] as unknown[]).concat(f.photos ?? []).filter((x): x is File => x instanceof File && x.size > 0)
  const count = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM photos WHERE memorial_id=?').bind(m.id).first<{ n: number }>()
  if ((count?.n ?? 0) + files.length > 100) return c.redirect(`/dashboard/m/${m.id}?tab=photos&err=${encodeURIComponent('A page can have up to 100 photos.')}`)
  let first: string | null = null
  let skipped = 0
  for (const file of files.slice(0, 20)) {
    if (file.size > MAX_PHOTO) {
      skipped++
      continue
    }
    const buf = await file.arrayBuffer()
    const type = sniffImage(new Uint8Array(buf.slice(0, 16))) ?? (PHOTO_TYPES[file.type] ? 'image/jpeg' : null)
    if (!type) {
      console.warn('Skipped photo with unsupported type', file.type, file.name, file.size)
      skipped++
      continue
    }
    const key = `m${m.id}/${randomToken(12)}.${PHOTO_TYPES[type]}`
    await c.env.PHOTOS.put(key, buf, { httpMetadata: { contentType: type } })
    await c.env.DB.prepare('INSERT INTO photos (memorial_id, r2_key, caption, sort) VALUES (?,?,?,?)').bind(m.id, key, str(f.caption, 200) || null, Date.now() % 1e9).run()
    first ??= key
  }
  if (first && (f.as_portrait || !m.photo_key)) await c.env.DB.prepare('UPDATE memorials SET photo_key=? WHERE id=?').bind(first, m.id).run()
  if (!first) {
    const why = files.length === 0 ? 'No photo was received. Please choose a photo and try again.' : 'The photo could not be used. Please use a JPG, PNG or WebP photo under 8 MB (iPhone HEIC photos are converted automatically in most browsers).'
    return c.redirect(`/dashboard/m/${m.id}?tab=photos&err=${encodeURIComponent(why)}`)
  }
  const msg = skipped ? `Uploaded. ${skipped} file(s) skipped (only JPG/PNG/WebP up to 8 MB).` : 'Uploaded'
  return c.redirect(`/dashboard/m/${m.id}?tab=photos&flash=${encodeURIComponent(msg)}`)
})
app.post('/dashboard/m/:id/photos/:pid/:action', async (c) => {
  const r = await editableMemorial(c)
  if (r instanceof Response) return r
  const { m } = r
  const p = await c.env.DB.prepare('SELECT * FROM photos WHERE id=? AND memorial_id=?').bind(Number(c.req.param('pid')), m.id).first<{ id: number; r2_key: string }>()
  if (!p) return c.notFound()
  if (c.req.param('action') === 'portrait') {
    await c.env.DB.prepare('UPDATE memorials SET photo_key=? WHERE id=?').bind(p.r2_key, m.id).run()
  } else if (c.req.param('action') === 'delete') {
    await c.env.PHOTOS.delete(p.r2_key)
    await c.env.DB.prepare('DELETE FROM photos WHERE id=?').bind(p.id).run()
    if (m.photo_key === p.r2_key) await c.env.DB.prepare('UPDATE memorials SET photo_key=NULL WHERE id=?').bind(m.id).run()
  }
  return c.redirect(`/dashboard/m/${m.id}?tab=photos`)
})

// ---------- admin ----------
app.get('/admin', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const q = (sql: string) => c.env.DB.prepare(sql).first<{ n: number }>().then((r) => r?.n ?? 0)
  const [memorials, users, orders, pending, reports] = await Promise.all([
    q('SELECT COUNT(*) AS n FROM memorials WHERE is_sample = 0'),
    q("SELECT COUNT(*) AS n FROM users WHERE role = 'family'"),
    q("SELECT COUNT(*) AS n FROM orders WHERE status = 'new'"),
    q("SELECT COUNT(*) AS n FROM messages WHERE status = 'pending'"),
    q('SELECT COUNT(*) AS n FROM reports WHERE resolved = 0'),
  ])
  return page(
    c,
    <AdminShell user={u} tab="" flash={c.req.query('flash')}>
      <AdminOverview stats={{ memorials, users, orders, pending, reports }} />
    </AdminShell>,
    { title: 'Admin', noindex: true }
  )
})

app.get('/admin/memorials', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const [ms, owners] = await Promise.all([
    c.env.DB.prepare(
      `SELECT m.*, u.name AS owner_name, (SELECT COUNT(*) FROM messages x WHERE x.memorial_id = m.id AND x.status='pending') AS pending
       FROM memorials m LEFT JOIN users u ON u.id = m.owner_id ORDER BY m.id DESC`
    ).all<any>(),
    c.env.DB.prepare("SELECT id, name, email FROM users WHERE role='family' ORDER BY name").all<any>(),
  ])
  return page(
    c,
    <AdminShell user={u} tab="memorials" flash={c.req.query('flash')}>
      <AdminMemorials memorials={ms.results} owners={owners.results} />
    </AdminShell>,
    { title: 'Memory pages', noindex: true }
  )
})
app.post('/admin/memorials', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const f = await c.req.parseBody()
  const name = str(f.full_name, 120)
  if (!name) return c.redirect('/admin/memorials')
  const faith = str(f.faith) in FAITHS ? str(f.faith) : 'none'
  const dates = JSON.stringify(FAITHS[faith as keyof typeof FAITHS].dates.map((label) => ({ label, date: '' })))
  const r = await c.env.DB.prepare('INSERT INTO memorials (slug, full_name, faith, owner_id, dates_json) VALUES (?,?,?,?,?)')
    .bind(await uniqueSlug(c, name), name, faith, Number(str(f.owner_id)) || null, dates)
    .run()
  return c.redirect(`/dashboard/m/${r.meta.last_row_id}?tab=details&flash=Page+created`)
})
app.post('/admin/memorials/:id/delete', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const id = Number(c.req.param('id'))
  const { results } = await c.env.DB.prepare('SELECT r2_key FROM photos WHERE memorial_id=?').bind(id).all<{ r2_key: string }>()
  if (results.length) await c.env.PHOTOS.delete(results.map((p) => p.r2_key))
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM photos WHERE memorial_id=?').bind(id),
    c.env.DB.prepare('DELETE FROM messages WHERE memorial_id=?').bind(id),
    c.env.DB.prepare('DELETE FROM reports WHERE memorial_id=?').bind(id),
    c.env.DB.prepare('DELETE FROM memorials WHERE id=?').bind(id),
  ])
  return c.redirect('/admin/memorials?flash=Deleted')
})

app.get('/admin/users', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const { results } = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.phone, u.role, u.must_change_password, u.created_at, (SELECT COUNT(*) FROM memorials m WHERE m.owner_id = u.id) AS pages
     FROM users u ORDER BY u.role, u.name`
  ).all<any>()
  let created = null
  const tok = c.req.query('created')
  if (tok) {
    try {
      created = JSON.parse(atob(decodeURIComponent(tok)))
    } catch {}
  }
  return page(
    c,
    <AdminShell user={u} tab="users" flash={c.req.query('flash')} err={c.req.query('err')}>
      <AdminUsers users={results} created={created} />
    </AdminShell>,
    { title: 'Families', noindex: true }
  )
})
app.post('/admin/users', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const f = await c.req.parseBody()
  const email = str(f.email, 120).toLowerCase()
  const name = str(f.name, 100)
  if (!email || !name) return c.redirect('/admin/users?err=Name+and+email+needed')
  const exists = await c.env.DB.prepare('SELECT 1 FROM users WHERE email=?').bind(email).first()
  if (exists) return c.redirect('/admin/users?err=That+email+already+has+a+login')
  const pw = tempPassword()
  await c.env.DB.prepare("INSERT INTO users (email, name, phone, password_hash, role, must_change_password) VALUES (?,?,?,?, 'family', 1)")
    .bind(email, name, str(f.phone, 20) || null, await hashPassword(pw))
    .run()
  return c.redirect(`/admin/users?created=${encodeURIComponent(btoa(JSON.stringify({ email, password: pw })))}`)
})
app.post('/admin/users/:id/reset', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const target = await c.env.DB.prepare("SELECT email FROM users WHERE id=? AND role='family'").bind(Number(c.req.param('id'))).first<{ email: string }>()
  if (!target) return c.notFound()
  const pw = tempPassword()
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET password_hash=?, must_change_password=1 WHERE id=?').bind(await hashPassword(pw), Number(c.req.param('id'))),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(Number(c.req.param('id'))),
  ])
  return c.redirect(`/admin/users?created=${encodeURIComponent(btoa(JSON.stringify({ email: target.email, password: pw })))}`)
})
app.post('/admin/users/:id/delete', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const id = Number(c.req.param('id'))
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE memorials SET owner_id=NULL WHERE owner_id=?').bind(id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(id),
    c.env.DB.prepare("DELETE FROM users WHERE id=? AND role='family'").bind(id),
  ])
  return c.redirect('/admin/users?flash=Deleted')
})

app.get('/admin/orders', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const { results } = await c.env.DB.prepare("SELECT * FROM orders ORDER BY CASE status WHEN 'new' THEN 0 ELSE 1 END, id DESC LIMIT 500").all<any>()
  return page(
    c,
    <AdminShell user={u} tab="orders" flash={c.req.query('flash')}>
      <AdminOrders orders={results} />
    </AdminShell>,
    { title: 'Orders', noindex: true }
  )
})
app.post('/admin/orders/:id', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const f = await c.req.parseBody()
  const s = str(f.status)
  if (['new', 'contacted', 'paid', 'done', 'cancelled'].includes(s)) await c.env.DB.prepare('UPDATE orders SET status=? WHERE id=?').bind(s, Number(c.req.param('id'))).run()
  return c.redirect('/admin/orders?flash=Saved')
})

app.get('/admin/messages', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const { results } = await c.env.DB.prepare(
    "SELECT x.*, m.full_name, m.slug FROM messages x JOIN memorials m ON m.id = x.memorial_id WHERE x.status='pending' ORDER BY x.id DESC LIMIT 300"
  ).all<any>()
  return page(
    c,
    <AdminShell user={u} tab="messages">
      <MessageTable messages={results} actionBase={(x: any) => `/dashboard/m/${x.memorial_id}`} showMemorial />
    </AdminShell>,
    { title: 'Pending messages', noindex: true }
  )
})

app.get('/admin/reports', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  const { results } = await c.env.DB.prepare('SELECT r.*, m.full_name, m.slug FROM reports r JOIN memorials m ON m.id = r.memorial_id ORDER BY r.resolved, r.id DESC LIMIT 300').all<any>()
  return page(
    c,
    <AdminShell user={u} tab="reports">
      <AdminReports reports={results} />
    </AdminShell>,
    { title: 'Reports', noindex: true }
  )
})
app.post('/admin/reports/:id/resolve', async (c) => {
  const u = requireAdmin(c)
  if (u instanceof Response) return u
  await c.env.DB.prepare('UPDATE reports SET resolved=1 WHERE id=?').bind(Number(c.req.param('id'))).run()
  return c.redirect('/admin/reports')
})

app.onError((err, c) => {
  console.error('Request failed', c.req.method, c.req.path, err)
  const hint = !c.env.DB ? 'The database is not connected (DB binding missing).' : !c.env.PHOTOS ? 'Photo storage is not connected (PHOTOS binding missing).' : ''
  return c.html(
    `<!doctype html><meta name="viewport" content="width=device-width"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><body style="font-family:system-ui;background:#F5F2EA;color:#0C1B16;padding:40px"><h1>Something went wrong</h1><p>Please try again in a minute.</p><p style="color:#5B6B63;font-size:14px">${hint} Ref: ${new Date().toISOString()}</p></body>`,
    500
  )
})

app.notFound((c) =>
  c.html(
    <Layout brand={brand(c)} user={c.get('user')} title="Not found" noindex>
      <section class="section">
        <div class="wrap narrow center">
          <h1>Page not found</h1>
          <p class="muted">The link may be wrong, or the page was removed.</p>
          <a class="btn dark" href="/">
            Go home
          </a>
        </div>
      </section>
    </Layout>,
    404
  )
)

export default app
