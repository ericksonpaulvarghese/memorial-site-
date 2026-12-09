import type { Context } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'

export type Env = {
  DB: D1Database
  PHOTOS: R2Bucket
  BRAND_NAME: string
  WHATSAPP_NUMBER: string
  SITE_URL: string
  /** Secret: Resend API key for admin email alerts (optional) */
  RESEND_API_KEY?: string
  /** Optional: who gets alerts (comma separated). Default: the admin account email(s). */
  ADMIN_EMAIL?: string
  /** Optional: sender, e.g. "Forever <alerts@myforeverpages.com>" once the domain is verified in Resend */
  NOTIFY_FROM?: string
}

export type User = {
  id: number
  email: string
  name: string
  role: 'admin' | 'family'
  must_change_password: number
}

export type Memorial = {
  id: number
  slug: string
  owner_id: number | null
  full_name: string
  tagline: string | null
  photo_key: string | null
  birth_date: string | null
  death_date: string | null
  native_place: string | null
  house_name: string | null
  community: string | null
  story: string | null
  faith: 'none' | 'hindu' | 'christian' | 'muslim'
  show_symbol: number
  opening_line: string | null
  privacy: 'public' | 'link' | 'pin'
  pin: string | null
  auto_approve: number
  resting_place: string | null
  map_url: string | null
  timeline_json: string
  videos_json: string
  dates_json: string
  family_json: string
  is_sample: number
  published: number
  created_at: string
  updated_at: string
}

export type AppEnv = { Bindings: Env; Variables: { user: User | null } }
export type Ctx = Context<AppEnv>

// ---------- Faith styles: only words and symbol change ----------
export const FAITHS = {
  none: { label: 'No religious style', symbol: '', opening: 'In loving memory', action: 'Leave a memory', dates: ['Yearly remembrance'] },
  hindu: { label: 'Hindu', symbol: '🪔', opening: 'Om Shanti', action: 'Leave a prayer or memory', dates: ['16th day rites', 'Yearly shraddham'] },
  christian: { label: 'Christian', symbol: '✝', opening: 'Rest in peace', action: 'Leave a prayer or memory', dates: ['41st day Mass', 'Yearly orma'] },
  muslim: { label: 'Muslim', symbol: '☪', opening: "Inna lillahi wa inna ilayhi raji'un", action: 'Make dua or leave a memory', dates: ['40th day prayers', 'Yearly remembrance'] },
} as const

// ---------- Password hashing (PBKDF2, Web Crypto) ----------
const ITER = 100000
const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function pbkdf2(password: string, salt: Uint8Array, iter: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256)
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const bits = await pbkdf2(password, salt, ITER)
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(bits)}`
}

export async function verifyPassword(password: string, stored: string) {
  const [, iterS, saltS, hashS] = stored.split('$')
  const bits = new Uint8Array(await pbkdf2(password, unb64(saltS), Number(iterS)))
  const expected = unb64(hashS)
  if (bits.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ expected[i]
  return diff === 0
}

export function randomToken(bytes = 32) {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function tempPassword() {
  const words = ['lamp', 'river', 'mango', 'monsoon', 'jasmine', 'coconut', 'pepper', 'lotus', 'harbour', 'banyan']
  const w = () => words[crypto.getRandomValues(new Uint32Array(1))[0] % words.length]
  return `${w()}-${w()}-${(crypto.getRandomValues(new Uint32Array(1))[0] % 900) + 100}`
}

// ---------- Sessions ----------
const COOKIE = 'sid'
const SESSION_DAYS = 30

export async function createSession(c: Ctx, userId: number) {
  const id = randomToken()
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5)
  await c.env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').bind(id, userId, expires.toISOString()).run()
  setCookie(c, COOKIE, id, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Lax',
    path: '/',
    expires,
  })
}

export async function destroySession(c: Ctx) {
  const id = getCookie(c, COOKIE)
  if (id) await c.env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run()
  deleteCookie(c, COOKIE, { path: '/' })
}

export async function loadUser(c: Ctx): Promise<User | null> {
  const id = getCookie(c, COOKIE)
  if (!id) return null
  const row = await c.env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.role, u.must_change_password FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ?`
  )
    .bind(id, new Date().toISOString())
    .first<User>()
  return row ?? null
}

// ---------- Helpers ----------
export function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 50) || 'memorial'
  )
}

export function parseJSON<T>(s: string | null | undefined, fallback: T): T {
  try {
    return s ? (JSON.parse(s) as T) : fallback
  } catch {
    return fallback
  }
}

export function fmtDate(d: string | null | undefined) {
  if (!d) return ''
  const t = new Date(d + (d.length === 10 ? 'T00:00:00Z' : ''))
  if (isNaN(t.getTime())) return d
  return t.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export function year(d: string | null | undefined) {
  return d ? d.slice(0, 4) : ''
}

export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/)
  return m ? m[1] : null
}

export function str(v: unknown, max = 5000) {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

/** Simple CSRF guard: POSTs must come from our own origin. */
export function sameOrigin(c: Ctx) {
  const origin = c.req.header('origin')
  if (!origin) return true // some browsers omit on same-origin form posts; SameSite=Lax cookie still protects
  return origin === new URL(c.req.url).origin
}

export function canEdit(user: User | null, m: Pick<Memorial, 'owner_id'>) {
  return !!user && (user.role === 'admin' || m.owner_id === user.id)
}

/** Lines like "1961 | Started teaching" → [{year, text}] */
export function linesToTimeline(s: string) {
  return s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...rest] = l.split('|')
      return rest.length ? { year: a.trim(), text: rest.join('|').trim() } : { year: '', text: a.trim() }
    })
}
export function linesToDates(s: string) {
  return s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...rest] = l.split('|')
      return { label: a.trim(), date: rest.join('|').trim() }
    })
}
export function linesToFamily(s: string) {
  return s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [a, ...rest] = l.split('|')
      return rest.length ? { relation: a.trim(), name: rest.join('|').trim() } : { relation: '', name: a.trim() }
    })
}
