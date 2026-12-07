const { chromium } = require('playwright');
const B = 'http://127.0.0.1:8787';
const OUT = '/mnt/project-files/memorial-site/screenshots/';
const ok = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1 } else console.log('PASS:', m) };
(async () => {
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } : undefined;
  const browser = await chromium.launch({ proxy });
  const shot = async (p, name, full = true) => { await p.waitForTimeout(400); await p.screenshot({ path: OUT + name, fullPage: full }) };
  // Admin
  const admin = await (await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } })).newPage();
  await admin.goto(B + '/'); await shot(admin, '1-home.png');
  await admin.goto(B + '/setup');
  await admin.fill('[name=name]', 'Erickson'); await admin.fill('[name=email]', 'admin@example.com'); await admin.fill('[name=password]', 'adminpass123');
  await admin.click('button[type=submit], form button'); await admin.waitForURL('**/admin');
  ok(admin.url().endsWith('/admin'), 'admin setup + login');
  await admin.goto(B + '/admin/users');
  await admin.fill('[name=name]', 'Rajeev Nair'); await admin.fill('[name=email]', 'rajeev@example.com'); await admin.fill('[name=phone]', '+971500000000');
  await admin.click('form[action="/admin/users"] button');
  const flash = await admin.textContent('.flash');
  const pw = flash.match(/password (\S+)\./)[1];
  ok(!!pw, 'family login created, temp password ' + pw);
  await admin.goto(B + '/admin/memorials');
  await admin.fill('[name=full_name]', 'Gopalan Nair');
  await admin.selectOption('form[action="/admin/memorials"] [name=faith]', 'hindu');
  await admin.selectOption('form[action="/admin/memorials"] [name=owner_id]', { label: 'Rajeev Nair (rajeev@example.com)' });
  await admin.click('form[action="/admin/memorials"] button');
  await admin.waitForURL(/dashboard\/m\/\d+/);
  const mid = admin.url().match(/m\/(\d+)/)[1];
  ok(!!mid, 'memorial created id ' + mid);

  // Family
  const famCtx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } });
  const fam = await famCtx.newPage();
  await fam.goto(B + '/login'); await shot(fam, '5-family-login.png', false);
  await fam.fill('[name=email]', 'rajeev@example.com'); await fam.fill('[name=password]', pw); await fam.click('form button');
  await fam.waitForURL('**/account/password'); ok(true, 'forced password change on first login');
  await fam.fill('[name=current]', pw); await fam.fill('[name=password]', 'familypass1'); await fam.click('form[action="/account/password"] button');
  await fam.waitForURL('**/dashboard**');
  ok((await fam.textContent('body')).includes('Gopalan Nair'), 'family sees their page on dashboard');
  await fam.goto(B + `/dashboard/m/${mid}`);
  await fam.fill('[name=tagline]', 'Farmer, father, friend of Thrissur');
  await fam.fill('[name=birth_date]', '1940-03-10'); await fam.fill('[name=death_date]', '2025-09-01');
  await fam.fill('[name=story]', 'Gopalan Achachan grew paddy and coconuts in Ollur for sixty years.\n\nHe was known for his laugh and his mango pickles.');
  await fam.fill('[name=house_name]', 'Puthenveettil'); await fam.fill('[name=native_place]', 'Ollur, Thrissur');
  await fam.fill('[name=resting_place]', 'Cremated at Paramekkavu Santhighat');
  await fam.fill('[name=timeline]', '1940 | Born in Ollur\n1965 | Married Kamalam\n2025 | Passed away');
  await fam.fill('[name=dates]', '16th day rites | 2025-09-16\nYearly shraddham | 2026-08-21');
  await fam.fill('[name=family]', 'Wife | Kamalam\nSon | Rajeev (Dubai)');
  await fam.click('form[action$="/details"] button');
  ok((await fam.textContent('.flash')).includes('Saved'), 'details saved');
  await shot(fam, '6-family-edit-details.png');
  await fam.goto(B + `/dashboard/m/${mid}?tab=photos`);
  await fam.setInputFiles('[name=photos]', ['/tmp/mtest/p0.jpg', '/tmp/mtest/p1.jpg', '/tmp/mtest/p2.jpg']);
  await fam.click('form[action$="/photos"] button');
  ok((await fam.$$('.thumbs img')).length === 3, 'uploaded 3 photos');
  // messages: auto approve OFF by default
  await fam.goto(B + `/dashboard/m/${mid}?tab=settings`);
  const slug = (await fam.textContent('.qr-card, body')).length && (await (await fam.goto(B + `/dashboard/m/${mid}?tab=qr`)).text()).match(/\/m\/([a-z0-9-]+)/)[1];
  await shot(fam, '9-qr-card.png', false);

  // Visitor
  const vis = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true })).newPage();
  await vis.goto(B + `/m/${slug}`);
  await vis.fill('[name=author_name]', 'Suresh'); await vis.fill('[name=relation]', 'Neighbour'); await vis.fill('[name=body]', 'He gave us mangoes every summer.');
  await vis.click('#write form button');
  ok((await vis.textContent('body')).includes('after the family approves'), 'visitor message pending (manual approval)');
  ok(!(await vis.textContent('#messages')).includes('mangoes every summer'), 'pending message hidden from page');
  // family approves
  await fam.goto(B + `/dashboard/m/${mid}?tab=messages`);
  await shot(fam, '7-family-approve-messages.png');
  await fam.click('form[action*="/approved"] button');
  await vis.goto(B + `/m/${slug}`);
  ok((await vis.textContent('#messages')).includes('mangoes every summer'), 'approved message visible to next visitor');
  // turn on auto approve
  await fam.goto(B + `/dashboard/m/${mid}?tab=messages`);
  await fam.click('form[action$="/auto-approve"] button');
  ok((await fam.textContent('body')).includes('Auto-approve is ON'), 'auto-approve turned on');
  await vis.fill('[name=author_name]', 'Meera'); await vis.fill('[name=body]', 'Miss you Achachan.');
  await vis.click('#write form button');
  ok((await vis.textContent('#messages')).includes('Miss you Achachan'), 'auto-approved message shows at once');
  await vis.goto(B + `/m/${slug}`); await shot(vis, '3-memorial-page-phone.png');
  // PIN privacy
  await fam.goto(B + `/dashboard/m/${mid}?tab=settings`);
  await fam.selectOption('[name=privacy]', 'pin'); await fam.fill('[name=pin]', '4321'); await fam.click('form[action$="/settings"] button');
  const vis2 = await (await browser.newContext()).newPage();
  await vis2.goto(B + `/m/${slug}`);
  ok((await vis2.textContent('body')).includes('Enter the PIN'), 'private page asks for PIN');
  await vis2.fill('[name=pin]', '0000'); await vis2.click('form button');
  ok((await vis2.textContent('body')).includes('not right'), 'wrong PIN rejected');
  await vis2.fill('[name=pin]', '4321'); await vis2.click('form button');
  ok((await vis2.textContent('body')).includes('Life story'), 'right PIN opens page');
  await fam.selectOption('[name=privacy]', 'link'); await fam.click('form[action$="/settings"] button');
  // family cannot see others' pages / admin
  const r1 = await fam.goto(B + '/admin'); ok(r1.status() === 403, 'family blocked from admin');
  const r2 = await fam.goto(B + '/dashboard/m/1'); ok(r2.status() === 404, 'family blocked from editing someone else\'s page');
  // QR svg
  const qr = await vis.goto(B + `/m/${slug}/qr.svg`); ok((await qr.text()).includes('<svg'), 'QR svg download works');
  // Order
  await vis.goto(B + '/order?plan=plaque');
  await vis.fill('[name=name]', 'Anil'); await vis.fill('[name=phone]', '+44 7700 900123'); await vis.fill('[name=deceased_name]', 'Thomas K.');
  await vis.click('form[action="/order"] button');
  ok((await vis.textContent('body')).includes('Thank you'), 'order submitted');
  // admin views
  await admin.goto(B + '/admin'); await shot(admin, '8-admin-overview.png', false);
  await admin.goto(B + '/admin/orders'); ok((await admin.textContent('body')).includes('Thomas K.'), 'admin sees order');
  await admin.goto(B + '/admin/memorials'); await shot(admin, '10-admin-pages.png');
  // samples
  const desk = await (await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } })).newPage();
  await desk.goto(B + '/m/sample-mariamma-joseph'); await shot(desk, '2-sample-christian.png');
  await desk.goto(B + '/m/sample-abdul-rahman'); await shot(desk, '4-sample-muslim.png');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1) });
