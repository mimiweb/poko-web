import { useEffect, useRef, useState } from 'react';
import { buildScene, objSprite, stageOf, resolveTime, VERB, hstr } from './engine.js';

const sceneCache = new Map();
const spriteCache = new Map();

function Sprite({ s, extra }) {
  return (
    <div
      className={s.cls || undefined}
      style={{ position: 'absolute', left: s.x, top: s.y, width: s.p, height: s.p, zIndex: s.z, boxShadow: s.sh, animationDuration: s.du + 's', animationDelay: s.dl + 's', ...extra }}
    />
  );
}

function Obj({ o, px, still, onTap }) {
  return (
    <div style={{ position: 'absolute', left: o.rx, top: o.y, width: o.rw, height: o.h, zIndex: o.z, pointerEvents: 'none' }}>
      <div className={o.mv || undefined} style={{ position: 'absolute', left: 0, top: 0, width: o.w, height: o.h, animationDuration: o.du + 's', animationDelay: o.dl + 's' }}>
        <div className={o.fl || undefined} style={{ position: 'absolute', inset: 0, animationDuration: o.du2 + 's', animationDelay: o.dl2 + 's' }}>
          <button type="button" tabIndex={still ? -1 : 0} className={'px-hit ' + (o.cls || '')} aria-label={o.label} onClick={onTap}>
            <span style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: o.sh }} />
          </button>
        </div>
        {o.tag && <span className="pk-tagin px-nametag">{o.name}</span>}
      </div>
    </div>
  );
}

