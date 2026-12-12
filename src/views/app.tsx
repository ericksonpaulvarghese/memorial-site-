import { FAITHS, fmtDate, parseJSON, type Memorial, type User } from '../lib'
import { Flash } from './layout'
import { LIGHT_MARK } from '../brand'
import { planLabel } from './public'

type Msg = { id: number; author_name: string; relation: string | null; body: string; status: string; created_at: string; memorial_id?: number; full_name?: string; slug?: string }
type Photo = { id: number; r2_key: string; caption: string | null }

export function LoginPage({ err, next }: { err?: string; next?: string }) {
  return (
    <section class="section">
      <div class="wrap" style="max-width:420px">
        <div class="eyebrow">Family login</div>
        <h1 style="font-size:2.4rem">Sign in</h1>
        <p class="muted">Use the email and password we sent you.</p>
        <Flash err={err} />
        <form class="stack" method="post" action="/login">
          <input type="hidden" name="next" value={next ?? ''} />
          <label>
            Email
            <input name="email" type="email" required autocomplete="username" />
          </label>
          <label>
            Password
            <input name="password" type="password" required autocomplete="current-password" />
          </label>
          <button class="btn dark">Sign in</button>
        </form>
        <p class="small muted" style="margin-top:18px">Forgot your password? Message us on WhatsApp and we will reset it.</p>
      </div>
    </section>
  )
}

export function SetupPage({ err }: { err?: string }) {
  return (
    <section class="section">
      <div class="wrap" style="max-width:460px">
        <div class="eyebrow">First-time setup</div>
        <h1 style="font-size:2.4rem">Create the admin account</h1>
        <p class="muted">This page works only once, while there are no users.</p>
        <Flash err={err} />
        <form class="stack" method="post" action="/setup">
          <label>
            Your name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password <span class="hint">at least 10 characters</span>
            <input name="password" type="password" required minlength={10} />
          </label>
          <button class="btn dark">Create admin</button>
        </form>
      </div>
    </section>
  )
}

export function PasswordPage({ user, err, forced }: { user: User; err?: string; forced?: boolean }) {
  return (
    <section class="section">
      <div class="wrap" style="max-width:420px">
        <h1 style="font-size:2.4rem">Change password</h1>
        {forced && <p class="muted">Welcome, {user.name}. Please choose your own password to continue.</p>}
        <Flash err={err} />
        <form class="stack" method="post" action="/account/password">
          <label>
            Current password
            <input name="current" type="password" required autocomplete="current-password" />
          </label>
          <label>
            New password <span class="hint">at least 8 characters</span>
            <input name="password" type="password" required minlength={8} autocomplete="new-password" />
          </label>
          <button class="btn dark">Save password</button>
        </form>
      </div>
    </section>
  )
}

function AppHead({ title, user, right }: { title: string; user: User; right?: any }) {
  return (
    <div class="app-head">
      <div>
        <div class="eyebrow">{user.role === 'admin' ? 'Admin' : 'Family'} · {user.name}</div>
        <h1 class="app-title">{title}</h1>
      </div>
      <div class="actions head-actions">
        {right}
        <a class="btn small ghost" href="/account/password">
          Password
        </a>
        <form class="inline" method="post" action="/logout">
          <button class="btn small ghost">Log out</button>
        </form>
      </div>
    </div>
  )
}

