# Forever: memorial pages website

Memory pages for loved ones who have passed away, opened by a QR code on a plaque, photo frame, tomb, kabar or remembrance card. Works for every faith (Hindu, Christian, Muslim, none).

Brand name: **Forever** (set in `BRAND_NAME` in `wrangler.toml`).

## What is in it

- **Public site**: home, how it works, 3 sample memorials (made-up people), pricing, FAQ, order form (saved to the database, then WhatsApp), privacy and terms drafts.
- **Memorial page** `/m/<name>`: portrait, dates, faith style (symbol and opening line), life story, roots (house, native place, parish/mahal/temple, resting place + map), timeline, photo gallery, YouTube videos, remembrance dates, family, messages from visitors, WhatsApp share, report link. Privacy per page: public, link-only (default, hidden from Google) or PIN.
- **Family login** `/login`: email + password (temporary password must be changed on first login). Family can edit details, upload photos, set the portrait, choose privacy, and handle messages: **auto-approve ON** (messages show at once) or **OFF** (approve, hide or delete each). QR code card to print and SVG to download.
- **Admin** `/admin`: overview, create memory pages and assign a family, create family logins (temp password shown once), reset passwords, orders with status, all pending messages, reports.

## Why Cloudflare (free forever tier)

| Need | Service | Free limit |
| --- | --- | --- |
| Website + server code | Cloudflare Workers | 100,000 requests a day |
| Database | Cloudflare D1 (SQLite) | 5 GB, 5 million row reads and 100,000 writes a day |
| Photos | Cloudflare R2 | 10 GB storage, no download (egress) fees |
| Domain + HTTPS | Cloudflare DNS | free; domain itself is paid yearly |

It never sleeps or pauses (Supabase free projects pause when idle), needs no server to look after (Oracle Cloud Always Free is a full Linux VM you must patch, back up and keep busy, or Oracle may reclaim it), and pages load fast from Cloudflare's Kochi/Mumbai/Chennai edge. If it ever outgrows the free tier, the Workers Paid plan is $5 a month.

Note: turning on R2 asks for a card on the Cloudflare account, but nothing is charged below 10 GB.

## One-time setup (about 20 minutes)

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. On your computer, in this folder:
   ```bash
   npm install
   npx wrangler login
   npx wrangler d1 create memorial-db        # copy the database_id it prints into wrangler.toml
   npx wrangler r2 bucket create forever-photos
   npx wrangler d1 migrations apply memorial-db --remote
   ```
3. In `wrangler.toml` set `BRAND_NAME`, `WHATSAPP_NUMBER` (country code, no +) and `SITE_URL` (now `https://myforeverpages.com`).
4. Deploy: `npx wrangler deploy`. It prints a free `*.workers.dev` address that works at once.
5. Open `<address>/setup` once and create your admin account. This page switches itself off after the first user.

## Email alerts to the admin

Every new **order**, **visitor message** on a memory page (sample pages excluded) and **report** sends an email to the admin with the details and a link to log in and review it. Nothing is approved from the email; it is only an alert.

It uses Cloudflare's own email sending (the `[[send_email]]` binding in `wrangler.toml`): free, no extra account or API key. One-time setup in the Cloudflare dashboard:

1. Open the `myforeverpages.com` domain → **Email** → **Email Routing** → **Get started / Enable**, and let it add its DNS records.
2. **Destination addresses** → **Add** your admin account's email → open the verification email in that inbox and click the link.

That is all. Alerts come from `alerts@myforeverpages.com` and go to the admin account email(s) on the site. Optional settings (Workers → memorial-site → Settings → Variables):

- `ADMIN_EMAIL`: send to other address(es) instead, comma separated. Each must be verified as in step 2 (the Workers Free plan only sends to verified addresses).
- `NOTIFY_FROM`: a different sender address on the domain.

If something is not set up, the site works as before and the error shows in the Worker logs.

## Domain

1. Buy the domain (Cloudflare Registrar sells .com at cost; for .in use any registrar such as GoDaddy or BigRock and point its nameservers to Cloudflare).
2. Cloudflare dashboard → Workers & Pages → memorial-site → Settings → Domains & Routes → Add → Custom domain → `yourbrand.in` (and `www`).
3. Set `SITE_URL` to the domain and deploy again, so QR codes use it. **Print QR codes only after this**, because a QR holds the full address.

## Run locally

```bash
npm install
npx wrangler d1 migrations apply memorial-db --local
npx wrangler dev        # http://localhost:8787, then /setup
```

## Backups

`npx wrangler d1 export memorial-db --remote --output backup.sql` saves the whole database. D1 also keeps 30 days of point-in-time history (Time Travel).

## Not built yet (phase 2 from the design doc)

Family space linking several generations and a family tree, anniversary reminders by WhatsApp/email, voice notes, story prompts, Malayalam labels, online payment, family self-download of a full copy.
