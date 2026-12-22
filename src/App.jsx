import { useCallback, useEffect, useRef, useState } from 'react';
import Space from './Space.jsx';
import { api } from './api.js';
import { SAMPLE, VERB, OBJC, hstr, fm, shadow, stageOf } from './engine.js';

/* ---------- 설정 ---------- */
export const GOAL = 50; // 응원이 이 숫자에 닿으면 ‘소원 완성’
const THEMES = [
  ['tree', '소원 나무', '리본', '리본이'], ['garden', '소원 정원', '꽃', '꽃이'], ['sky', '소원 밤하늘', '별', '별이'],
  ['bowl', '소원 어항', '물고기', '물고기가'], ['island', '소원 섬', '나무와 동물', '나무와 동물이'], ['village', '소원 마을', '작은 집', '작은 집이'],
];
const TH = Object.fromEntries(THEMES.map((t) => [t[0], { id: t[0], name: t[1], obj: t[2], subj: t[3] }]));
const ST = [[0, '작은 새싹'], [1, '어린 공간'], [6, '자라는 공간'], [16, '꽃피는 공간'], [31, '풍성한 공간'], [50, '특별한 소원 공간']];
const STN = { tree: ['작은 새싹', '어린 나무', '잎이 자란 나무', '꽃이 핀 나무', '열매 맺은 나무', '특별한 소원 나무'] };
const CFG = window.__POKO__ || {};
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 ? a : b); };

/* ---------- 작은 픽셀 아이콘 ---------- */
const LOCK = ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kyyyyyk', 'kyykyyk', 'kyykyyk', 'kkkkkkk'];
const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
const POKO = ['.....ll...', '....lll...', '....k.....', '..kkkkkk..', '.kmmmmmmk.', 'kmmmmmmmMk', 'kmommmomMk', 'kcmmkmmcMk', 'kmmmmmmmMk', '.kMMMMMMk.', '..kk..kk..'];
const OBJM = {
  tree: ['.kk.kk.', 'krrkrrk', 'krrRrrk', '.kkRkk.', '..krk..', '.kr.rk.', '.k...k.'], garden: ['.r.r.', 'rrzrr', '.rrr.', '..A..', '.aA..', '..A..'],
  sky: ['..k..', '.krk.', 'krwrk', '.kRk.', 'k.k.k'], bowl: ['R..rrr.', 'RRrrrkr', 'RRrrrrr', 'R..rrr.'],
  island: ['..kkkkk..', '.krrrrrk.', 'krPrrrrRk', 'krrrrrrRk', 'krrrrrRRk', '.kRrrRRk.', '..kkTkk..', '...ktk...', '...ktk...', '..kttTk..'],
  village: ['....k....', '...krk...', '..krrrk..', '.krrrrrk.', 'kRRRRRRRk', '.kwwwwwk.', '.kLwdwLk.', '.kwwdwwk.', '.kkkkkkk.'],
};
const OBP = { k: '#3B2C4A', z: '#FFE066', A: '#4FAE4B', a: '#7ED957', w: '#FFFFFF', P: '#FFF3F8', T: '#6E4436', t: '#A0674B', L: '#FFE066', d: '#B7795A' };
function Pix({ map, pal, p, label }) {
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'} style={{ position: 'relative', display: 'inline-block', width: map[0].length * p, height: map.length * p, flexShrink: 0 }}>
      <span style={{ position: 'absolute', left: 0, top: 0, width: p, height: p, boxShadow: shadow(fm(map), pal, p) }} />
    </span>
  );
}
function ObjIcon({ theme, name, index, p }) {
  const c = OBJC[(hstr(name) + index) % 6];
  return <Pix map={OBJM[theme] || OBJM.tree} pal={{ ...OBP, r: c[0], R: c[1] }} p={p} />;
}
const Lock = ({ p = 3, dark }) => <Pix map={LOCK} pal={dark ? { k: '#1F5A47', y: '#5EE0B5' } : { k: '#3B2C4A', y: '#FFC145' }} p={p} />;

