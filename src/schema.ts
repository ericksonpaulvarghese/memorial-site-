// @ts-ignore bundled as text by wrangler (see [[rules]] in wrangler.toml)
import init from '../migrations/0001_init.sql'
// @ts-ignore
import samples from '../migrations/0002_samples.sql'

const MIGRATIONS: [string, string][] = [
  ['0001_init.sql', init as string],
  ['0002_samples.sql', samples as string],
]

function statements(sql: string) {
  return sql
    .split('\n')
    .filter((l) => !l.trim().startsWith('--'))
    .join('\n')
    .split(/;\s*\n/)
    .map((s) => s.trim().replace(/;$/, ''))
    .filter(Boolean)
}

let ready = false

/** Creates any missing tables on first request, so the database needs no manual setup. */
export async function ensureSchema(db: D1Database) {
  if (ready) return
  await db.prepare('CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)').run()
  const { results } = await db.prepare('SELECT name FROM d1_migrations').all<{ name: string }>()
  const done = new Set(results.map((r) => r.name))
  const tables = await db
    .prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('users','sessions','memorials','photos','messages','orders','reports')")
    .first<{ n: number }>()
  const hasUsers = (tables?.n ?? 0) === 7
  for (let [name, sql] of MIGRATIONS) {
    if (done.has(name)) continue
    // Tables already exist (e.g. pasted by hand) but were not recorded: just record them.
    if (name === '0001_init.sql' && hasUsers) {
      await db.prepare('INSERT OR IGNORE INTO d1_migrations (name) VALUES (?)').bind(name).run()
      continue
    }
    if (name === '0002_samples.sql') {
      const has = await db.prepare("SELECT 1 FROM memorials WHERE slug='sample-madhavan-nair'").first()
      if (has) {
        await db.prepare('INSERT OR IGNORE INTO d1_migrations (name) VALUES (?)').bind(name).run()
        continue
      }
    }
    if (name === '0001_init.sql') sql = sql.replace(/CREATE TABLE /g, 'CREATE TABLE IF NOT EXISTS ').replace(/CREATE INDEX /g, 'CREATE INDEX IF NOT EXISTS ')
    await db.batch([...statements(sql).map((s) => db.prepare(s)), db.prepare('INSERT OR IGNORE INTO d1_migrations (name) VALUES (?)').bind(name)])
  }
  ready = true
}