/** 소원 공간. names = 응원한 친구 별명 배열. wish는 소원 주인 화면에서만 넘깁니다. */
export default function Space({ theme = 'tree', names = [], time = 'auto', px = 5, cols = 72, rows = 80, still = false, tagIdx = -1, wish, nick = '친구' }) {
  const count = names.length;
  const t = resolveTime(time);
  const stage = stageOf(count);
  const key = [theme, px, cols, rows, stage, t].join('|');
  let sc = sceneCache.get(key);
  if (!sc) { sc = buildScene(theme, px, cols, rows, stage, t); sceneCache.set(key, sc); }

  const init = useRef({ count, theme });
  if (init.current.theme !== theme) init.current = { count, theme };
  const [bubble, setBubble] = useState(null);
  const [jump, setJump] = useState(false);
  const [burst, setBurst] = useState(false);
  const rootRef = useRef(null);
  const timers = useRef([]);
  const prevStage = useRef(stage);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (stage > prevStage.current && !still) { setBurst(true); later(() => setBurst(false), 1400); }
    prevStage.current = stage;
  }, [stage]);

  const say = (text, x, y) => {
    const bw = Math.min(210, sc.W - 12);
    const bx = Math.round(Math.max(6, Math.min(sc.W - bw - 6, x - bw / 2)));
    const by = Math.round(Math.max(6, y - 48));
    setBubble(null);
    later(() => setBubble({ text, x: bx, y: by, w: bw, k: Date.now() }), 20);
    clearTimeout(timers.current.bubble);
    timers.current.bubble = setTimeout(() => setBubble(null), 2900);
  };

  const n = Math.min(count, sc.slots.length);
  const objs = [], cobjs = [];
  for (let i = 0; i < n; i++) {
    const s = sc.slots[i], nm = names[i] || '친구', ci = (hstr(nm) + i) % 6, sk = key + '|' + i + '|' + ci;
    let sh = spriteCache.get(sk);
    if (!sh) { sh = objSprite(sc, s, ci, px); spriteCache.set(sk, sh); }
    const rx = +(s.x * px).toFixed(2), ry = +(s.y * px).toFixed(2), w = +(s.w * px).toFixed(2), h = +(s.h * px).toFixed(2), rw = s.rw ? +(s.rw * px).toFixed(2) : w;
    const o = { i, rx, y: ry, w, h, rw, z: s.z, sh, mv: s.mv, fl: s.fl, du: s.du || 1, dl: s.dl || 0, du2: s.du2 || 1, dl2: s.dl2 || 0,
      cls: i >= init.current.count && !still ? 'pk-drop' : '', tag: i === tagIdx, name: nm, label: nm + '님이 ' + VERB[theme], layer: s.layer };
    (s.layer === 'c' ? cobjs : objs).push(o);
  }
  const tapObj = (o) => () => {
    const bx = (o.layer === 'c' ? sc.tree.x : 0) + o.rx + o.rw / 2, by = (o.layer === 'c' ? sc.tree.y : 0) + o.y;
    say(o.name + '님이 ' + VERB[theme], bx, by);
  };
  const tapPoko = (e) => {
    setJump(true); later(() => setJump(false), 900);
    let x = sc.W / 2;
    try { const r = e.currentTarget.getBoundingClientRect(), R = rootRef.current.getBoundingClientRect(); x = (r.left - R.left + r.width / 2) * (sc.W / R.width); } catch (err) { /* noop */ }
    const lines = count ? ['응원 ' + count + '개가 모였어!', '친구들 덕분에 쑥쑥 자라!', '오늘도 반짝반짝'] : ['안녕! 나는 포코야', '첫 응원을 기다리는 중!'];
    say('포코 · ' + lines[Math.floor(Math.random() * lines.length)], x, sc.walkT);
  };
  const ti = still ? -1 : 0;

  return (
    <div ref={rootRef} className={still ? 'pk-still' : undefined} aria-hidden={still ? 'true' : undefined}
      style={{ position: 'relative', width: sc.W, height: sc.H, overflow: 'hidden', pointerEvents: still ? 'none' : 'auto', WebkitTapHighlightColor: 'transparent' }}>
      {sc.bands.map((b, i) => <div key={'b' + i} style={{ position: 'absolute', left: 0, width: '100%', top: b.top, height: b.h, background: b.c }} />)}
      {sc.back.map((s, i) => <Sprite key={'k' + i} s={s} />)}
      {sc.clouds.map((s, i) => <Sprite key={'c' + i} s={s} />)}
      {sc.scene.map((s, i) => <Sprite key={'s' + i} s={s} />)}
      <button type="button" tabIndex={ti} className="px-hit" aria-label="소원 팻말" style={{ left: sc.signX, top: sc.signY, width: 9 * px, height: 8 * px, zIndex: 30 }}
        onClick={() => say(wish ? '나의 소원 · ' + wish : nick + '님의 비밀 소원 팻말이에요', sc.signX + 4.5 * px, sc.signY)}>
        <span style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: sc.signSh }} />
      </button>
      {sc.tree && (
        <div className="pk-sway" style={{ position: 'absolute', zIndex: 5, left: sc.tree.x, top: sc.tree.y, width: sc.tree.w, height: sc.tree.h, pointerEvents: 'none' }}>
          {sc.canopy.map((s, i) => <Sprite key={'n' + i} s={s} />)}
          {cobjs.map((o) => <Obj key={'o' + o.i} o={o} px={px} still={still} onTap={tapObj(o)} />)}
        </div>
      )}
      {objs.map((o) => <Obj key={'o' + o.i} o={o} px={px} still={still} onTap={tapObj(o)} />)}
      <div style={{ position: 'absolute', zIndex: 50, left: sc.walkL, top: sc.walkT, width: sc.walkW, height: 11 * px, pointerEvents: 'none' }}>
        <div className="pk-walk" style={{ position: 'absolute', left: 0, top: 0, width: 10 * px, height: 11 * px }}>
          <div className="pk-flip" style={{ position: 'absolute', inset: 0 }}>
            <button type="button" tabIndex={ti} aria-label="마스코트 포코" className={'px-hit ' + (jump ? 'pk-jump' : '')} style={{ inset: 0, width: '100%', height: '100%' }} onClick={tapPoko}>
              <span className="pk-fa" style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: sc.poko1 }} />
              <span className="pk-fb" style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: sc.poko2 }} />
            </button>
          </div>
          {jump && <div className="pk-pop" style={{ position: 'absolute', left: 2 * px, top: -6 * px, width: px, height: px, boxShadow: sc.heart }} />}
        </div>
      </div>
      {sc.fliers.map((f, i) => (
        <div key={'f' + i} className={f.cls} style={{ position: 'absolute', zIndex: 60, left: f.x, top: f.y, width: f.w, height: f.w, pointerEvents: 'none', animationDuration: f.du + 's', animationDelay: f.dl + 's' }}>
          <div className={f.inner || undefined} style={{ position: 'absolute', left: 0, top: 0, width: f.w, height: f.w }}>
            <span style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: f.sh }} />
          </div>
        </div>
      ))}
      {sc.flies.map((g, i) => (
        <div key={'g' + i} className="pk-glow" style={{ position: 'absolute', zIndex: 61, left: g.x, top: g.y, width: g.s, height: g.s, background: g.c, boxShadow: `0 0 ${g.g}px ${g.c}`, pointerEvents: 'none', animationDuration: g.du + 's', animationDelay: g.dl + 's' }} />
      ))}
      {burst && (
        <>
          <div className="pk-flash" style={{ position: 'absolute', zIndex: 80, inset: 0, background: '#fff', opacity: 0, pointerEvents: 'none' }} />
          <div className="pk-burst" style={{ position: 'absolute', zIndex: 81, left: sc.center.x + sc.center.w / 2 - 16.5 * px, top: sc.center.y + sc.center.h / 2 - 16.5 * px, width: 33 * px, height: 33 * px, opacity: 0, pointerEvents: 'none' }}>
            <span style={{ position: 'absolute', left: 0, top: 0, width: px, height: px, boxShadow: sc.ring }} />
          </div>
        </>
      )}
      {bubble && <div key={bubble.k} className="pk-bubble px-bubble" role="status" style={{ left: bubble.x, top: bubble.y, width: bubble.w }}>{bubble.text}</div>}
    </div>
  );
}