/* ---------- 라우팅 ---------- */
function useRoute() {
  const [loc, setLoc] = useState(() => ({ path: location.pathname, q: new URLSearchParams(location.search) }));
  useEffect(() => { const f = () => setLoc({ path: location.pathname, q: new URLSearchParams(location.search) }); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  const nav = useCallback((to, replace) => { history[replace ? 'replaceState' : 'pushState']({}, '', to); setLoc({ path: location.pathname, q: new URLSearchParams(location.search) }); scrollTo(0, 0); }, []);
  return { ...loc, nav };
}
function useWide() {
  const mq = '(min-width: 768px)';
  const [w, setW] = useState(() => matchMedia(mq).matches);
  useEffect(() => { const m = matchMedia(mq); const f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return w;
}
function useShortScreen() { return typeof innerHeight === 'number' && innerHeight < 760; }

/* ---------- 공통 ---------- */
function Toast({ text }) { return text ? <div className="toast pk-fade" role="status">{text}</div> : null; }
function useToast() {
  const [t, setT] = useState(null); const r = useRef();
  const show = useCallback((s) => { clearTimeout(r.current); setT(s); r.current = setTimeout(() => setT(null), 2600); }, []);
  return [t, show];
}
function TopBar({ nav, right }) {
  return (
    <header className="topbar">
      <a href="/" onClick={(e) => { e.preventDefault(); nav('/'); }} className="pixel" style={{ fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>POKO</a>
      {right}
    </header>
  );
}
/** PC 전용 728×90 리더보드. 모바일 하단 고정 광고는 애드센스 자동 광고의 ‘앵커 광고’가 맡습니다. */
function AdPc() {
  const ref = useRef(null);
  const live = CFG.adClient && CFG.adSlotPc;
  useEffect(() => {
    if (!live || !ref.current || !ref.current.offsetParent) return;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* noop */ }
  }, [live]);
  return (
    <div className="ad-pc" aria-label="광고">
      <span className="body-text" style={{ position: 'absolute', left: 40, top: 12, padding: '0 6px', border: '1px solid #7E7299', borderRadius: 3, fontSize: 11, lineHeight: '18px', color: '#5B4A6B' }}>광고</span>
      {live
        ? <ins ref={ref} className="adsbygoogle" style={{ display: 'inline-block', width: 728, height: 90 }} data-ad-client={CFG.adClient} data-ad-slot={CFG.adSlotPc} />
        : <span className="body-text" style={{ width: 728, maxWidth: 'calc(100% - 140px)', height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#E9E5F0', fontSize: 13, color: '#5B4A6B' }}>광고 자리 · 728×90 (ADSENSE 설정 후 표시)</span>}
    </div>
  );
}
function Footer() {
  return (
    <footer className="footer">
      <span className="pixel" style={{ fontWeight: 700 }}>POKO</span>
      <a href="/about">서비스 소개</a><a href="/privacy">개인정보처리방침</a>
    </footer>
  );
}
function Dialog({ label, onClose, children }) {
  useEffect(() => { const f = (e) => e.key === 'Escape' && onClose && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [onClose]);
  return (
    <div className="dim pk-fade" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="dialog pk-popin" role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </div>
  );
}
function Confetti() {
  return Array.from({ length: 14 }, (_, i) => (
    <span key={i} className="pk-conf" aria-hidden="true" style={{ position: 'absolute', left: `${4 + i * 7}%`, top: 0, width: 7, height: 7, background: OBJC[i % 6][0], animationDelay: `${-(i * 0.37) % 2.2}s` }} />
  ));
}
function stageInfo(theme, count) {
  const s = stageOf(count), next = s < 5 ? ST[s + 1][0] : null, lo = ST[s][0];
  const fill = next ? Math.round(((count - lo) / (next - lo)) * 10) : 10;
  return { lv: s + 1, name: (STN[theme] || ST.map((x) => x[1]))[s], next, fill, nextText: next ? `다음 단계까지 ${next - count}명` : '소원 완성!' };
}
function Segs({ fill }) {
  return <div style={{ display: 'flex', gap: 3 }}>{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ flex: 1, height: 9, background: i < fill ? '#5EE0B5' : '#DCD3F2' }} />)}</div>;
}
function shareOrCopy(url, text, toast) {
  if (navigator.share) { navigator.share({ text, url }).catch(() => {}); return; }
  navigator.clipboard?.writeText(`${text}\n${url}`).then(() => toast('링크와 메시지를 복사했어요'), () => toast('복사하지 못했어요. 주소창의 링크를 복사해 주세요'));
}

/* ---------- 1. 서비스 메인 ---------- */
function Main({ nav }) {
  const wide = useWide();
  const [i, setI] = useState(0);
  const [mine, setMine] = useState([]);
  useEffect(() => {
    api.mine().then((r) => setMine(r.spaces || [])).catch(() => {});
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % 6), 3600); return () => clearInterval(t);
  }, []);
  const th = THEMES[i];
  const px = wide ? 7 : 5;
  return (
    <div className="page">
      <TopBar nav={nav} right={<span style={{ fontSize: 15, color: 'var(--sub)' }}>친구들의 응원으로 자라는 소원 공간</span>} />
      <main className="wrap">
        <div className="m-only" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="pixel" style={{ fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>POKO</span>
          <span className="pb2" style={{ fontSize: 13, padding: '4px 9px', background: '#fff' }}>6가지 소원 공간</span>
        </div>
        <h1 className="m-only" style={{ fontSize: 26, lineHeight: 1.3 }}>친구들의 응원으로 자라는<br />나만의 작은 소원 공간</h1>
        <div className="world">
          <Space theme={th[0]} names={SAMPLE.slice(0, 22)} px={px} nick="포코" />
          <span className="hud pb2" style={{ left: 10, top: 10 }}>{th[1]}</span>
        </div>
        <div className="side">
          <h1 style={{ fontSize: wide ? 44 : 0, lineHeight: 1.25, display: wide ? 'block' : 'none' }}>친구들의 응원으로 자라는<br />나만의 작은 소원 공간</h1>
          <p className="body-text" style={{ fontSize: wide ? 17 : 13, lineHeight: 1.7, color: 'var(--sub)', textAlign: wide ? 'left' : 'center' }}>소원은 나만 볼 수 있어요. 친구들은 별명만 남기면 응원할 수 있고, 응원이 쌓일수록 공간이 자라요.</p>
          <div style={{ display: 'flex', justifyContent: wide ? 'flex-start' : 'space-between', gap: 18, fontSize: 14 }}>
            {[['1', '#FFC145', '소원 빌기'], ['2', '#6EC6FF', '친구에게 공유'], ['3', '#5EE0B5', '응원으로 쑥쑥']].map(([n, c, t]) => (
              <span key={n} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="pixel" style={{ fontSize: 11, padding: '2px 5px', background: c }}>{n}</span>{t}</span>
            ))}
          </div>
          <button type="button" className="btn btn-primary" style={{ width: '100%', maxWidth: 360 }} onClick={() => location.assign('/new')}>소원 빌기</button>
          {mine.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 14 }}>
              <span>내 소원 공간</span>
              {mine.map((m) => <button key={m.slug} type="button" className="btn btn-small pb2" onClick={() => nav('/w/' + m.slug)}>{TH[m.theme]?.name} · {m.count}명</button>)}
            </div>
          )}
        </div>
      </main>
      <AdPc /><Footer />
    </div>
  );
}

/* ---------- 2·3. 소원 작성 → 테마 선택 ---------- */
function NewWish({ nav, q }) {
  const from = q.get('from');
  const carried = from ? localStorage.getItem('poko_nick') || '' : '';
  const [step, setStep] = useState(1);
  const [nick, setNick] = useState(carried);
  const [wish, setWish] = useState('');
  const [theme, setTheme] = useState('tree');
  const [grow, setGrow] = useState(10);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const ok = nick.trim() && wish.trim();
  const dth = TH[theme];
  const create = async () => {
    setBusy(true); setErr('');
    try { const r = await api.create({ nick: nick.trim(), wish: wish.trim(), theme, from }); location.replace(`/w/${r.slug}?created=1`); }
    catch (e) { setErr(e.message); setBusy(false); }
  };
  const Head = ({ title, n, back }) => (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button type="button" aria-label="뒤로" className="btn icon-btn pb3" style={{ background: '#fff' }} onClick={back}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span style={{ flex: 1, fontSize: 18 }}>{title}</span>
        <span className="pixel" style={{ fontSize: 12 }}>STEP {n}/2</span>
      </div>
      <div style={{ display: 'flex', gap: 4 }}><span style={{ flex: 1, height: 8, background: 'var(--pink)' }} /><span style={{ flex: 1, height: 8, background: n === 2 ? 'var(--pink)' : '#DCD3F2' }} /></div>
    </>
  );
  return (
    <div className="page">
      <TopBar nav={nav} right={null} />
      <main style={{ width: '100%', maxWidth: 420, margin: '0 auto', padding: '16px 20px 28px', display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
        {step === 1 && (
          <>
            <Head title={from ? '나도 소원 빌기' : '소원 빌기'} n={1} back={() => history.back()} />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, marginTop: 6 }}>
              <span className="pk-hop"><Pix map={POKO} pal={{ k: '#3B2C4A', m: '#FFE9A8', M: '#F2C46D', o: '#3B2C4A', c: '#FF9EB5', l: '#5CCB72' }} p={5} /></span>
              <div className="pb3" style={{ padding: '10px 14px', background: '#fff', fontSize: 17 }}>{from ? `이번엔 ${nick || '나'}님의 소원 차례!` : '어떤 소원을 빌어볼까?'}</div>
            </div>
            <label htmlFor="nick" style={{ fontSize: 16 }}>내 별명</label>
            <input id="nick" className="input pb3" maxLength={10} value={nick} onChange={(e) => setNick(e.target.value.slice(0, 10))} placeholder="친구들에게 보일 이름 (최대 10자)" autoComplete="nickname" />
            {from && carried && <span className="body-text" style={{ fontSize: 12, color: '#5B4A6B', marginTop: -8 }}>응원할 때 쓴 별명을 그대로 가져왔어요</span>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><label htmlFor="wish" style={{ fontSize: 16 }}>이루고 싶은 소원</label><span className="pixel" style={{ fontSize: 11, color: '#5B4A6B' }}>{wish.length}/60</span></div>
            <textarea id="wish" className="input pb3" maxLength={60} value={wish} onChange={(e) => setWish(e.target.value.slice(0, 60))} placeholder="예) 올해는 꼭 마라톤 완주하기" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--mint)', boxShadow: '3px 0 #2BAE84, -3px 0 #2BAE84, 0 3px #2BAE84, 0 -3px #2BAE84' }}>
              <Lock />
              <span className="body-text" style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.5, color: 'var(--mint-d)' }}>소원은 나만 볼 수 있어요. 마음속 소원을 자유롭게 적어보세요!</span>
            </div>
            <button type="button" className="btn btn-primary" style={{ marginTop: 'auto' }} disabled={!ok} onClick={() => setStep(2)}>다음 · 테마 고르기</button>
          </>
        )}
        {step === 2 && (
          <>
            <Head title="테마 고르기" n={2} back={() => setStep(1)} />
            <h2 style={{ fontSize: 23, marginTop: 4 }}>어떤 공간에서 소원을 키울까요?</h2>
            <div style={{ display: 'flex', gap: 16 }}>
              <div className="pb4" style={{ position: 'relative', width: 216, height: 240, flexShrink: 0 }}>
                <Space theme={theme} names={SAMPLE.slice(0, grow)} px={3} nick={nick || '나'} />
                <span className="pixel" style={{ position: 'absolute', left: 6, top: 6, zIndex: 100, padding: '2px 6px', background: 'var(--ink)', color: '#fff', fontSize: 10 }}>PREVIEW</span>
              </div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 21 }}>{dth.name}</span>
                <span className="body-text" style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--sub)' }}>친구가 응원할 때마다 {dth.subj} 하나씩 늘어나요.</span>
                <span style={{ marginTop: 'auto', fontSize: 13, color: 'var(--sub)' }}>응원이 모이면?</span>
                {[0, 10, 30].map((n) => (
                  <button key={n} type="button" aria-pressed={grow === n} className="btn pb3" style={{ height: 34, fontSize: 14, background: grow === n ? 'var(--gold)' : '#fff' }} onClick={() => setGrow(n)}>{n === 0 ? '처음 (0명)' : `친구 ${n}명`}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '14px 12px', marginTop: 6 }}>
              {THEMES.map(([id, name]) => (
                <button key={id} type="button" aria-pressed={theme === id} aria-label={name + ' 선택'} onClick={() => setTheme(id)}
                  style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontFamily: 'Jua', fontSize: 14, color: theme === id ? '#C2185B' : 'var(--ink)' }}>
                  <span style={{ position: 'relative', width: 90, height: 100, boxShadow: `4px 0 ${theme === id ? '#FF5C8A' : '#3B2C4A'}, -4px 0 ${theme === id ? '#FF5C8A' : '#3B2C4A'}, 0 4px ${theme === id ? '#FF5C8A' : '#3B2C4A'}, 0 -4px ${theme === id ? '#FF5C8A' : '#3B2C4A'}` }}>
                    <Space theme={id} names={SAMPLE.slice(0, 18)} px={1.25} still time="day" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
            {err && <span role="alert" className="body-text" style={{ color: '#C2185B', fontSize: 14 }}>{err}</span>}
            <button type="button" className="btn btn-primary" style={{ marginTop: 'auto' }} disabled={busy} onClick={create}>{busy ? '만드는 중…' : '이 테마로 소원 공간 만들기'}</button>
          </>
        )}
      </main>
    </div>
  );
}

