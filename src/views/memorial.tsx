import { FAITHS, fmtDate, parseJSON, youtubeId, type Memorial } from '../lib'
import { Flash } from './layout'

type Msg = { id: number; author_name: string; relation: string | null; body: string; created_at: string }
type Photo = { id: number; r2_key: string; caption: string | null }

export function initials(name: string) {
  return name
    .replace(/^[A-Z]\.\s*/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

export function MemorialPage({
  m,
  photos,
  messages,
  canEdit,
  posted,
  pending,
  err,
  url,
}: {
  m: Memorial
  photos: Photo[]
  messages: Msg[]
  canEdit: boolean
  posted?: boolean
  pending?: boolean
  err?: string
  url: string
}) {
  const f = FAITHS[m.faith]
  const timeline = parseJSON<{ year: string; text: string }[]>(m.timeline_json, [])
  const dates = parseJSON<{ label: string; date: string }[]>(m.dates_json, [])
  const family = parseJSON<{ relation: string; name: string }[]>(m.family_json, [])
  const videos = parseJSON<string[]>(m.videos_json, [])
    .map(youtubeId)
    .filter(Boolean) as string[]
  const opening = m.opening_line || f.opening
  const share = `https://wa.me/?text=${encodeURIComponent(`In loving memory of ${m.full_name}: ${url}`)}`

  return (
    <>
      <section class="m-hero">
        {m.show_symbol && f.symbol ? <div class="symbol">{f.symbol}</div> : null}
        <div class="opening">{opening}</div>
        {m.photo_key ? (
          <img class="portrait" src={`/media/${m.photo_key}`} alt={m.full_name} />
        ) : (
          <div class="portrait initials">{initials(m.full_name)}</div>
        )}
        <h1>{m.full_name}</h1>
        <div class="dates">
          {fmtDate(m.birth_date)}
          {m.birth_date || m.death_date ? ' — ' : ''}
          {fmtDate(m.death_date)}
        </div>
        {m.tagline && <div class="tagline">{m.tagline}</div>}
        {m.is_sample ? <p class="small muted" style="margin-top:14px">Sample page · made-up person</p> : null}
      </section>

      <div class="m-body">
        {canEdit && (
          <div class="m-card no-print" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="small">You manage this page.</span>
            <a class="btn small dark" href={`/dashboard/m/${m.id}`}>
              Edit page
            </a>
          </div>
        )}

        {m.story && (
          <div class="m-card story">
            <h2>Life story</h2>
            {m.story.split(/\n\s*\n/).map((p) => (
              <p>{p}</p>
            ))}
          </div>
        )}

        {(m.native_place || m.house_name || m.community || m.resting_place) && (
          <div class="m-card">
            <h2>Roots</h2>
            <dl class="facts">
              {m.house_name && (
                <>
                  <dt>House</dt>
                  <dd>{m.house_name}</dd>
                </>
              )}
              {m.native_place && (
                <>
                  <dt>Native place</dt>
                  <dd>{m.native_place}</dd>
                </>
              )}
              {m.community && (
                <>
                  <dt>Parish / mahal / temple</dt>
                  <dd>{m.community}</dd>
                </>
              )}
              {m.resting_place && (
                <>
                  <dt>Resting place</dt>
                  <dd>
                    {m.resting_place}
                    {m.map_url && (
                      <>
                        {' · '}
                        <a href={m.map_url} target="_blank" rel="noopener">
                          Map
                        </a>
                      </>
                    )}
                  </dd>
                </>
              )}
            </dl>
          </div>
        )}

        {timeline.length > 0 && (
          <div class="m-card">
            <h2>Life timeline</h2>
            <ul class="timeline">
              {timeline.map((t) => (
                <li>
                  {t.year && <span class="y">{t.year}</span>}
                  {t.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        {photos.length > 0 && (
          <div class="m-card">
            <h2>Photos</h2>
            <div class="gallery">
              {photos.map((p) => (
                <figure>
                  <a href={`/media/${p.r2_key}`} target="_blank" rel="noopener">
                    <img src={`/media/${p.r2_key}`} alt={p.caption ?? ''} loading="lazy" />
                  </a>
                  {p.caption && <figcaption>{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        )}

        {videos.length > 0 && (
          <div class="m-card">
            <h2>Videos</h2>
            {videos.map((id) => (
              <div class="video">
                <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} loading="lazy" allowfullscreen title="Video"></iframe>
              </div>
            ))}
          </div>
        )}

        {(dates.length > 0 || family.length > 0) && (
          <div class="m-card">
            {dates.length > 0 && (
              <>
                <h2>Remembrance dates</h2>
                <dl class="facts" style="margin-bottom:18px">
                  {dates.map((d) => (
                    <>
                      <dt>{d.label}</dt>
                      <dd>{fmtDate(d.date) || d.date}</dd>
                    </>
                  ))}
                </dl>
              </>
            )}
            {family.length > 0 && (
              <>
                <h2>Family</h2>
                <dl class="facts">
                  {family.map((p) => (
                    <>
                      <dt>{p.relation}</dt>
                      <dd>{p.name}</dd>
                    </>
                  ))}
                </dl>
              </>
            )}
          </div>
        )}

        <div class="m-card" id="messages">
          <h2>Memories and prayers</h2>
          {messages.length === 0 && <p class="muted">Be the first to share a memory.</p>}
          {messages.map((x) => (
            <div class="msg">
              <span class="who">{x.author_name}</span> {x.relation && <span class="rel">· {x.relation}</span>}
              <p>{x.body}</p>
            </div>
          ))}
        </div>

        <div class="m-card" id="write">
          <h2>{f.action}</h2>
          {posted && <Flash msg={pending ? 'Thank you. Your message will appear after the family approves it.' : 'Thank you. Your message has been added.'} />}
          <Flash err={err} />
          <form class="stack" method="post" action={`/m/${m.slug}/message#write`}>
            <div class="row">
              <label>
                Your name
                <input name="author_name" required maxlength={80} />
              </label>
              <label>
                How you knew them <span class="hint">optional</span>
                <input name="relation" maxlength={80} placeholder="Nephew, student, neighbour…" />
              </label>
            </div>
            <label>
              Your memory or prayer
              <textarea name="body" required maxlength={2000}></textarea>
            </label>
            <input class="hp" name="website" tabindex={-1} autocomplete="off" />
            <button class="btn dark" type="submit">
              Post
            </button>
            {!m.auto_approve && <p class="small muted">Messages appear after the family approves them.</p>}
          </form>
        </div>

        <div class="share no-print">
          <a class="btn wa small" href={share}>
            Share on WhatsApp
          </a>
          <a class="btn ghost small" href={`/m/${m.slug}/report`}>
            Report this page
          </a>
        </div>
      </div>
    </>
  )
}

export function PinPage({ m, err }: { m: Memorial; err?: string }) {
  return (
    <section class="section">
      <div class="wrap narrow center" style="max-width:420px">
        <div class="eyebrow">Private memory page</div>
        <h1 style="font-size:2.2rem">{m.full_name}</h1>
        <p class="muted">The family has kept this page private. Enter the PIN they shared with you.</p>
        <Flash err={err} />
        <form class="stack" method="post" action={`/m/${m.slug}/pin`}>
          <input name="pin" inputmode="numeric" required maxlength={12} placeholder="PIN" style="text-align:center;font-size:1.3rem" />
          <button class="btn dark">Open page</button>
        </form>
      </div>
    </section>
  )
}

export function ReportPage({ m, ok }: { m: Memorial; ok?: boolean }) {
  return (
    <section class="section">
      <div class="wrap narrow" style="max-width:520px">
        <h1 style="font-size:2.2rem">Report a page</h1>
        <p class="muted">About the page for {m.full_name}.</p>
        {ok ? (
          <Flash msg="Thank you. We will look into it within two days." />
        ) : (
          <form class="stack" method="post" action={`/m/${m.slug}/report`}>
            <label>
              What is wrong?
              <textarea name="reason" required maxlength={2000} placeholder="Wrong person, wrong details, family dispute, abusive message…"></textarea>
            </label>
            <label>
              Your phone or email <span class="hint">optional, so we can reply</span>
              <input name="contact" maxlength={120} />
            </label>
            <input class="hp" name="website" tabindex={-1} autocomplete="off" />
            <button class="btn dark">Send report</button>
          </form>
        )}
      </div>
    </section>
  )
}
