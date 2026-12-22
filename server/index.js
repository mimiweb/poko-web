import express from 'express';
import cookieParser from 'cookie-parser';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db, q } from './db.js';
import { aboutPage, privacyPage } from './pages.js';

const DEV = process.argv.includes('--dev');
const PORT = Number(process.env.PORT || 3000);
const GOAL = Number(process.env.WISH_GOAL || 50);
const PUB = (process.env.ADSENSE_PUB_ID || '').replace(/^ca-/, ''); // 예: pub-1234567890123456
const AD_SLOT_PC = process.env.ADSENSE_SLOT_PC || '';                // PC 728×90 광고 단위 ID
const THEMES = { tree: '소원 나무', garden: '소원 정원', sky: '소원 밤하늘', bowl: '소원 어항', island: '소원 섬', village: '소원 마을' };
const SECURE = !DEV;

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});

/* ---------- 도우미 ---------- */
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const ALPHA = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newSlug = () => Array.from({ length: 10 }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join('');
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const obj = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '을' : '를'); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BANNED = (process.env.BANNED_WORDS || '').split(',').map((w) => w.trim()).filter(Boolean);
const banned = (s) => BANNED.some((w) => s.includes(w));
const cookieOpts = (maxAgeDays) => ({ httpOnly: true, sameSite: 'lax', secure: SECURE, path: '/', maxAge: maxAgeDays * 864e5 });
const ownerCookie = (slug) => 'o_' + slug;
const isOwner = (req, row) => { const t = req.cookies[ownerCookie(row.slug || '')]; return !!t && sha(t) === row.owner_hash; };
function visitor(req, res) {
  let v = req.cookies.vid;
  if (!v || !/^[A-Za-z0-9_-]{20,}$/.test(v)) { v = crypto.randomBytes(18).toString('base64url'); res.cookie('vid', v, cookieOpts(730)); }
  return sha('v:' + v);
}
const buckets = new Map();
function limit(key, max, windowMs) {
  const now = Date.now(), b = buckets.get(key) || { n: 0, t: now };
  if (now - b.t > windowMs) { b.n = 0; b.t = now; }
  b.n++; buckets.set(key, b);
  return b.n <= max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 36e5) buckets.delete(k); }, 6e5).unref();
const jsonOnly = (req, res, next) => (req.method === 'GET' || req.is('application/json') ? next() : res.status(415).json({ error: '잘못된 요청이에요' }));
const noStore = (res) => res.set('Cache-Control', 'private, no-store');

/** 친구에게 보내도 되는 값만 담은 응답. 소원(wish)은 여기에 절대 넣지 않습니다. */
function publicView(row, req, res) {
  const vh = visitor(req, res);
  const rows = q.cheerNames.all(row.id);
  const mine = rows.findIndex((r) => r.visitor_hash === vh);
  return { slug: row.slug, nick: row.nick, theme: row.theme, fromNick: row.from_nick || null, cheers: rows.map((r) => r.name), count: rows.length, goal: GOAL, isOwner: isOwner(req, row), myIndex: mine };
}

/* ---------- API ---------- */
app.use('/api', jsonOnly);

app.post('/api/wishes', (req, res) => {
  if (!limit('c:' + req.ip, 20, 36e5)) return res.status(429).json({ error: '잠시 후 다시 시도해 주세요' });
  const nick = clean(req.body.nick, 10), wish = clean(req.body.wish, 60), theme = String(req.body.theme || '');
  if (!nick || !wish || !THEMES[theme]) return res.status(400).json({ error: '별명, 소원, 테마를 확인해 주세요' });
  if (banned(nick)) return res.status(400).json({ error: '사용할 수 없는 별명이에요' });
  let fromNick = null;
  if (typeof req.body.from === 'string' && /^[A-Za-z0-9]{6,16}$/.test(req.body.from)) fromNick = q.publicBySlug.get(req.body.from)?.nick || null;
  const token = crypto.randomBytes(32).toString('base64url');
  let slug;
  for (let i = 0; i < 5; i++) { slug = newSlug(); try { q.insertWish.run(slug, nick, wish, theme, sha(token), fromNick, Date.now()); break; } catch (e) { if (i === 4) throw e; } }
  res.cookie(ownerCookie(slug), token, cookieOpts(730));
  noStore(res);
  res.json({ slug });
});

app.get('/api/mine', (req, res) => {
  noStore(res);
  const spaces = [];
  for (const [k, v] of Object.entries(req.cookies)) {
    if (!k.startsWith('o_')) continue;
    const row = q.publicBySlug.get(k.slice(2));
    if (row && sha(v) === row.owner_hash) spaces.push({ slug: row.slug, theme: row.theme, nick: row.nick, count: q.cheerCount.get(row.id).n });
  }
  res.json({ spaces });
});

app.get('/api/w/:slug', (req, res) => {
  const row = q.publicBySlug.get(req.params.slug);
  if (!row) return res.status(404).json({ error: '찾을 수 없어요' });
  noStore(res);
  res.json(publicView(row, req, res));
});

app.get('/api/w/:slug/owner', (req, res) => {
  noStore(res);
  const row = q.wishBySlug.get(req.params.slug);
  if (!row || !isOwner(req, { ...row, slug: req.params.slug })) return res.status(403).json({ error: '소원 주인만 볼 수 있어요' });
  res.json({ wish: row.wish });
});