/* ---------- 4~12. 소원 공간 (주인 / 친구) ---------- */
function SpacePage({ slug, q, nav }) {
  const wide = useWide();
  const short = useShortScreen();
  const [d, setD] = useState(null);
  const [wish, setWish] = useState('');
  const [err, setErr] = useState('');
  const [sheet, setSheet] = useState(null); // cheer | share | list | edit | thanks
  const [shareKind, setShareKind] = useState('invite');
  const [name, setName] = useState('');
  const [editText, setEditText] = useState('');
  const [busy, setBusy] = useState(false);
  const [bump, setBump] = useState(false);
  const [lastFill, setLastFill] = useState(false);
  const [doneSeen, setDoneSeen] = useState(() => localStorage.getItem('poko_done_' + slug) === '1');
  const [toast, showToast] = useToast();
  const created = q.get('created') === '1';

  const load = useCallback(() => api.space(slug).then(setD).catch((e) => setErr(e.status === 404 ? '찾을 수 없는 소원 공간이에요.' : e.message)), [slug]);
  useEffect(() => { load(); const t = setInterval(() => document.visibilityState === 'visible' && load(), 10000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (d?.isOwner) api.owner(slug).then((r) => setWish(r.wish)).catch(() => {}); }, [d?.isOwner, slug]);

  if (err) return <div className="page"><TopBar nav={nav} /><main className="wrap"><p style={{ fontSize: 20, textAlign: 'center' }}>{err}</p><button type="button" className="btn btn-primary" onClick={() => nav('/')}>처음으로</button></main><Footer /></div>;
  if (!d) return <div className="page"><main className="wrap"><p className="pixel" style={{ textAlign: 'center' }}>LOADING…</p></main></div>;

  const th = TH[d.theme], owner = d.isOwner, count = d.count, si = stageInfo(d.theme, count);
  const full = count >= d.goal;
  const url = `${location.origin}/w/${d.slug}`;
  const myIdx = d.myIndex ?? -1;
  const meName = localStorage.getItem('poko_nick') || '친구';
  const px = wide ? 7 : short ? 4 : 5;
  const showDone = owner && full && !doneSeen && !created;
  const inviteMsg = '나에게 이루고 싶은 소원이 생겼어! 내 소원이 이루어질 수 있도록 응원해 줘.';
  const thanksMsg = '덕분에 내 소원 공간이 가득 찼어! 응원해 줘서 정말 고마워.';

  const sendCheer = async () => {
    const n = name.trim(); if (!n) return;
    setBusy(true);
    try {
      const r = await api.cheer(slug, n);
      localStorage.setItem('poko_nick', n);
      setSheet(null); setBusy(false); setBump(true); setTimeout(() => setBump(false), 800);
      setLastFill(r.count >= d.goal);
      setD((x) => ({ ...x, count: r.count, cheers: [...x.cheers, n], myIndex: r.index }));
      showToast(`${n}님이 ${VERB[d.theme]}!`);
      setTimeout(() => setSheet('thanks'), 2400);
    } catch (e) { setBusy(false); showToast(e.message); if (e.status === 409) load(); }
  };
  const saveWish = async () => { try { await api.editWish(slug, editText.trim()); setWish(editText.trim()); setSheet(null); showToast('소원을 수정했어요'); } catch (e) { showToast(e.message); } };
  // 광고가 없는 작성 화면은 새로 불러와 애드센스 스크립트가 따라오지 않게 합니다.
  const goNewFromFriend = () => location.assign('/new?from=' + encodeURIComponent(slug));
  const closeDone = () => { localStorage.setItem('poko_done_' + slug, '1'); setDoneSeen(true); };

  const world = (size = px) => (
    <div className="world">
      <Space theme={d.theme} names={d.cheers} px={size} nick={d.nick} wish={owner ? wish : undefined} tagIdx={owner ? -1 : myIdx} />
      <span className={'hud pb2 ' + (bump ? 'pk-bump' : '')} style={{ left: 10, top: 10 }}><Pix map={HEART} pal={{ x: '#FF5C8A' }} p={2} />응원 {count}명</span>
      <span className="hud hud-r">{si.name}</span>
    </div>
  );
  const header = () => (
    <div className="panel pb4" style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '8px 8px 8px 10px', boxShadow: '4px 0 #3B2C4A,-4px 0 #3B2C4A,0 4px #3B2C4A,0 -4px #3B2C4A,0 8px #C8B9F2' }}>
      <div className="pb3" style={{ width: 46, height: 46, flexShrink: 0, background: 'var(--gold)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span className="pixel" style={{ fontSize: 10, lineHeight: 1 }}>LV</span><span className="pixel" style={{ fontWeight: 700, fontSize: 21, lineHeight: 1 }}>{si.lv}</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ fontSize: 20, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.nick}님의 {th.name}</h1>
        <span style={{ fontSize: 13, color: '#5B4A6B' }}>{owner ? '내 소원 공간' : '친구의 소원 공간'}</span>
      </div>
      {owner && <button type="button" aria-label="공유하기" className="btn icon-btn pb3" onClick={() => { setShareKind('invite'); setSheet('share'); }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v8h14v-8" /></svg></button>}
    </div>
  );

  /* 4. 생성 완료 */
  if (created && owner) {
    return (
      <div className="page">
        <TopBar nav={nav} />
        <main className="wrap">
          {d.fromNick && <span className="body-text" style={{ fontSize: 12, fontWeight: 500, padding: '4px 10px', background: '#fff', borderRadius: 12, width: 'auto', alignSelf: 'center' }}>{d.fromNick}님의 소원을 응원하고 나도 소원을 빌었어요</span>}
          <h1 className="pk-popin" style={{ fontSize: 27, textAlign: 'center' }}>소원 공간이 생겼어요!</h1>
          <p className="body-text" style={{ fontSize: 14, color: 'var(--sub)', textAlign: 'center', marginTop: -4 }}>친구들의 응원으로 나만의 소원 공간을 채워보세요!</p>
          {world(wide ? 6 : 4)}
          <div className="side">
            <div className="panel pb4" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontSize: 18 }}>{d.nick}님의 {th.name}</span>
              <span className="body-text" style={{ display: 'flex', gap: 8, fontSize: 14 }}><span style={{ flexShrink: 0, fontFamily: 'Jua', fontSize: 12, padding: '2px 7px', background: 'var(--mint)', color: 'var(--mint-d)' }}>나만 보여요</span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wish}</span></span>
            </div>
            <div className="panel pb3" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px 6px 12px' }}>
              <span className="pixel" style={{ flex: 1, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</span>
              <button type="button" className="btn btn-small pb2" style={{ background: '#E8F6FF' }} onClick={() => navigator.clipboard?.writeText(url).then(() => showToast('링크를 복사했어요'))}>링크 복사</button>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => { setShareKind('invite'); setSheet('share'); }}>{d.fromNick ? '새로운 친구에게 공유하기' : '친구에게 공유하기'}</button>
            <button type="button" className="btn-text" style={{ alignSelf: 'center' }} onClick={() => nav('/w/' + slug, true)}>내 소원 공간으로 가기</button>
          </div>
        </main>
        <AdPc /><Footer />
        {sheet === 'share' && <ShareDialog d={d} th={th} url={url} msg={inviteMsg} title={d.fromNick ? '새로운 친구에게 공유하기' : '친구에게 공유하기'} onClose={() => setSheet(null)} toast={showToast} />}
        <Toast text={toast} />
      </div>
    );
  }

  return (
    <div className="page">
      <TopBar nav={nav} right={!owner ? <button type="button" className="btn btn-secondary pb3" style={{ height: 42, padding: '0 18px' }} onClick={goNewFromFriend}>나도 소원 빌기</button> : <span style={{ fontSize: 15, color: 'var(--sub)' }}>{d.nick}님, 안녕하세요</span>} />
      <main className="wrap">
        <div className="m-only">{header()}</div>
        {world()}
        <div className="side">
          <div style={{ display: wide ? 'block' : 'none' }}>{header()}</div>
          {owner ? (
            <>
              <div className="panel pb4" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 9px 9px 12px' }}>
                <Lock />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 12, color: '#2B7D62' }}>{full ? '이루어진 소원 · 나만 보여요' : '나만 보는 소원'}</span>
                  <div className="body-text" style={{ fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{wish || ' '}</div>
                </div>
                <button type="button" className="btn btn-small pb2" onClick={() => { setEditText(wish); setSheet('edit'); }}>수정</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>성장 단계 {si.lv}/6</span><span style={{ color: 'var(--sub)' }}>{si.nextText}</span></div>
                <Segs fill={si.fill} />
              </div>
              <div style={{ display: 'flex', gap: 14 }}>
                <button type="button" className="btn btn-primary" style={{ flex: 1, height: 54, fontSize: 18 }} onClick={() => { setShareKind(full ? 'thanks' : 'invite'); setSheet('share'); }}>{full ? '고마움 전하기' : '친구에게 공유하기'}</button>
                <button type="button" className="btn btn-secondary" style={{ width: 104, height: 54, fontSize: 15, lineHeight: 1.15, flexDirection: 'column', gap: 0, boxShadow: '5px 0 #3B2C4A,-5px 0 #3B2C4A,0 5px #3B2C4A,0 -5px #3B2C4A,0 9px #C8B9F2' }} onClick={() => setSheet('list')}>응원 내역<span>{count}명</span></button>
              </div>
            </>
          ) : (
            <>
              <div className="panel pb4" style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                <span style={{ marginTop: 2 }}><Lock /></span>
                <p className="body-text" style={{ fontSize: 14, lineHeight: 1.55 }}>{d.nick}님에게 이루고 싶은 소원이 있어요. 어떤 소원인지는 비밀이지만, 따뜻한 응원을 보내주세요!</p>
              </div>
              {myIdx >= 0 ? (
                <>
                  <div style={{ padding: '9px 12px', background: 'var(--mint)', color: 'var(--mint-d)', fontSize: 15, display: 'flex', gap: 10, alignItems: 'center', boxShadow: '3px 0 #2BAE84,-3px 0 #2BAE84,0 3px #2BAE84,0 -3px #2BAE84' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
                    응원 완료! {d.cheers[myIdx] || meName}님의 {th.subj} 공간에 남았어요
                  </div>
                  <button type="button" className="btn btn-primary" onClick={goNewFromFriend}>나도 소원 빌기</button>
                </>
              ) : full ? (
                <>
                  <div style={{ padding: '9px 12px', background: '#FFF4D6', color: '#6B4E12', fontSize: 15, display: 'flex', gap: 10, alignItems: 'center', boxShadow: '3px 0 #E0A91B,-3px 0 #E0A91B,0 3px #E0A91B,0 -3px #E0A91B' }}>
                    <span className="pixel" style={{ fontSize: 11, padding: '2px 5px', background: 'var(--gold)', color: 'var(--ink)' }}>FULL</span>응원이 가득 찼어요! {d.nick}님의 소원 공간이 완성됐어요
                  </div>
                  <button type="button" className="btn btn-primary" onClick={goNewFromFriend}>나도 소원 빌기</button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-primary" style={{ height: 58, fontSize: 21 }} onClick={() => { setName(localStorage.getItem('poko_nick') || ''); setSheet('cheer'); }}><Pix map={HEART} pal={{ x: '#3B2C4A' }} p={3} />응원하기</button>
                  <button type="button" className="btn btn-secondary pb3" onClick={goNewFromFriend}>나도 소원 빌기</button>
                </>
              )}
            </>
          )}
        </div>
      </main>
      <AdPc /><Footer />

      {sheet === 'cheer' && (
        <Dialog label="누가 응원해 주었나요?" onClose={() => setSheet(null)}>
          <h2 style={{ fontSize: 23 }}>누가 응원해 주었나요?</h2>
          <p className="body-text" style={{ fontSize: 14, color: 'var(--sub)', marginTop: -6 }}>친구의 소원 공간에 당신의 이름을 남겨주세요.</p>
          <label htmlFor="cheer" style={{ fontSize: 15 }}>친구 별명 <span style={{ color: '#C2185B' }}>(필수)</span></label>
          <input id="cheer" className="input pb3" maxLength={10} autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 10))} onKeyDown={(e) => e.key === 'Enter' && sendCheer()} placeholder="예) 민지" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: '#F5F1FF' }}>
            <ObjIcon theme={d.theme} name={name || '친구'} index={count} p={4} />
            <span className="body-text" style={{ fontSize: 13, lineHeight: 1.45, color: 'var(--sub)' }}>회원가입 없이 별명만으로 응원해요. {th.obj} 색과 모양은 자동으로 정해져요.</span>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            <button type="button" className="btn btn-secondary pb3" style={{ width: 100, height: 54, fontSize: 17 }} onClick={() => setSheet(null)}>취소</button>
            <button type="button" className="btn btn-primary" style={{ flex: 1, height: 54, fontSize: 19 }} disabled={!name.trim() || busy} onClick={sendCheer}>응원 보내기</button>
          </div>
        </Dialog>
      )}
      {sheet === 'thanks' && (
        <Dialog label="응원해 줘서 고마워!" onClose={() => setSheet(null)}>
          <Confetti />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div className="pb4" style={{ width: 116, height: 116, background: 'var(--lav)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="pk-hop"><ObjIcon theme={d.theme} name={d.cheers[myIdx] || meName} index={Math.max(0, myIdx)} p={7} /></span>
            </div>
            <span className="pb2" style={{ padding: '3px 10px', background: 'var(--gold)', fontSize: 15 }}>{d.cheers[myIdx] || meName}님의 {th.obj}</span>
            <h2 style={{ fontSize: 26 }}>응원해 줘서 고마워!</h2>
            <p className="body-text" style={{ fontSize: 15, lineHeight: 1.6, textAlign: 'center' }}>
              {lastFill ? `당신의 응원으로 ${d.nick}님의 소원 공간이 가득 찼어요! 이제 당신의 소원도 빌어볼까요?` : `당신의 응원으로 ${d.nick}님의 소원에 작은 행운이 더해졌어요. 이제 당신의 소원도 빌어볼까요?`}
            </p>
            <button type="button" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={goNewFromFriend}>나도 소원 빌기</button>
            <button type="button" className="btn-text" onClick={() => setSheet(null)}>닫기</button>
          </div>
        </Dialog>
      )}
      {sheet === 'list' && (
        <Dialog label="응원 내역" onClose={() => setSheet(null)}>
          <h2 style={{ fontSize: 22 }}>응원해 준 친구들 · {count}명</h2>
          <p className="body-text" style={{ fontSize: 13, color: 'var(--sub)', marginTop: -6 }}>이 목록은 소원 주인인 나에게만 보여요.</p>
          <div style={{ maxHeight: 340, overflowY: 'auto' }}>
            {count === 0 && <p className="body-text" style={{ padding: '18px 4px', fontSize: 14, color: 'var(--sub)' }}>아직 응원이 없어요. 링크를 공유해 첫 응원을 받아보세요!</p>}
            {[...d.cheers].map((n, i) => ({ n, i })).reverse().map(({ n, i }) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 4px', borderBottom: '2px solid #F0EBFA' }}>
                <span style={{ width: 14, height: 14, background: OBJC[(hstr(n) + i) % 6][0], boxShadow: '0 0 0 2px #3B2C4A' }} />
                <span style={{ fontSize: 16 }}>{n}</span>
                <span className="body-text" style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--sub)' }}>{VERB[d.theme]}</span>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-secondary pb3" onClick={() => setSheet(null)}>닫기</button>
        </Dialog>
      )}
      {sheet === 'edit' && (
        <Dialog label="소원 수정하기" onClose={() => setSheet(null)}>
          <h2 style={{ fontSize: 22 }}>소원 수정하기</h2>
          <label htmlFor="edit" style={{ fontSize: 15 }}>이루고 싶은 소원 <span className="pixel" style={{ fontSize: 11 }}>{editText.length}/60</span></label>
          <textarea id="edit" className="input pb3" style={{ height: 100 }} maxLength={60} value={editText} onChange={(e) => setEditText(e.target.value.slice(0, 60))} />
          <span className="body-text" style={{ fontSize: 13, color: 'var(--mint-d)' }}>수정해도 친구들에게는 보이지 않아요.</span>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-secondary pb3" style={{ width: 100, height: 52 }} onClick={() => setSheet(null)}>취소</button>
            <button type="button" className="btn btn-primary" style={{ flex: 1, height: 52, fontSize: 18 }} disabled={!editText.trim()} onClick={saveWish}>저장</button>
          </div>
        </Dialog>
      )}
      {sheet === 'share' && <ShareDialog d={d} th={th} url={url} msg={shareKind === 'thanks' ? thanksMsg : inviteMsg} title={shareKind === 'thanks' ? '친구들에게 고마움 전하기' : '친구에게 공유하기'} onClose={() => setSheet(null)} toast={showToast} />}

      {showDone && !sheet && (
        <div className="dim pk-fade" style={{ background: 'rgba(255, 244, 214, .97)', alignItems: 'flex-start', overflowY: 'auto', padding: '20px 16px 110px' }} role="dialog" aria-modal="true" aria-label="소원이 이루어졌어요">
          <Confetti />
          <div style={{ width: '100%', maxWidth: 380, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <span className="pixel" style={{ fontWeight: 700, fontSize: 13, letterSpacing: 2, padding: '4px 10px', background: 'var(--ink)', color: '#FFE066' }}>WISH COMPLETE</span>
            <h1 className="pk-popin" style={{ fontSize: 31 }}>소원이 이루어졌어요!</h1>
            <p className="body-text" style={{ fontSize: 15, lineHeight: 1.5, textAlign: 'center', color: 'var(--sub)', marginTop: -4 }}>친구 {count}명의 응원으로 {d.nick}님의 {josa(th.name, '이', '가')} 가득 찼어요</p>
            <div className="world" style={{ boxShadow: '5px 0 #3B2C4A,-5px 0 #3B2C4A,0 5px #3B2C4A,0 -5px #3B2C4A,0 10px #F2C46D' }}><Space theme={d.theme} names={d.cheers} px={4} nick={d.nick} wish={wish} /></div>
            <div className="panel pb4" style={{ width: '100%', display: 'flex', gap: 10, alignItems: 'center', marginTop: 6 }}><span style={{ flexShrink: 0, fontSize: 12, padding: '2px 7px', background: 'var(--mint)', color: 'var(--mint-d)' }}>나만 보여요</span><span className="body-text" style={{ fontSize: 15, fontWeight: 500 }}>{wish}</span></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
              {d.cheers.slice(0, 10).map((n, i) => <span key={i} className="pb2" style={{ padding: '3px 8px', background: '#fff', fontSize: 13 }}>{n}</span>)}
              {count > 10 && <span style={{ padding: '3px 4px', fontSize: 13 }}>외 {count - 10}명</span>}
            </div>
            <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => { closeDone(); setShareKind('thanks'); setSheet('share'); }}>친구들에게 고마움 전하기</button>
            <button type="button" className="btn btn-secondary pb3" style={{ width: '100%' }} onClick={() => { closeDone(); location.assign('/new'); }}>새 소원 빌기</button>
            <button type="button" className="btn-text" onClick={closeDone}>완성된 공간 둘러보기</button>
          </div>
        </div>
      )}
      <Toast text={toast} />
    </div>
  );
}

function ShareDialog({ d, th, url, msg, title, onClose, toast }) {
  return (
    <Dialog label={title} onClose={onClose}>
      <h2 style={{ fontSize: 22 }}>{title}</h2>
      <div className="body-text pb3" style={{ alignSelf: 'flex-end', maxWidth: 290, padding: '10px 13px', background: '#FFE9F1', fontSize: 14, lineHeight: 1.5 }}>{msg}</div>
      <div className="pb3" style={{ alignSelf: 'flex-end', width: 290, display: 'flex', gap: 10, padding: 8, background: '#fff' }}>
        <div style={{ width: 72, height: 80, flexShrink: 0, overflow: 'hidden' }}><Space theme={d.theme} names={d.cheers} px={1} still time="day" /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
          <span style={{ fontSize: 15, lineHeight: 1.3 }}>{d.nick}님의 {josa(th.name, '을', '를')} 응원해 주세요</span>
          <span className="body-text" style={{ fontSize: 12, color: 'var(--sub)' }}>응원 {d.count}명 · 따뜻한 응원을 보내주세요</span>
          <span className="pixel" style={{ fontSize: 10, color: '#5B4A6B', marginTop: 'auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</span>
        </div>
      </div>
      <span className="body-text" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--mint-d)' }}><Lock p={2} dark />소원 내용은 링크·메시지·미리보기 어디에도 담기지 않아요</span>
      <div style={{ display: 'flex', gap: 12 }}>
        <button type="button" className="btn btn-primary" style={{ flex: 1, height: 54, fontSize: 18 }} onClick={() => { shareOrCopy(url, msg, toast); onClose(); }}>공유하기</button>
        <button type="button" className="btn btn-secondary pb3" style={{ width: 110, height: 54 }} onClick={() => navigator.clipboard?.writeText(url).then(() => { toast('링크를 복사했어요'); onClose(); })}>링크 복사</button>
      </div>
      <button type="button" className="btn-text" style={{ alignSelf: 'center' }} onClick={onClose}>닫기</button>
    </Dialog>
  );
}

export default function App() {
  const r = useRoute();
  const m = r.path.match(/^\/w\/([A-Za-z0-9]+)\/?$/);
  if (m) return <SpacePage key={m[1]} slug={m[1]} q={r.q} nav={r.nav} />;
  if (r.path === '/new') return <NewWish key={r.q.toString()} q={r.q} nav={r.nav} />;
  return <Main nav={r.nav} />;
}
