/* Noor — shared primitives */
const NoorCtx = React.createContext(null);
const useNoor = () => React.useContext(NoorCtx);

const ICONS = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z',
  book: 'M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5zM12 6v13.5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  beads: 'M12 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM18 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM5 13a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM19 13a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 17v4',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  mosque: 'M12 3c-1 2-4 3-4 6h8c0-3-3-4-4-6zM5 21V12h14v9M3 21h18M10 21v-4a2 2 0 0 1 4 0v4M5 12V8M19 12V8',
  pin: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  heart: 'M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
  back: 'M15 5l-7 7 7 7',
  chev: 'M9 5l7 7-7 7',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  share: 'M12 3v13M7 8l5-5 5 5M5 14v6h14v-6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5S13.3 15.5 14.5 15.5H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3zM7.5 12.5h.01M9.5 8h.01M14.5 8h.01',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 15H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9.7 4.4V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z',
  reset: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  text: 'M5 6V4h14v2M12 4v16M9 20h6',
  check: 'M5 12l5 5 9-10',
  prev: 'M18 6l-8 6 8 6zM6 6v12',
  next: 'M6 6l8 6-8 6zM18 6v12',
  hands: 'M8 21V12L5 8.5a1.5 1.5 0 0 1 2.3-2L11 10V4.5a1.5 1.5 0 0 1 3 0V10l3.7-3.5a1.5 1.5 0 0 1 2.3 2L17 12v9',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  flame: 'M12 21c4 0 7-2.8 7-6.8 0-3.7-3-6.2-4-9.2-1.5 2-2 3.5-2 5-1.5-1-2.5-3-2.5-5C7 7 5 10.5 5 14.2 5 18.2 8 21 12 21z',
  lantern: 'M9 3h6M12 3v2M8 7h8l1 3v6l-1 3H8l-1-3v-6zM7 10h10M7 16h10M10 21h4',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9.5c0-1.4 1.3-2 3-2s3 .6 3 2-1.3 1.8-3 2.3-3 .9-3 2.3 1.3 2 3 2 3-.6 3-2M12 6v1.5M12 16.5V18',
  send: 'M4 12l16-8-6 16-2-7z',
  mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
};
function Icon({ n, s = 22, w, fill }) {
  const ctx = useNoor();
  const sw = w || (ctx ? ctx.t.dna.icon : 1.6);
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', display: 'block' }}>
      <path d={ICONS[n] || ICONS.star} />
    </svg>
  );
}

