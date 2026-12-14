import type { Child } from 'hono/jsx'
import type { User } from '../lib'
import { NAV_MARK, ZELFX_MARK } from '../brand'

type Props = {
  brand: string
  title?: string
  description?: string
  user?: User | null
  noindex?: boolean
  ogImage?: string
  children: Child
}

// On phones, tables are shown as cards; copy each column heading onto its cells so they keep their labels.
const TABLE_LABELS = `document.querySelectorAll('table.list').forEach(function(t){var h=[].map.call(t.querySelectorAll('thead th'),function(x){return x.textContent.trim()});t.querySelectorAll('tbody tr').forEach(function(r){[].forEach.call(r.children,function(c,i){c.setAttribute('data-label',h[i]||'')})})})`

export function Layout({ brand, title, description, user, noindex, ogImage, children }: Props) {
  const fullTitle = title ? `${title} · ${brand}` : `${brand} · Their story, kept forever.`
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{fullTitle}</title>
        <meta name="description" content={description ?? 'Their story, kept forever. A lasting memory page for your loved one, opened by a QR code on a plaque, photo frame or card. For every faith.'} />
        {noindex && <meta name="robots" content="noindex, nofollow" />}
        <meta property="og:title" content={fullTitle} />
        {description && <meta property="og:description" content={description} />}
        <meta property="og:site_name" content={brand} />
        <meta property="og:type" content="website" />
        {ogImage && <meta property="og:image" content={ogImage} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#4A2338" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Inter:wght@400;500;600;700&display=swap"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="stylesheet" href="/static/app.css" />
      </head>
      <body>
        <header class="nav">
          <div class="wrap">
            <a class="brand" href="/">
              <span class="mark" dangerouslySetInnerHTML={{ __html: NAV_MARK }} />
              <span class="brand-text">
                {brand}
                <small>Powered by ZELFX</small>
              </span>
            </a>
            <nav>
              <a class="hide-sm" href="/#how">How it works</a>
              <a class="hide-sm" href="/#samples">Samples</a>
              <a class="hide-sm" href="/#pricing">Pricing</a>
              {user ? (
                <a href={user.role === 'admin' ? '/admin' : '/dashboard'}>My account</a>
              ) : (
                <a href="/login">Family login</a>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer>
          <div class="wrap">
            <p>
              <a href="/order">Order</a>
              <a href="/#faq">FAQ</a>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="/login">Family login</a>
            </p>
            <p>
              © {new Date().getUTCFullYear()} {brand}. Their story, kept forever.
            </p>
            <p class="powered">
              <a href="https://zelfx.in" target="_blank" rel="noopener">
                <span dangerouslySetInnerHTML={{ __html: ZELFX_MARK }} />
                Powered by <b>ZELFX</b>
              </a>
            </p>
          </div>
        </footer>
        <script dangerouslySetInnerHTML={{ __html: TABLE_LABELS }} />
      </body>
    </html>
  )
}

export function Flash({ msg, err }: { msg?: string | null; err?: string | null }) {
  return (
    <>
      {msg && <div class="flash">{msg}</div>}
      {err && <div class="flash err">{err}</div>}
    </>
  )
}