export function Dashboard({ user, memorials, flash }: { user: User; memorials: (Memorial & { pending: number })[]; flash?: string }) {
  return (
    <section class="app">
      <div class="wrap">
        <AppHead title="My memory pages" user={user} right={user.role === 'admin' ? <a class="btn small dark" href="/admin">Admin</a> : null} />
        <Flash msg={flash} />
        {memorials.length === 0 && (
          <div class="card">
            <h3>No memory page linked to your login yet</h3>
            <p class="muted">Pages are created by the {user.role === 'admin' ? 'admin (you)' : 'Forever team'} and then linked to your login. Once that is done, your page appears here and you can add the story, photos and approve messages.</p>
            {user.role === 'admin' ? (
              <a class="btn dark" href="/admin/memorials">Create a page</a>
            ) : (
              <p class="small muted">Waiting for your page? Message us on WhatsApp.</p>
            )}
          </div>
        )}
        <div class="grid g2">
          {memorials.map((m) => (
            <div class="card">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
                <span class="badge">{FAITHS[m.faith].label}</span>
                {m.pending > 0 ? <span class="badge orange">{m.pending} message{m.pending > 1 ? 's' : ''} waiting</span> : <span class="badge green">Up to date</span>}
              </div>
              <h3 style="margin-top:12px">{m.full_name}</h3>
              <p class="small muted">
                {m.privacy === 'public' ? 'Public' : m.privacy === 'pin' ? 'Private with PIN' : 'Anyone with the QR or link'} · Messages {m.auto_approve ? 'show at once' : 'need approval'}
              </p>
              <div class="actions">
                <a class="btn small dark" href={`/dashboard/m/${m.id}`}>
                  Edit
                </a>
                <a class="btn small" href={`/dashboard/m/${m.id}?tab=messages`}>
                  Messages
                </a>
                <a class="btn small ghost" href={`/m/${m.slug}`}>
                  View page
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const TABS = [
  ['details', 'Details'],
  ['photos', 'Photos'],
  ['messages', 'Messages'],
  ['settings', 'Privacy & messages'],
  ['qr', 'QR code'],
] as const

export function Editor({
  user,
  m,
  tab,
  photos,
  messages,
  owners,
  qrSvg,
  url,
  flash,
  err,
}: {
  user: User
  m: Memorial
  tab: string
  photos: Photo[]
  messages: Msg[]
  owners: { id: number; name: string; email: string }[]
  qrSvg: string
  url: string
  flash?: string
  err?: string
}) {
  const timeline = parseJSON<{ year: string; text: string }[]>(m.timeline_json, [])
    .map((t) => (t.year ? `${t.year} | ${t.text}` : t.text))
    .join('\n')
  const dates = parseJSON<{ label: string; date: string }[]>(m.dates_json, [])
    .map((d) => `${d.label} | ${d.date}`)
    .join('\n')
  const family = parseJSON<{ relation: string; name: string }[]>(m.family_json, [])
    .map((p) => (p.relation ? `${p.relation} | ${p.name}` : p.name))
    .join('\n')
  const videos = parseJSON<string[]>(m.videos_json, []).join('\n')
  const pendingCount = messages.filter((x) => x.status === 'pending').length
  const base = `/dashboard/m/${m.id}`

  return (
    <section class="app">
      <div class="wrap">
        <AppHead
          title={m.full_name}
          user={user}
          right={
            <>
              <a class="btn small ghost" href={user.role === 'admin' ? '/admin/memorials' : '/dashboard'}>
                ← Back
              </a>
              <a class="btn small" href={`/m/${m.slug}`} target="_blank">
                View page
              </a>
            </>
          }
        />
        <div class="tabs">
          {TABS.map(([id, label]) => (
            <a class={tab === id ? 'on' : ''} href={`${base}?tab=${id}`}>
              {label}
              {id === 'messages' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </a>
          ))}
        </div>
        <Flash msg={flash} err={err} />

        {tab === 'details' && (
          <form class="stack card" method="post" action={`${base}/details`}>
            <div class="row">
              <label>
                Full name
                <input name="full_name" required value={m.full_name} maxlength={120} />
              </label>
              <label>
                One line about them <span class="hint">e.g. "Teacher, gardener, storyteller"</span>
                <input name="tagline" value={m.tagline ?? ''} maxlength={160} />
              </label>
            </div>
            <div class="row">
              <label>
                Date of birth
                <input name="birth_date" type="date" value={m.birth_date ?? ''} />
              </label>
              <label>
                Date of passing
                <input name="death_date" type="date" value={m.death_date ?? ''} />
              </label>
            </div>
            <div class="row">
              <label>
                Faith style
                <select name="faith">
                  {Object.entries(FAITHS).map(([k, v]) => (
                    <option value={k} selected={m.faith === k}>
                      {v.symbol} {v.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Opening line <span class="hint">leave empty for the default of the faith style</span>
                <input name="opening_line" value={m.opening_line ?? ''} maxlength={120} placeholder={FAITHS[m.faith].opening} />
              </label>
            </div>
            <label class="check">
              <input type="checkbox" name="show_symbol" value="1" checked={!!m.show_symbol} /> Show the religious symbol at the top
            </label>
            <label>
              Life story <span class="hint">leave a blank line between paragraphs</span>
              <textarea name="story" rows={10} maxlength={20000}>
                {m.story ?? ''}
              </textarea>
            </label>
            <div class="row">
              <label>
                House name
                <input name="house_name" value={m.house_name ?? ''} maxlength={120} />
              </label>
              <label>
                Native place
                <input name="native_place" value={m.native_place ?? ''} maxlength={120} />
              </label>
              <label>
                Parish / mahal / temple
                <input name="community" value={m.community ?? ''} maxlength={120} />
              </label>
            </div>
            <div class="row">
              <label>
                Resting place <span class="hint">tomb, kabar, crematorium, ashes immersed at…</span>
                <input name="resting_place" value={m.resting_place ?? ''} maxlength={200} />
              </label>
              <label>
                Google Maps link <span class="hint">optional</span>
                <input name="map_url" type="url" value={m.map_url ?? ''} maxlength={500} />
              </label>
            </div>
            <label>
              Life timeline <span class="hint">one per line: year | what happened</span>
              <textarea name="timeline" rows={6} placeholder={'1961 | Started teaching\n1966 | Married Saraswathi'}>
                {timeline}
              </textarea>
            </label>
            <label>
              Remembrance dates <span class="hint">one per line: name | date (YYYY-MM-DD)</span>
              <textarea name="dates" rows={4} placeholder={FAITHS[m.faith].dates.map((d) => `${d} | 2026-01-01`).join('\n')}>
                {dates}
              </textarea>
            </label>
            <label>
              Family <span class="hint">one per line: relation | name</span>
              <textarea name="family" rows={4} placeholder={'Wife | Saraswathi Amma\nSon | Rajeev (Dubai)'}>
                {family}
              </textarea>
            </label>
            <label>
              YouTube videos <span class="hint">one link per line (funeral live stream, old clips)</span>
              <textarea name="videos" rows={3}>{videos}</textarea>
            </label>
            <button class="btn dark">Save details</button>
          </form>
        )}

        {tab === 'photos' && (
          <>
            <div class="card" style="margin-bottom:18px">
              <h3>Add photos</h3>
              <form class="stack" id="photo-form" method="post" action={`${base}/photos`} enctype="multipart/form-data">
                <label>
                  Photos <span class="hint">JPG, PNG or WebP, up to 8 MB each. Select several at once.</span>
                  <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required />
                </label>
                <label>
                  Caption <span class="hint">optional, used for all photos in this upload</span>
                  <input name="caption" maxlength={200} />
                </label>
                <label class="check">
                  <input type="checkbox" name="as_portrait" value="1" /> Use the first photo as the main portrait
                </label>
                <button class="btn dark" id="photo-btn">Upload</button>
              </form>
              <script dangerouslySetInnerHTML={{ __html: PHOTO_SCRIPT }} />
            </div>
            {photos.length === 0 ? (
              <p class="muted">No photos yet.</p>
            ) : (
              <div class="thumbs">
                {photos.map((p) => (
                  <div class="t">
                    <img src={`/media/${p.r2_key}`} alt="" />
                    <div class="small muted" style="margin:6px 0">
                      {p.caption}
                      {m.photo_key === p.r2_key && <span class="badge green">Portrait</span>}
                    </div>
                    <div class="actions">
                      {m.photo_key !== p.r2_key && (
                        <form class="inline" method="post" action={`${base}/photos/${p.id}/portrait`}>
                          <button class="btn small">Portrait</button>
                        </form>
                      )}
                      <form class="inline" method="post" action={`${base}/photos/${p.id}/delete`}>
                        <button class="btn small danger">Delete</button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'messages' && (
          <>
            <div class="card" style="margin-bottom:18px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center">
              <div>
                <strong>{m.auto_approve ? 'Auto-approve is ON.' : 'Auto-approve is OFF.'}</strong>{' '}
                <span class="muted">{m.auto_approve ? 'New messages show on the page straight away. You can still hide them.' : 'New messages wait here until you approve them.'}</span>
              </div>
              <form class="inline" method="post" action={`${base}/auto-approve`}>
                <input type="hidden" name="value" value={m.auto_approve ? '0' : '1'} />
                <button class="btn small dark">{m.auto_approve ? 'Turn off: approve each one' : 'Turn on: show at once'}</button>
              </form>
            </div>
            <MessageTable messages={messages} actionBase={base} />
          </>
        )}

        {tab === 'settings' && (
          <form class="stack card" method="post" action={`${base}/settings`}>
            <label>
              Who can see the page
              <select name="privacy">
                <option value="link" selected={m.privacy === 'link'}>
                  Anyone with the QR code or link (hidden from Google)
                </option>
                <option value="public" selected={m.privacy === 'public'}>
                  Public (can appear in Google)
                </option>
                <option value="pin" selected={m.privacy === 'pin'}>
                  Private: visitors need a PIN
                </option>
              </select>
            </label>
            <label>
              PIN <span class="hint">4 to 8 digits, only used for private pages</span>
              <input name="pin" inputmode="numeric" pattern="[0-9]{4,8}" value={m.pin ?? ''} />
            </label>
            <label class="check">
              <input type="checkbox" name="auto_approve" value="1" checked={!!m.auto_approve} /> Show new messages at once (auto-approve)
            </label>
            {user.role === 'admin' && (
              <>
                <hr style="border:0;border-top:1px solid var(--line);width:100%" />
                <div class="eyebrow">Admin only</div>
                <label>
                  Page address <span class="hint">/m/…  Changing it breaks printed QR codes.</span>
                  <input name="slug" value={m.slug} pattern="[a-z0-9-]{3,60}" />
                </label>
                <label>
                  Family owner
                  <select name="owner_id">
                    <option value="">No owner</option>
                    {owners.map((o) => (
                      <option value={String(o.id)} selected={m.owner_id === o.id}>
                        {o.name} ({o.email})
                      </option>
                    ))}
                  </select>
                </label>
                <label class="check">
                  <input type="checkbox" name="is_sample" value="1" checked={!!m.is_sample} /> Show as a sample on the home page
                </label>
                <label class="check">
                  <input type="checkbox" name="published" value="1" checked={!!m.published} /> Published (untick to hide the page)
                </label>
              </>
            )}
            <button class="btn dark">Save settings</button>
          </form>
        )}

        {tab === 'qr' && (
          <div class="grid g2">
            <div class="qr-card">
              <div class="eyebrow">Scan to remember</div>
              <div style="font-family:var(--serif);font-size:1.6rem">{m.full_name}</div>
              <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <div class="small muted">{url.replace(/^https?:\/\//, '')}</div>
              <div class="qr-brand">
                <span dangerouslySetInnerHTML={{ __html: LIGHT_MARK }} />
                <span>forever</span>
                <small>by ZELFX</small>
              </div>
            </div>
            <div class="card no-print">
              <h3>Use this QR code</h3>
              <p class="muted">This code always opens the page, even after you edit it. Do not change the page address after printing.</p>
              <div class="actions">
                <a class="btn dark" href={`/m/${m.slug}/qr.svg`} download={`${m.slug}-qr.svg`}>
                  Download QR (SVG, for printing)
                </a>
                <button class="btn" onclick="window.print()">
                  Print this card
                </button>
              </div>
              <p class="small muted" style="margin-top:14px">
                Page link: <a href={url}>{url}</a>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function MessageTable({ messages, actionBase, showMemorial }: { messages: Msg[]; actionBase: string | ((m: Msg) => string); showMemorial?: boolean }) {
  if (messages.length === 0) return <p class="muted">No messages yet.</p>
  return (
    <table class="list">
      <thead>
        <tr>
          {showMemorial && <th>Page</th>}
          <th>From</th>
          <th>Message</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {messages.map((x) => {
          const base = typeof actionBase === 'function' ? actionBase(x) : actionBase
          return (
            <tr>
              {showMemorial && (
                <td>
                  <a href={`/m/${x.slug}`}>{x.full_name}</a>
                </td>
              )}
              <td>
                <strong>{x.author_name}</strong>
                <div class="small muted">{x.relation}</div>
                <div class="small muted">{fmtDate(x.created_at.slice(0, 10))}</div>
              </td>
              <td style="white-space:pre-wrap;max-width:420px">{x.body}</td>
              <td>
                <span class={`badge ${x.status === 'approved' ? 'green' : x.status === 'pending' ? 'orange' : 'red'}`}>{x.status}</span>
              </td>
              <td>
                <div class="actions">
                  {x.status !== 'approved' && (
                    <form class="inline" method="post" action={`${base}/messages/${x.id}/approved`}>
                      <button class="btn small">Approve</button>
                    </form>
                  )}
                  {x.status !== 'hidden' && (
                    <form class="inline" method="post" action={`${base}/messages/${x.id}/hidden`}>
                      <button class="btn small ghost">Hide</button>
                    </form>
                  )}
                  <form class="inline" method="post" action={`${base}/messages/${x.id}/delete`}>
                    <button class="btn small danger">Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

// ---------------- Admin ----------------
const ADMIN_TABS = [
  ['', 'Overview'],
  ['memorials', 'Memory pages'],
  ['users', 'Families'],
  ['orders', 'Orders'],
  ['messages', 'Pending messages'],
  ['reports', 'Reports'],
] as const

export function AdminShell({ user, tab, children, flash, err }: { user: User; tab: string; children: any; flash?: string; err?: string }) {
  return (
    <section class="app">
      <div class="wrap">
        <AppHead title="Admin" user={user} />
        <div class="tabs">
          {ADMIN_TABS.map(([id, label]) => (
            <a class={tab === id ? 'on' : ''} href={`/admin${id ? '/' + id : ''}`}>
              {label}
            </a>
          ))}
        </div>
        <Flash msg={flash} err={err} />
        {children}
      </div>
    </section>
  )
}

export function AdminOverview({ stats }: { stats: Record<string, number> }) {
  const items: [string, string, string][] = [
    ['Memory pages', String(stats.memorials), '/admin/memorials'],
    ['Families', String(stats.users), '/admin/users'],
    ['New orders', String(stats.orders), '/admin/orders'],
    ['Messages waiting', String(stats.pending), '/admin/messages'],
    ['Open reports', String(stats.reports), '/admin/reports'],
  ]
  return (
    <div class="grid stats">
      {items.map(([l, v, h]) => (
        <a class="card" href={h} style="text-decoration:none;color:inherit">
          <div class="stat">{v}</div>
          <div class="muted">{l}</div>
        </a>
      ))}
    </div>
  )
}

export function AdminMemorials({ memorials, owners }: { memorials: (Memorial & { owner_name: string | null; pending: number })[]; owners: { id: number; name: string; email: string }[] }) {
  return (
    <>
      <div class="card" style="margin-bottom:18px">
        <h3>New memory page</h3>
        <form class="stack" method="post" action="/admin/memorials">
          <div class="row">
            <label>
              Full name of the person
              <input name="full_name" required maxlength={120} />
            </label>
            <label>
              Faith style
              <select name="faith">
                {Object.entries(FAITHS).map(([k, v]) => (
                  <option value={k}>{v.label}</option>
                ))}
              </select>
            </label>
            <label>
              Family owner
              <select name="owner_id">
                <option value="">Add later</option>
                {owners.map((o) => (
                  <option value={String(o.id)}>
                    {o.name} ({o.email})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button class="btn dark">Create page</button>
        </form>
      </div>
      <table class="list">
        <thead>
          <tr>
            <th>Name</th>
            <th>Address</th>
            <th>Family</th>
            <th>Settings</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {memorials.map((m) => (
            <tr>
              <td>
                <strong>{m.full_name}</strong>
                <div class="small muted">{FAITHS[m.faith].label}{m.is_sample ? ' · sample' : ''}{m.published ? '' : ' · hidden'}</div>
              </td>
              <td class="small">
                <a href={`/m/${m.slug}`}>/m/{m.slug}</a>
              </td>
              <td class="small">{m.owner_name ?? <span class="muted">none</span>}</td>
              <td class="small">
                {m.privacy} · {m.auto_approve ? 'auto-approve' : 'manual'}
                {m.pending > 0 && <div><span class="badge orange">{m.pending} waiting</span></div>}
              </td>
              <td>
                <div class="actions">
                  <a class="btn small dark" href={`/dashboard/m/${m.id}`}>
                    Edit
                  </a>
                  <form class="inline" method="post" action={`/admin/memorials/${m.id}/delete`} onsubmit="return confirm('Delete this page and all its photos and messages?')">
                    <button class="btn small danger">Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function AdminUsers({ users, created }: { users: (User & { phone: string | null; pages: number; created_at: string })[]; created?: { email: string; password: string } | null }) {
  return (
    <>
      {created && (
        <div class="flash">
          Login for the family: <strong>{created.email}</strong> / password <strong>{created.password}</strong>. Send this on WhatsApp. They will be asked to change it on first login.
        </div>
      )}
      <div class="card" style="margin-bottom:18px">
        <h3>Add a family member</h3>
        <form class="stack" method="post" action="/admin/users">
          <div class="row">
            <label>
              Name
              <input name="name" required maxlength={100} />
            </label>
            <label>
              Email <span class="hint">used to log in</span>
              <input name="email" type="email" required maxlength={120} />
            </label>
            <label>
              Phone <span class="hint">optional</span>
              <input name="phone" maxlength={20} />
            </label>
          </div>
          <button class="btn dark">Create login</button>
        </form>
      </div>
      <table class="list">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Pages</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr>
              <td>
                <strong>{u.name}</strong>
                <div class="small muted">{u.phone}</div>
              </td>
              <td class="small">{u.email}</td>
              <td>
                <span class={`badge ${u.role === 'admin' ? 'green' : ''}`}>{u.role}</span>
                {u.must_change_password ? <div class="small muted">temp password</div> : null}
              </td>
              <td>{u.pages}</td>
              <td>
                {u.role !== 'admin' && (
                  <div class="actions">
                    <form class="inline" method="post" action={`/admin/users/${u.id}/reset`}>
                      <button class="btn small">Reset password</button>
                    </form>
                    <form class="inline" method="post" action={`/admin/users/${u.id}/delete`} onsubmit="return confirm('Delete this login? Their pages stay but lose the owner.')">
                      <button class="btn small danger">Delete</button>
                    </form>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

type Order = { id: number; name: string; phone: string; email: string | null; country: string | null; plan: string; deceased_name: string | null; note: string | null; status: string; created_at: string }
export function AdminOrders({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p class="muted">No orders yet.</p>
  return (
    <table class="list">
      <thead>
        <tr>
          <th>Date</th>
          <th>Customer</th>
          <th>For</th>
          <th>Plan</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr>
            <td class="small">{fmtDate(o.created_at.slice(0, 10))}</td>
            <td>
              <strong>{o.name}</strong>
              <div class="small">
                <a href={`https://wa.me/${o.phone.replace(/\D/g, '')}`}>{o.phone}</a>
              </div>
              <div class="small muted">
                {o.email} {o.country}
              </div>
            </td>
            <td>
              {o.deceased_name}
              {o.note && <div class="small muted" style="white-space:pre-wrap">{o.note}</div>}
            </td>
            <td class="small">{planLabel(o.plan)}</td>
            <td>
              <form method="post" action={`/admin/orders/${o.id}`} class="actions">
                <select name="status" style="width:auto;padding:6px 10px">
                  {['new', 'contacted', 'paid', 'done', 'cancelled'].map((s) => (
                    <option value={s} selected={o.status === s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button class="btn small">Save</button>
              </form>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type Report = { id: number; reason: string; contact: string | null; resolved: number; created_at: string; full_name: string; slug: string; memorial_id: number }
export function AdminReports({ reports }: { reports: Report[] }) {
  if (reports.length === 0) return <p class="muted">No reports.</p>
  return (
    <table class="list">
      <thead>
        <tr>
          <th>Date</th>
          <th>Page</th>
          <th>Reason</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {reports.map((r) => (
          <tr>
            <td class="small">{fmtDate(r.created_at.slice(0, 10))}</td>
            <td>
              <a href={`/m/${r.slug}`}>{r.full_name}</a>
            </td>
            <td style="white-space:pre-wrap">
              {r.reason}
              {r.contact && <div class="small muted">Contact: {r.contact}</div>}
            </td>
            <td>
              {r.resolved ? (
                <span class="badge green">resolved</span>
              ) : (
                <form method="post" action={`/admin/reports/${r.id}/resolve`}>
                  <button class="btn small">Mark resolved</button>
                </form>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// Shrinks photos in the browser before upload (max 2000px JPEG). This also turns iPhone HEIC
// photos into JPEG where the browser can read them, and keeps big phone photos under the size limit.
const PHOTO_SCRIPT = `
(function(){
  var form = document.getElementById('photo-form'); if (!form) return;
  var btn = document.getElementById('photo-btn');
  function shrink(file){
    return new Promise(function(resolve){
      var url = URL.createObjectURL(file); var img = new Image();
      img.onload = function(){
        var max = 2000, w = img.naturalWidth, h = img.naturalHeight, r = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement('canvas'); cv.width = Math.round(w * r); cv.height = Math.round(h * r);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        cv.toBlob(function(b){ resolve(b ? new File([b], (file.name || 'photo').replace(/\\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.85);
      };
      img.onerror = function(){ URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }
  form.addEventListener('submit', function(e){
    var input = form.querySelector('input[type=file]'); if (!input || !input.files.length || !window.fetch) return;
    e.preventDefault(); btn.disabled = true; btn.textContent = 'Uploading...';
    Promise.all([].slice.call(input.files).map(shrink)).then(function(files){
      var fd = new FormData(form); fd.delete('photos');
      files.forEach(function(f){ fd.append('photos', f, f.name); });
      return fetch(form.action, { method: 'POST', body: fd, credentials: 'same-origin' });
    }).then(function(res){ window.location.href = res.url; })
      .catch(function(){ btn.disabled = false; btn.textContent = 'Upload'; form.submit(); });
  });
})();
`