app.patch('/api/w/:slug/owner', (req, res) => {
  noStore(res);
  const row = q.wishBySlug.get(req.params.slug);
  if (!row || !isOwner(req, { ...row, slug: req.params.slug })) return res.status(403).json({ error: '소원 주인만 수정할 수 있어요' });
  const wish = clean(req.body.wish, 60);
  if (!wish) return res.status(400).json({ error: '소원을 입력해 주세요' });
  q.updateWish.run(wish, row.id);
  res.json({ ok: true });
});

app.post('/api/w/:slug/cheers', (req, res) => {
  noStore(res);
  if (!limit('h:' + req.ip, 60, 36e5)) return res.status(429).json({ error: '잠시 후 다시 시도해 주세요' });
  const row = q.publicBySlug.get(req.params.slug);
  if (!row) return res.status(404).json({ error: '찾을 수 없어요' });
  if (isOwner(req, row)) return res.status(403).json({ error: '내 소원 공간에는 응원할 수 없어요' });
  const name = clean(req.body.name, 10);
  if (!name) return res.status(400).json({ error: '별명을 입력해 주세요' });
  if (banned(name)) return res.status(400).json({ error: '사용할 수 없는 별명이에요' });
  const vh = visitor(req, res);
  db.exec('BEGIN IMMEDIATE');
  try {
    const n = q.cheerCount.get(row.id).n;
    if (n >= GOAL) { db.exec('ROLLBACK'); return res.status(409).json({ error: '응원이 이미 가득 찼어요' }); }
    q.insertCheer.run(row.id, name, vh, Date.now());
    db.exec('COMMIT');
    res.json({ index: n, count: n + 1, goal: GOAL });
  } catch (e) {
    db.exec('ROLLBACK');
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: '이미 응원했어요' });
    throw e;
  }
});

/* ---------- 정적 페이지 · 광고 ---------- */
app.get('/ads.txt', (req, res) => {
  res.type('text/plain');
  res.send(PUB ? `google.com, ${PUB}, DIRECT, f08c47fec0942fa0\n` : '# ADSENSE_PUB_ID 환경 변수를 설정하면 여기에 게시자 정보가 들어갑니다.\n');
});
app.get('/privacy', (req, res) => res.type('html').send(privacyPage(process.env.CONTACT_EMAIL)));
app.get('/about', (req, res) => res.type('html').send(aboutPage(process.env.CONTACT_EMAIL)));
app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));
app.get('/robots.txt', (req, res) => res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /api/\n'));

/* ---------- HTML: 공개 정보로만 메타 태그를 만듭니다 ---------- */
function headFor(req) {
  const base = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  const m = req.path.match(/^\/w\/([A-Za-z0-9]+)\/?$/);
  let title = 'POKO · 친구들의 응원으로 자라는 소원 공간';
  let desc = '소원은 나만 볼 수 있어요. 친구들의 응원으로 나만의 작은 픽셀 공간을 키워보세요.';
  let image = `${base}/og/tree.png`;
  let url = base + req.path;
  if (m) {
    const row = q.publicBySlug.get(m[1]);
    if (row) { title = `${row.nick}님의 ${obj(THEMES[row.theme])} 응원해 주세요`; desc = '어떤 소원인지는 비밀이지만, 따뜻한 응원을 보내주세요!'; image = `${base}/og/${row.theme}.png`; }
  }
  // 광고: 작성 화면(/new)에는 애드센스 스크립트를 넣지 않습니다.
  const ads = PUB && req.path !== '/new'
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${esc(PUB)}" crossorigin="anonymous" data-overlays="bottom"></script>`
    : '';
  const cfg = { adClient: PUB ? 'ca-' + PUB : '', adSlotPc: AD_SLOT_PC };
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="POKO">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(url)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg">
${ads}
<script>window.__POKO__=${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>`;
}

let vite, template;
if (DEV) {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  app.use(vite.middlewares);
} else {
  template = fs.readFileSync(path.resolve('dist/index.html'), 'utf8');
  app.use(express.static('dist', { index: false, maxAge: '7d' }));
}
app.use(express.static('public', { maxAge: '1d' }));

app.get(['/', '/new', '/w/:slug'], async (req, res, next) => {
  try {
    let html = DEV ? await vite.transformIndexHtml(req.originalUrl, fs.readFileSync('index.html', 'utf8')) : template;
    res.set('Cache-Control', 'no-cache').type('html').send(html.replace('<!--POKO_HEAD-->', headFor(req)));
  } catch (e) { next(e); }
});
app.use('/api', (req, res) => res.status(404).json({ error: '없는 주소예요' }));
app.use((req, res) => res.status(404).type('html').send('<!doctype html><meta charset="utf-8"><title>POKO</title><p style="font-family:sans-serif;padding:40px">페이지를 찾을 수 없어요. <a href="/">처음으로</a></p>'));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: '잠시 문제가 생겼어요' }); });

app.listen(PORT, () => console.log(`POKO ${DEV ? 'dev ' : ''}server on http://localhost:${PORT}`));
