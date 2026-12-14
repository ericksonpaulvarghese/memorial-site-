// Forever brand (Dec 2026): plum #4A2338, blush #E8C3A8, cream #F6F0EC. Fonts: Cormorant Garamond + Inter.
export const CSS = `
:root{
  --ink:#4A2338; --ink-2:#562D44; --ink-3:#6A3E57;
  --cream:#F6F0EC; --cream-2:#EDE2DB; --paper:#FFFCFA;
  --blush:#E8C3A8; --rose:#9A5A74; --rose-d:#6E3654;
  --text:#2B1822; --muted:#6B5560; --line:#E2D3CA; --danger:#B42318; --warn:#B54708;
  --on-dark:#DCC8CF; --on-dark-2:#EBDDE2;
  --serif:'Cormorant Garamond',Georgia,serif; --sans:'Inter',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
  --r:14px;
}
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:var(--sans);color:var(--text);background:var(--cream);line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--rose-d)}
img{max-width:100%;display:block}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.1;margin:0 0 .4em}
h1{font-size:clamp(2.2rem,6vw,3.6rem)} h2{font-size:clamp(1.7rem,4vw,2.4rem)} h3{font-size:1.4rem}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
.narrow{max-width:720px}
.muted{color:var(--muted)} .small{font-size:.88rem} .center{text-align:center}
.eyebrow{font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--rose-d);font-weight:600}
.dark .eyebrow{color:var(--blush)}

/* header */
.nav{background:var(--ink);color:var(--cream);position:sticky;top:0;z-index:10;border-bottom:1px solid var(--ink-3)}
.nav .wrap{display:flex;align-items:center;gap:20px;height:62px}
.brand{font-family:var(--serif);font-weight:600;font-size:1.75rem;color:var(--cream);text-decoration:none;display:flex;align-items:center;gap:8px}
.brand-text{display:flex;flex-direction:column;line-height:1}.brand-text small{font-family:var(--sans);font-size:.6rem;letter-spacing:.12em;text-transform:uppercase;color:var(--on-dark);margin-top:3px}
.brand .mark{display:inline-flex;align-items:center;width:42px;height:38px}.brand .mark svg{width:42px;height:auto}
.nav nav{margin-left:auto;display:flex;gap:18px;align-items:center}
.nav nav a{color:var(--cream);text-decoration:none;font-size:.95rem;opacity:.85}
.nav nav a:hover{opacity:1}
@media(max-width:640px){.nav nav a.hide-sm{display:none}}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;padding:12px 22px;font:600 .95rem var(--sans);cursor:pointer;text-decoration:none;background:var(--blush);color:var(--ink);transition:transform .1s}
.btn:hover{transform:translateY(-1px)}
.btn.ghost{background:transparent;color:inherit;border:1.5px solid currentColor}
.btn.dark{background:var(--ink);color:var(--cream)}
.btn.small{padding:7px 14px;font-size:.85rem}
.btn.danger{background:#fde8e6;color:var(--danger)}
.btn.wa{background:#25D366;color:#fff}

/* sections */
.dark{background:var(--ink);color:var(--cream)}
.dark .muted{color:var(--on-dark)}
.hero{padding:80px 0 90px;position:relative;overflow:hidden}
.hero:after{content:'';position:absolute;right:-120px;top:-120px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(232,195,168,.18),transparent 70%)}
.hero .hero-tagline{font-family:var(--serif);font-style:italic;font-size:1.6rem;color:var(--blush);margin:-.2em 0 .7em}
.hero p.lead{font-size:1.2rem;max-width:560px;color:var(--on-dark-2)}
.section{padding:70px 0}
.grid{display:grid;gap:20px}
.g3{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.g2{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
.card{background:var(--paper);border:1px solid var(--line);border-radius:var(--r);padding:22px}
.dark .card{background:var(--ink-2);border-color:var(--ink-3)}
.step-n{font-family:var(--serif);font-size:2.4rem;color:var(--rose)}
.price{font-family:var(--serif);font-size:2.6rem}
.card.feature{border:2px solid var(--rose)}
ul.ticks{list-style:none;padding:0;margin:12px 0}
ul.ticks li{padding:4px 0 4px 24px;position:relative}
ul.ticks li:before{content:'✓';position:absolute;left:0;color:var(--rose);font-weight:700}
.faiths{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:999px;background:var(--ink-2);border:1px solid var(--ink-3);color:var(--cream);font-size:.9rem;text-decoration:none}
.chip.light{background:var(--cream-2);border-color:var(--line);color:var(--text)}
.badge{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.75rem;font-weight:600;background:var(--cream-2);color:var(--muted)}
.badge.green{background:#DFF3E8;color:#1E6B4A} .badge.orange{background:#FEF0C7;color:var(--warn)} .badge.red{background:#FDE8E6;color:var(--danger)}

/* footer */
footer{background:var(--ink);color:var(--on-dark);padding:40px 0;font-size:.9rem}
footer a{color:var(--cream);margin-right:16px}
footer .powered a{display:inline-flex;align-items:center;gap:8px;color:var(--on-dark);text-decoration:none;font-size:.85rem;letter-spacing:.04em}footer .powered b{color:var(--cream);letter-spacing:.08em}footer .powered a:hover b{color:var(--blush)}

/* forms */
form.stack{display:grid;gap:14px}
label{display:grid;gap:6px;font-weight:600;font-size:.92rem}
label .hint{font-weight:400;color:var(--muted);font-size:.84rem}
input,select,textarea{font:inherit;padding:11px 13px;border:1.5px solid var(--line);border-radius:10px;background:#fff;color:var(--text);width:100%}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--rose);box-shadow:0 0 0 3px rgba(154,90,116,.2)}
textarea{min-height:110px;resize:vertical}
.row{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.check{display:flex;gap:10px;align-items:flex-start;font-weight:500}
.check input{width:auto;margin-top:4px}
.flash{padding:12px 16px;border-radius:10px;margin:16px 0;background:#DFF3E8;color:#1E6B4A;font-weight:500}
.flash.err{background:#FDE8E6;color:var(--danger)}
.hp{position:absolute;left:-9999px}

/* memorial page */
.m-hero{background:var(--ink);color:var(--cream);text-align:center;padding:56px 20px 70px;position:relative}
.m-hero .symbol{font-size:1.8rem;color:var(--blush);margin-bottom:6px}
.m-hero .opening{font-family:var(--serif);font-style:italic;font-size:1.3rem;color:var(--blush);margin-bottom:22px}
.portrait{width:180px;height:180px;border-radius:50%;object-fit:cover;margin:0 auto 22px;border:4px solid var(--blush);box-shadow:0 0 0 8px rgba(232,195,168,.12)}
.portrait.initials{display:flex;align-items:center;justify-content:center;background:var(--ink-3);font-family:var(--serif);font-size:4rem;color:var(--blush)}
.m-hero h1{margin-bottom:.15em}
.m-hero .dates{font-size:1.05rem;letter-spacing:.06em;color:var(--on-dark-2)}
.m-hero .tagline{font-family:var(--serif);font-size:1.35rem;margin-top:12px;color:var(--cream)}
.m-body{max-width:760px;margin:-34px auto 0;padding:0 16px 60px;position:relative}
.m-card{background:var(--paper);border:1px solid var(--line);border-radius:var(--r);padding:26px;margin-bottom:18px}
.m-card h2{font-size:1.7rem}
.story p{margin:0 0 1em;font-size:1.05rem}
.facts{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;font-size:.98rem}
.facts dt{color:var(--muted)} .facts dd{margin:0}
.timeline{list-style:none;margin:0;padding:0;border-left:2px solid var(--rose);margin-left:8px}
.timeline li{position:relative;padding:0 0 18px 22px}
.timeline li:before{content:'';position:absolute;left:-7px;top:6px;width:12px;height:12px;border-radius:50%;background:var(--paper);border:2px solid var(--rose)}
.timeline .y{font-weight:700;color:var(--rose-d);margin-right:8px}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.gallery figure{margin:0}
.gallery img{aspect-ratio:1;object-fit:cover;border-radius:10px;width:100%}
.gallery figcaption{font-size:.82rem;color:var(--muted);margin-top:4px}
.video{position:relative;padding-top:56.25%;border-radius:10px;overflow:hidden;margin-bottom:12px}
.video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.msg{border-top:1px solid var(--line);padding:14px 0}
.msg:first-of-type{border-top:0}
.msg .who{font-weight:600} .msg .rel{color:var(--muted);font-size:.88rem}
.msg p{margin:6px 0 0;white-space:pre-wrap}
.share{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}

/* app (dashboard/admin) */
.app{padding:30px 0 60px}
.app-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:20px}
.tabs a{padding:8px 14px;border-radius:999px;text-decoration:none;color:var(--text);background:var(--cream-2);font-size:.9rem;font-weight:500}
.tabs a.on{background:var(--ink);color:var(--cream)}
table.list{width:100%;border-collapse:collapse;background:var(--paper);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;font-size:.93rem}
table.list th,table.list td{text-align:left;padding:11px 12px;border-bottom:1px solid var(--line);vertical-align:top}
table.list th{background:var(--cream-2);font-weight:600;font-size:.82rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
table.list tr:last-child td{border-bottom:0}
.inline{display:inline}
.actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.stat{font-family:var(--serif);font-size:2.4rem;line-height:1}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
.thumbs .t{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:6px}
.thumbs img{aspect-ratio:1;object-fit:cover;border-radius:6px;width:100%}
.qr-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:28px;text-align:center;max-width:360px;margin:0 auto}
.qr-card svg{width:220px;height:220px;margin:12px auto}
.qr-card .qr-brand{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-family:var(--serif);font-weight:600;font-size:1.4rem;color:var(--ink)}.qr-card .qr-brand svg{width:34px;height:auto;margin:0}.qr-card .qr-brand small{font-family:var(--sans,inherit);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
@media(min-width:641px) and (max-width:720px){table.list{display:block;overflow-x:auto}}
.app-title{font-size:2.4rem;margin:0}
.stats{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
table.list td{overflow-wrap:anywhere}
.hero-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
details.faq{border-bottom:1px solid var(--line);padding:4px 0}
details.faq summary{cursor:pointer;list-style:none;font-family:var(--serif);font-size:1.35rem;padding:14px 32px 14px 0;position:relative}
details.faq summary::-webkit-details-marker{display:none}
details.faq summary:after{content:'+';position:absolute;right:4px;top:10px;font-family:var(--sans);font-size:1.5rem;color:var(--rose-d)}
details.faq[open] summary:after{content:'–'}
details.faq p{margin:0 0 16px}
.price-card{max-width:520px;margin:24px auto 0}
.price-card .extra{background:var(--cream-2);border-radius:10px;padding:12px 14px;margin:6px 0 18px}
.price-card .btn{width:100%}
/* phones */
@media(max-width:640px){
  body{font-size:15.5px;line-height:1.6}
  /* Cormorant stays readable on phones: keep the serif, a little larger since its letters are small */
  h1,h2,h3,.price,.step-n,.stat,details.faq summary,.app-title{line-height:1.15}
  .m-hero h1{font-size:2.3rem;line-height:1.1}
  .wrap{padding:0 16px}
  .section{padding:44px 0}
  .hero{padding:52px 0 60px}
  .card,.m-card{padding:18px}
  h1{font-size:2rem}
  h2{font-size:1.65rem}
  h3{font-size:1.25rem}
  .hero h1{font-size:2.15rem;line-height:1.15}
  .hero h1 br{display:none}
  .hero p.lead{font-size:1rem;line-height:1.6}
  .hero .hero-tagline{font-size:1.3rem;margin:.2em 0 .6em}
  .eyebrow{font-size:.7rem}
  .m-card h2{font-size:1.5rem}
  .hero-ctas{flex-direction:column;gap:10px}
  .hero-ctas .btn{width:100%}
  .faiths{gap:8px}
  .grid{gap:12px}
  .steps .card{display:grid;grid-template-columns:44px 1fr;column-gap:6px;align-items:baseline;padding:16px}
  .steps .step-n{font-size:1.5rem;grid-row:span 2;line-height:1.2;color:var(--rose)}
  .steps h3,.why h3{margin-bottom:4px}
  .steps p,.why p{margin:0}
  .why .card{padding:16px}
  .plans .btn{width:100%}
  .plans .price{font-size:1.9rem}
  .share{flex-direction:column}
  .share .btn{width:100%}
  .share .btn.ghost{border:0;min-height:auto;padding:6px;font-weight:500;text-decoration:underline;color:var(--muted)}
  details.faq summary{font-size:1.15rem}
  details.faq summary:after{top:8px}
  .btn{min-height:46px;padding:12px 20px;font-size:1rem}
  .btn.small{min-height:40px;padding:8px 14px;font-size:.9rem}
  label{font-size:1rem}
  label .hint{font-size:.88rem}
  input,select,textarea{font-size:16px;padding:13px 14px;min-height:48px}
  .check{font-size:1rem}
  .check input{min-height:auto;width:22px;height:22px;margin-top:1px;flex:none}
  .nav .wrap{height:58px}
  .brand .mark{width:36px;height:32px}.brand .mark svg{width:36px;height:auto}
  .app{padding:20px 0 44px}
  .app-head{flex-direction:column;align-items:stretch;gap:12px;margin-bottom:16px}
  .app-title{font-size:1.6rem}
  .head-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}
  .head-actions>*{height:44px;min-height:0}
  .head-actions .btn{height:44px;min-height:0}
  .head-actions form{display:flex}
  .head-actions .btn,.head-actions form .btn{display:flex;width:100%}
  .tabs{gap:8px}
  .tabs a{padding:10px 16px;font-size:.95rem}
  .stats{grid-template-columns:1fr 1fr;gap:12px}
  .stat{font-size:1.7rem}
  /* tables become cards */
  table.list,table.list tbody,table.list tr,table.list td{display:block;width:100%}
  table.list{background:transparent;border:0;overflow:visible}
  table.list thead{display:none}
  table.list tr{background:var(--paper);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px;margin-bottom:12px}
  table.list td{border:0;padding:6px 0;max-width:none!important}
  table.list td[data-label]:not([data-label=""]):before{content:attr(data-label);display:block;font-size:.72rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
  table.list td .actions{padding-top:6px}
  table.list td .actions{align-items:start}
  table.list td .actions>*,table.list td .actions .btn{height:44px;min-height:0}
  table.list td .actions>*{flex:1 1 0}
  table.list td .actions form{display:flex}
  table.list td .actions .btn{display:flex;width:100%}
  .facts{grid-template-columns:1fr;gap:2px}
  .facts dd{margin-bottom:8px}
  .m-hero{padding:40px 16px 60px}
  .portrait{width:150px;height:150px}
  .gallery,.thumbs{grid-template-columns:repeat(2,1fr)}
  footer p{display:flex;flex-wrap:wrap;gap:6px 18px}
  footer a{margin-right:0;padding:6px 0}
}

@media print{.nav,footer,.no-print{display:none!important}body{background:#fff}}
`