/* Geometric background patterns, per style */
function svgUrl(svg) { return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`; }
function patternCss(kind, color, op = 0.12) {
  const c = color;
  if (kind === 'star8') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><g fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1'><rect x='14' y='14' width='28' height='28'/><rect x='14' y='14' width='28' height='28' transform='rotate(45 28 28)'/><circle cx='28' cy='28' r='6'/></g></svg>`);
  if (kind === 'zellige') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><g fill='${c}' fill-opacity='${op}'><path d='M24 4l5 15 15 5-15 5-5 15-5-15-15-5 15-5z'/></g><g fill='none' stroke='${c}' stroke-opacity='${op}'><rect x='0.5' y='0.5' width='47' height='47'/></g></svg>`);
  if (kind === 'dots') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30'><circle cx='6' cy='6' r='2.4' fill='${c}' fill-opacity='${op}'/><circle cx='21' cy='21' r='1.6' fill='${c}' fill-opacity='${op}'/></svg>`);
  if (kind === 'stars') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='${c}'><circle cx='12' cy='20' r='1' opacity='.7'/><circle cx='70' cy='8' r='.7' opacity='.5'/><circle cx='120' cy='40' r='1.2' opacity='.8'/><circle cx='40' cy='70' r='.6' opacity='.4'/><circle cx='95' cy='95' r='.9' opacity='.6'/><circle cx='20' cy='120' r='1.1' opacity='.7'/><circle cx='130' cy='128' r='.6' opacity='.5'/><circle cx='64' cy='110' r='.5' opacity='.4'/></g></svg>`);
  if (kind === 'dunes') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='40'><path d='M0 30 Q30 10 60 30 T120 30' fill='none' stroke='${c}' stroke-opacity='${op}' stroke-width='1'/></svg>`);
  if (kind === 'kufic') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g fill='${c}' fill-opacity='${op}'><rect x='0' y='0' width='8' height='32'/><rect x='0' y='24' width='24' height='8'/><rect x='16' y='8' width='8' height='16'/><rect x='32' y='32' width='8' height='32'/><rect x='32' y='56' width='24' height='8'/><rect x='48' y='40' width='8' height='16'/><rect x='40' y='0' width='24' height='8'/><rect x='8' y='48' width='16' height='8'/></g></svg>`);
  if (kind === 'paper') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 .5 0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.35'/></svg>`);
  if (kind === 'ornament') return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><g fill='none' stroke='${c}' stroke-opacity='${op}'><path d='M20 2l18 18-18 18L2 20z'/><path d='M20 10l10 10-10 10-10-10z'/></g></svg>`);
  return 'none';
}
function Pattern({ kind, color, op, style }) {
  const ctx = useNoor();
  const k = kind || ctx.t.dna.pattern;
  if (k === 'none' || k === 'sky') return null;
  if (k === 'aurora') return (
    <div className="pattern-layer" style={style}>
      <div className="aurora-blob" style={{ width: 300, height: 300, background: '#7C4DFF', top: -80, left: -90 }} />
      <div className="aurora-blob" style={{ width: 260, height: 260, background: '#18C5A6', top: 180, right: -110 }} />
      <div className="aurora-blob" style={{ width: 240, height: 240, background: '#FF5FA2', bottom: 40, left: -60, opacity: .3 }} />
    </div>
  );
  return <div className="pattern-layer" style={{ backgroundImage: patternCss(k, color || ctx.t.c.accent2, op ?? (ctx.t.dark ? 0.18 : 0.14)), ...style }} />;
}

/* 8-point star ornament (two squares) */
function Rub({ size = 40, color, children, fill, sw = 1.5, style }) {
  return (
    <div style={{ width: size, height: size, position: 'relative', display: 'grid', placeItems: 'center', flex: 'none', ...style }}>
      <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', inset: 0 }}>
        <g fill={fill || 'none'} stroke={color || 'currentColor'} strokeWidth={sw}>
          <rect x="8" y="8" width="24" height="24" rx="1.5" />
          <rect x="8" y="8" width="24" height="24" rx="1.5" transform="rotate(45 20 20)" />
        </g>
      </svg>
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="statusbar">
      <span>9:41</span>
      <span className="sb-r">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3C13.3 1.7 10.8.7 8 .7S2.7 1.7.8 3.6L2 4.9C3.6 3.4 5.7 2.5 8 2.5zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3C11.4 5 9.8 4.3 8 4.3S4.6 5 3.4 6.1l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.6l2-2.1C9.5 7 8.8 6.8 8 6.8s-1.5.3-2 .7z"/></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><rect x="24.5" y="4.5" width="1.5" height="4" rx=".7" fill="currentColor" opacity=".5"/></svg>
      </span>
    </div>
  );
}

const NAV_ITEMS = [
  { id: 'home', icon: 'home' },
  { id: 'quran', icon: 'book' },
  { id: 'prayer', icon: 'clock' },
  { id: 'adhkar', icon: 'beads' },
  { id: 'explore', icon: 'grid' },
];
const NAV_ROOT = { hifz: 'quran', journey: 'home', ask: 'explore', ramadan: 'explore', zakat: 'explore', onboarding: 'home',  home: 'home', quran: 'quran', reader: 'quran', prayer: 'prayer', qibla: 'prayer', adhkar: 'adhkar', dhikr: 'adhkar', tasbih: 'adhkar', explore: 'explore', names: 'explore', calendar: 'explore', appearance: 'explore' };

function Nav() {
  const { t, nav, screen, go, L } = useNoor();
  const cur = NAV_ROOT[screen];
  if (nav === 'dock') return (
    <div className="nav-dock">
      {NAV_ITEMS.map(it => (
        <button key={it.id} className={cur === it.id ? 'on' : ''} onClick={() => go(it.id)}>
          <Icon n={it.icon} s={21} />{cur === it.id && <span>{L[it.id]}</span>}
        </button>
      ))}
    </div>
  );
  if (nav === 'pill') return (
    <div className="nav-pill">
      {NAV_ITEMS.map(it => (
        <button key={it.id} className={cur === it.id ? 'on' : ''} onClick={() => go(it.id)} title={L[it.id]}><Icon n={it.icon} s={21} /></button>
      ))}
    </div>
  );
  if (nav === 'top') return (
    <div className="nav-top">
      {NAV_ITEMS.map(it => (
        <button key={it.id} className={cur === it.id ? 'on' : ''} onClick={() => go(it.id)}>{L[it.id]}</button>
      ))}
    </div>
  );
  if (nav === 'fab') return (
    <div className="nav-fab">
      {NAV_ITEMS.map((it, i) => (
        <button key={it.id} className={(cur === it.id ? 'on ' : '') + (i === 2 ? 'fab' : '')} onClick={() => go(it.id)}>
          <Icon n={it.icon} s={i === 2 ? 28 : 24} />{i !== 2 && <span>{L[it.id]}</span>}
        </button>
      ))}
    </div>
  );
  return (
    <div className="nav-tab">
      {NAV_ITEMS.map(it => (
        <button key={it.id} className={cur === it.id ? 'on' : ''} onClick={() => go(it.id)}>
          <Icon n={it.icon} s={24} w={cur === it.id ? t.dna.icon + 0.4 : undefined} />
          <span>{L[it.id]}</span>
        </button>
      ))}
    </div>
  );
}

/* Header: changes per style DNA */
function Header({ title, eyebrow, back, right, sub }) {
  const { t, go, prev, rtl } = useNoor();
  const center = t.dna.header === 'center';
  const backBtn = back ? <button className="icbtn" onClick={() => go(prev || back)}><div style={{ transform: rtl ? 'scaleX(-1)' : '' }}><Icon n="back" s={20} /></div></button> : null;
  if (t.dna.header === 'mast') return (
    <div className="z1" style={{ padding: '10px 20px 0' }}>
      <div className="hdr-row" style={{ minHeight: 36 }}>{backBtn || <span className="eyebrow">{eyebrow}</span>}{right}</div>
      <div className="hdr mast" style={{ margin: '6px 0 14px' }}>
        <h1 className="disp">{title}</h1>
        <div className="row between" style={{ marginTop: 10, fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', fontWeight: 600 }}><span>{back ? eyebrow : 'Noor · Vol. 1448'}</span><span>№ 08</span></div>
      </div>
    </div>
  );
  if (center) return (
    <div className="hdr center z1">
      <div className="hdr-row">{backBtn || <span style={{ width: 40 }} />}<span className="eyebrow">{eyebrow}</span>{right || <span style={{ width: 40 }} />}</div>
      <h1 className="disp">{title}</h1>
      <div className="orn"><i /><b /><i /></div>
      {sub && <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>{sub}</div>}
    </div>
  );
  return (
    <div className="hdr z1">
      <div className="hdr-row">{backBtn ? backBtn : <span className="eyebrow">{eyebrow}</span>}{right}</div>
      {back && eyebrow && <div className="eyebrow" style={{ marginTop: 14 }}>{eyebrow}</div>}
      <h1 className="disp">{title}</h1>
      {sub && <div className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

/* Surah number badge — style-specific */
function SurahBadge({ n }) {
  const { t, num } = useNoor();
  if (t.dna.arch) return <div className="badge-arch">{num(n)}</div>;
  if (['mushaf', 'emerald', 'midnight', 'desert'].includes(t.id)) return <Rub size={42} color={t.c.accent2}><span style={{ fontSize: 12.5, fontWeight: 700 }}>{num(n)}</span></Rub>;
  return <div className="badge-sq">{num(n)}</div>;
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toAr = s => String(s).replace(/\d/g, d => AR_DIGITS[d]);

Object.assign(window, { NoorCtx, useNoor, Icon, Pattern, Rub, StatusBar, Nav, Header, SurahBadge, toAr, patternCss, NAV_ROOT });
