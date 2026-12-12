import { FAITHS, year, type Memorial } from '../lib'
import { Flash } from './layout'

// One price: page + QR plate for one person or a couple. Each extra person on the same page is ₹2,500 more.
export const BASE_PRICE = 4999
export const EXTRA_PERSON = 2500
const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const PRICE_ITEMS = [
  'Memory page with life story, photos and timeline',
  'Steel or acrylic QR plate for a photo frame, tomb or kabar',
  'QR code image for notice cards and WhatsApp',
  'Family login to edit and approve messages',
  'Help writing the life story',
  'Kept online for at least 25 years',
]
// Order form choices, by how many people the page is for.
export const PLANS = [2, 3, 4, 5].map((n) => ({
  id: `people-${n}`,
  name: n === 2 ? 'One person or a couple' : `${n} people`,
  price: inr(BASE_PRICE + Math.max(0, n - 2) * EXTRA_PERSON),
}))
export const planLabel = (id: string) => {
  const p = PLANS.find((x) => x.id === id)
  return p ? `${p.name} (${p.price})` : id
}

export function Home({ brand, samples, wa }: { brand: string; samples: Memorial[]; wa: string }) {
  return (
    <>
      <section class="dark hero">
        <div class="wrap">
          <div class="eyebrow">Memory pages · QR plaques · For every faith</div>
          <h1>
            Keep their story{' '}
            <br />
            for the generations to come.
          </h1>
          <p class="hero-tagline">Their story, kept forever.</p>
          <p class="lead">
            A lasting memory page for your loved one: their life story, photos, voice and the dates the family remembers. Anyone can open it by scanning a QR code on a photo frame, tomb, kabar or remembrance card.
          </p>
          <p class="hero-ctas">
            <a class="btn" href="/order">
              Order a memory page
            </a>
            <a class="btn ghost" href="#samples">
              See a sample
            </a>
          </p>
          <div class="faiths">
            <span class="chip">🪔 Hindu</span>
            <span class="chip">✝ Christian</span>
            <span class="chip">☪ Muslim</span>
            <span class="chip">♡ Any faith or none</span>
          </div>
        </div>
      </section>

      <section class="section" id="how">
        <div class="wrap">
          <div class="eyebrow">How it works</div>
          <h2>Three simple steps</h2>
          <div class="grid g3 steps" style="margin-top:24px">
            <div class="card">
              <div class="step-n">1</div>
              <h3>Tell us about them</h3>
              <p class="muted">Send photos and a few memories on WhatsApp, or fill the form. We write and design the page with you.</p>
            </div>
            <div class="card">
              <div class="step-n">2</div>
              <h3>Get your QR code</h3>
              <p class="muted">Put it on the photo frame, the tomb or kabar, the death notice, or the cards for the 16th day, 40th day or orma.</p>
            </div>
            <div class="card">
              <div class="step-n">3</div>
              <h3>Family keeps it alive</h3>
              <p class="muted">Relatives anywhere in the world scan, read and leave memories. You log in to add photos and approve messages.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section dark">
        <div class="wrap">
          <div class="eyebrow">Why families do this</div>
          <h2>So the grandchildren know who they were.</h2>
          <div class="grid g3 why" style="margin-top:24px">
            <div class="card">
              <h3>Children abroad</h3>
              <p class="muted">Many of us live far from home. One scan, from Dubai or London, and the whole family story is there.</p>
            </div>
            <div class="card">
              <h3>Roots and native place</h3>
              <p class="muted">House name, village, parish, mahal or temple, and where they rest. Things that get forgotten in one generation.</p>
            </div>
            <div class="card">
              <h3>Remembrance dates</h3>
              <p class="muted">Shraddham, orma, 40th day: the page keeps the dates so everyone remembers together.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="samples">
        <div class="wrap">
          <div class="eyebrow">Samples</div>
          <h2>See what a memory page looks like</h2>
          <p class="muted">These are sample pages with made-up people.</p>
          <div class="grid g3" style="margin-top:24px">
            {samples.map((m) => (
              <a class="card" href={`/m/${m.slug}`} style="text-decoration:none;color:inherit">
                <div class="badge">{FAITHS[m.faith].symbol} {FAITHS[m.faith].label}</div>
                <h3 style="margin-top:12px">{m.full_name}</h3>
                <p class="muted small">
                  {year(m.birth_date)} – {year(m.death_date)} · {m.native_place}
                </p>
                <p class="small">{m.tagline}</p>
                <span class="small" style="color:var(--emerald-d);font-weight:600">
                  Open page →
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section class="section" id="pricing" style="background:var(--cream-2)">
        <div class="wrap">
          <div class="eyebrow">Pricing</div>
          <h2>One payment. No yearly fees.</h2>
          <div class="price-card card feature">
            <span class="badge green">One person or a couple</span>
            <div class="price">{inr(BASE_PRICE)}</div>
            <div class="muted small">one time, memory page + QR plate included</div>
            <ul class="ticks">
              {PRICE_ITEMS.map((i) => (
                <li>{i}</li>
              ))}
            </ul>
            <p class="extra">
              <strong>+ {inr(EXTRA_PERSON)}</strong> for each extra person on the same page, for example grandparents or a whole family.
            </p>
            <a class="btn" href="/order">
              Order a memory page
            </a>
          </div>
        </div>
      </section>

      <section class="section" id="faq">
        <div class="wrap narrow">
          <div class="eyebrow">Questions</div>
          <h2>Frequently asked</h2>
          <details class="faq">
            <summary>Is it only for one religion?</summary>
            <p class="muted">No. Each family chooses a Hindu, Christian, Muslim or no-religion style. Only the words and symbol change. Everything else is the same for everyone.</p>
          </details>
          <details class="faq">
            <summary>Who can see the page?</summary>
            <p class="muted">You choose: anyone with the QR or link (the default, hidden from Google), fully public, or private with a PIN.</p>
          </details>
          <details class="faq">
            <summary>Can strangers post anything?</summary>
            <p class="muted">Visitors can leave a memory or prayer. You choose whether messages appear at once or only after you approve them.</p>
          </details>
          <details class="faq">
            <summary>How much does it cost?</summary>
            <p class="muted">{inr(BASE_PRICE)} for one person or a couple, including the QR plate. Each extra person on the same page is {inr(EXTRA_PERSON)} more. One payment, no yearly fees.</p>
          </details>
          <details class="faq">
            <summary>How long will the page stay online?</summary>
            <p class="muted">At least 25 years, and you can download a full copy any time.</p>
          </details>
          <details class="faq">
            <summary>Do we need to install an app?</summary>
            <p class="muted">No. The QR opens in any phone camera.</p>
          </details>
          <p style="margin-top:26px">
            <a class="btn wa" href={wa}>
              Ask on WhatsApp
            </a>
          </p>
        </div>
      </section>
    </>
  )
}

export function OrderPage({ plan, ok, err, wa }: { plan?: string; ok?: boolean; err?: string; wa: string }) {
  return (
    <section class="section">
      <div class="wrap narrow">
        <div class="eyebrow">Order</div>
        <h1>Order a memory page</h1>
        {ok ? (
          <>
            <Flash msg="Thank you. We will call or WhatsApp you within one day." />
            <p>
              <a class="btn wa" href={wa}>
                Message us on WhatsApp now
              </a>
            </p>
          </>
        ) : (
          <>
            <p class="muted">Tell us a little. We will contact you on WhatsApp, set up the page for you and send you a family login to manage it. Pay only after you see the page.</p>
            <Flash err={err} />
            <form class="stack" method="post" action="/order">
              <div class="row">
                <label>
                  Your name
                  <input name="name" required maxlength={100} />
                </label>
                <label>
                  WhatsApp number
                  <input name="phone" required maxlength={20} placeholder="+91 or country code" />
                </label>
              </div>
              <div class="row">
                <label>
                  Email <span class="hint">optional</span>
                  <input name="email" type="email" maxlength={120} />
                </label>
                <label>
                  Country you live in
                  <input name="country" maxlength={60} placeholder="India, UAE, UK…" />
                </label>
              </div>
              <label>
                Name of your loved one
                <input name="deceased_name" maxlength={120} />
              </label>
              <label>
                Who is the page for? <span class="hint">price includes the QR plate</span>
                <select name="plan">
                  {PLANS.map((p) => (
                    <option value={p.id} selected={p.id === plan}>
                      {p.name} ({p.price})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Anything else <span class="hint">optional</span>
                <textarea name="note" maxlength={2000}></textarea>
              </label>
              <input class="hp" name="website" tabindex={-1} autocomplete="off" />
              <button class="btn" type="submit">
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  )
}

export function TextPage({ title, children }: { title: string; children: any }) {
  return (
    <section class="section">
      <div class="wrap narrow">
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  )
}

export function PrivacyPage({ brand }: { brand: string }) {
  return (
    <TextPage title="Privacy policy">
      <p class="muted">Draft. To be reviewed before launch.</p>
      <p>{brand} stores the details, photos and messages a family adds to a memory page, and the contact details you give when ordering. We use them only to run the page and contact you about it.</p>
      <p>We never sell or share family data, never show ads on memory pages, and never use it for advertising. Memory pages are hidden from search engines unless the family makes them public.</p>
      <p>Visitors who leave a message share their name and message with the family. The family can hide or delete any message.</p>
      <p>To have data removed or corrected, contact us on WhatsApp.</p>
    </TextPage>
  )
}

export function TermsPage({ brand }: { brand: string }) {
  return (
    <TextPage title="Terms">
      <p class="muted">Draft. To be reviewed before launch.</p>
      <p>{brand} keeps each paid memory page online for at least 25 years from purchase. A part of every payment goes to a hosting fund for this. The family can download a full copy at any time.</p>
      <p>The person who ordered the page, or the family member they name, controls it. In a family dispute we may hide a page until the family agrees.</p>
      <p>Only add photos and words you have the right to share. We may remove content that is abusive, false or about the wrong person. Anyone can report a page using the link at its foot.</p>
    </TextPage>
  )
}
