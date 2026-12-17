// Shared visual primitives: skyline, stars, geometric pattern, ornaments, cards, tab bars.
const T = () => React.useContext(window.ThemeCtx);

// 8-point star tile pattern (Islamic geometric) as data-URI background
function patternURI(color, opacity = 0.12, kind = 'star8') {
  const c = encodeURIComponent(color);
  if (kind === 'hex') return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'><g fill='none' stroke='${c}' stroke-opacity='${opacity}'><path d='M30 2l13 7.5v15L30 32l-13-7.5v-15zM30 32v20M17 24.5L0 34M43 24.5L60 34M30 2V0M17 9.5L0 0M43 9.5L60 0'/><path d='M30 10l6 3.5v7L30 24l-6-3.5v-7z'/></g></svg>`}")`;
  if (kind === 'arabesque') return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><g fill='none' stroke='${c}' stroke-opacity='${opacity}'><circle cx='0' cy='0' r='24'/><circle cx='48' cy='0' r='24'/><circle cx='0' cy='48' r='24'/><circle cx='48' cy='48' r='24'/><circle cx='24' cy='24' r='24'/><circle cx='24' cy='24' r='6'/></g></svg>`}")`;
  if (kind === 'zellige') return `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><g fill='${c}' fill-opacity='${opacity}'><path d='M20 4l4 8 8 4-8 4-4 8-4-8-8-4 8-4z'/><path d='M0 0h6v6H0zM34 0h6v6h-6zM0 34h6v6H0zM34 34h6v6h-6z'/></g></svg>`}")`;
  if (kind === 'none') return 'none';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${c}' stroke-opacity='${opacity}' stroke-width='1'><path d='M28 6l6.4 15.6L50 28l-15.6 6.4L28 50l-6.4-15.6L6 28l15.6-6.4z'/><rect x='17' y='17' width='22' height='22' transform='rotate(45 28 28)'/><rect x='17' y='17' width='22' height='22'/></g></svg>`;
  return `url("data:image/svg+xml,${svg}")`;
}

function Stars({ count = 46, seed = 7, height = 260 }) {
  const stars = React.useMemo(() => {
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: count }, () => ({ x: r() * 100, y: r() * height, size: r() * 1.6 + 0.6, d: r() * 4 }));
  }, [count, seed, height]);
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {stars.map((st, i) => (
        <span key={i} className="twinkle" style={{ position: 'absolute', left: st.x + '%', top: st.y, width: st.size, height: st.size,
          borderRadius: 9, background: '#fff', animationDelay: st.d + 's', opacity: .8 }} />
      ))}
    </div>
  );
}

// Flat mosque skyline (domes, minarets) — geometric, used as hero illustration.
function Skyline({ height = 150, color, glow, windows = true }) {
  const t = T();
  const c = color || t.silhouette, g = glow || t.glow;
  return (
    <svg viewBox="0 0 390 150" width="100%" height={height} preserveAspectRatio="xMidYMax slice" style={{ display: 'block' }}>
      <g fill={c}>
        {/* far minarets */}
        <rect x="58" y="34" width="9" height="116" /><path d="M56 34h13l-6.5-16z" /><rect x="55" y="58" width="15" height="4" />
        <rect x="323" y="34" width="9" height="116" /><path d="M321 34h13l-6.5-16z" /><rect x="320" y="58" width="15" height="4" />
        <rect x="104" y="58" width="7" height="92" /><path d="M102 58h11l-5.5-13z" />
        <rect x="279" y="58" width="7" height="92" /><path d="M277 58h11l-5.5-13z" />
        {/* side domes */}
        <path d="M118 150V104h40v46z" /><path d="M118 104a20 20 0 0 1 40 0z" />
        <path d="M232 150V104h40v46z" /><path d="M232 104a20 20 0 0 1 40 0z" />
        {/* central */}
        <rect x="150" y="96" width="90" height="54" />
        <path d="M156 96c0-26 18-40 39-46 21 6 39 20 39 46z" />
        <rect x="193.5" y="34" width="3" height="16" />
        <path d="M195 26a5 5 0 1 0 4 8 4 4 0 1 1-4-8z" />
        {/* ground */}
        <rect x="0" y="138" width="390" height="12" />
        <path d="M0 150v-20c30-6 50-6 70 0v20zM320 150v-20c30-6 50-6 70 0v20z" />
      </g>
      {windows && (
        <g fill={g}>
          {[166, 182, 198, 214].map((x) => <path key={x} d={`M${x} 136v-14a5 5 0 0 1 10 0v14z`} opacity=".9" />)}
          {[126, 142, 240, 256].map((x) => <path key={x} d={`M${x} 136v-10a4 4 0 0 1 8 0v10z`} opacity=".75" />)}
          <rect x="60" y="70" width="5" height="9" rx="2.5" opacity=".7" /><rect x="325" y="70" width="5" height="9" rx="2.5" opacity=".7" />
        </g>
      )}
    </svg>
  );
}

// Rosette ayah-end marker with Arabic-Indic numeral
function AyahMarker({ n, color, size = 26 }) {
  return (
    <span style={{ display: 'inline-flex', position: 'relative', width: size, height: size, verticalAlign: 'middle', margin: '0 3px' }}>
      <svg viewBox="0 0 32 32" width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        <g fill="none" stroke={color} strokeWidth="1.3">
          <path d="M16 2l3.3 5 5.6-1.9-.9 5.9 5 3-5 3 .9 5.9-5.6-1.9L16 30l-3.3-5-5.6 1.9.9-5.9-5-3 5-3-.9-5.9 5.6 1.9z" />
          <circle cx="16" cy="16" r="8.2" />
        </g>
      </svg>
      <span style={{ position: 'relative', margin: 'auto', fontFamily: "'Amiri', serif", fontSize: size * 0.42, lineHeight: 1, color, fontWeight: 700 }}>{arNum(n)}</span>
    </span>
  );
}

// Ornamental surah header cartouche
function Cartouche({ text, color, ink, fill, height = 46 }) {
  return (
    <div style={{ position: 'relative', height, margin: '4px 0 6px' }}>
      <svg viewBox="0 0 320 46" width="100%" height={height} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
        <g stroke={color} fill="none" strokeWidth="1.2">
          <path d="M28 4h264l12 19-12 19H28L16 23z" fill={fill} />
          <path d="M33 8h254l9.5 15-9.5 15H33l-9.5-15z" />
          <path d="M2 23h12M306 23h12" />
          <circle cx="8" cy="23" r="3" fill={color} /><circle cx="312" cy="23" r="3" fill={color} />
        </g>
        <g fill={color}>
          <path d="M60 23l6-6 6 6-6 6z" opacity=".8" /><path d="M248 23l6-6 6 6-6 6z" opacity=".8" />
        </g>
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: "'Amiri', serif", fontWeight: 700, fontSize: height * 0.42, color: ink, direction: 'rtl' }}>{text}</div>
    </div>
  );
}

// Corner ornament for mushaf frame
function Corner({ color, rot = 0, size = 30 }) {
  return (
    <svg viewBox="0 0 30 30" width={size} height={size} style={{ transform: `rotate(${rot}deg)`, display: 'block' }}>
      <g fill="none" stroke={color} strokeWidth="1.2">
        <path d="M2 28V2h26" /><path d="M6 28V6h22" />
        <path d="M6 6l8 8M14 6a8 8 0 0 1-8 8" />
      </g>
      <circle cx="14" cy="14" r="2.2" fill={color} />
    </svg>
  );
}

function Card({ children, style, onClick, pad = 16 }) {
  const t = T();
  return (
    <div onClick={onClick} className={onClick ? 'press' : ''} style={{
      background: t.glass ? `linear-gradient(145deg, ${t.dark ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.72)'}, ${t.card})` : t.card,
      border: `1px solid ${t.line}`, borderRadius: t.radius, padding: pad,
      backdropFilter: (t.dark || t.glass) ? `blur(${t.glass ? 22 : 14}px) saturate(${t.glass ? 1.6 : 1})` : undefined,
      WebkitBackdropFilter: (t.dark || t.glass) ? `blur(${t.glass ? 22 : 14}px) saturate(${t.glass ? 1.6 : 1})` : undefined,
      boxShadow: t.glass ? `inset 0 1px 0 ${t.dark ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.9)'}, 0 12px 32px -18px ${t.dark ? 'rgba(0,0,0,.6)' : 'rgba(80,40,90,.28)'}` : t.dark ? 'none' : '0 1px 2px rgba(60,40,0,.04), 0 8px 24px -14px rgba(60,40,0,.18)',
      cursor: onClick ? 'pointer' : undefined, ...style,
    }}>{children}</div>
  );
}

function Btn({ children, kind = 'primary', onClick, style, icon }) {
  const t = T();
  const p = kind === 'primary';
  return (
    <button onClick={onClick} className="press" style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, padding: '0 20px',
      borderRadius: 999, border: p ? 'none' : `1px solid ${t.line}`, background: p ? t.cta : t.cta2, color: p ? t.ctaInk : t.cta2Ink,
      backdropFilter: !p && t.glass ? 'blur(16px)' : undefined, boxShadow: p && t.glass ? '0 10px 24px -12px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.35)' : undefined,
      font: `600 15px ${t.body}`, cursor: 'pointer', ...style,
    }}>{icon && <Icon name={icon} size={18} />}{children}</button>
  );
}

function IconBtn({ name, onClick, style, size = 40, active }) {
  const t = T();
  return (
    <button onClick={onClick} className="press" style={{
      width: size, height: size, borderRadius: 999, display: 'grid', placeItems: 'center', cursor: 'pointer',
      background: active ? t.accent : t.card, color: active ? t.accentInk : t.ink, border: `1px solid ${t.line}`,
      backdropFilter: 'blur(10px)', flex: 'none', ...style,
    }}><Icon name={name} size={size * 0.48} /></button>
  );
}

function Eyebrow({ children, style }) {
  const t = T();
  return <div style={{ font: `600 11px ${t.body}`, letterSpacing: '.12em', textTransform: 'uppercase', color: t.ink2, ...style }}>{children}</div>;
}

function ScreenTitle({ children, sub, right, onBack }) {
  const t = T();
  return (
    <div style={{ padding: '6px 20px 14px' }}>
      {(onBack || right) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          {onBack ? <IconBtn name="back" onClick={onBack} /> : <span />}
          {right}
        </div>
      )}
      <h1 style={{ margin: 0, font: `${t.displayWeight} 32px/1.1 ${t.display}`, color: t.title, letterSpacing: '-.01em' }}>{children}</h1>
      {sub && <div style={{ marginTop: 6, font: `400 14px ${t.body}`, color: t.ink2 }}>{sub}</div>}
    </div>
  );
}

// ───────────── Navigation chrome ─────────────
const TABS = [
  { id: 'home', label: 'Today', icon: 'home' },
  { id: 'quran', label: 'Quran', icon: 'book' },
  { id: 'athar', label: 'Athar', icon: 'drop' },
  { id: 'adhkar', label: 'Adhkar', icon: 'grid' },
  { id: 'more', label: 'More', icon: 'menu' },
];

function TabBar({ style: variant, tab, go }) {
  const t = T();
  if (variant === 'drawer') return null;
  if (variant === 'classic') {
    return (
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: 22, paddingTop: 8, background: t.tabBg,
        borderTop: `1px solid ${t.line}`, backdropFilter: 'blur(18px)', display: 'flex', zIndex: 20 }}>
        {TABS.map((x) => {
          const on = tab === x.id;
          return (
            <button key={x.id} onClick={() => go(x.id)} style={{ flex: 1, background: 'none', border: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 3, color: on ? t.accent : t.ink2, font: `600 10.5px ${t.body}`, minHeight: 44 }}>
              <Icon name={x.icon} size={23} stroke={on ? 2 : 1.6} />{x.label}
            </button>
          );
        })}
      </div>
    );
  }
  // floating pill
  return (
    <div style={{ position: 'absolute', left: 14, right: 14, bottom: 24, height: 64, borderRadius: 999, background: t.tabBg,
      border: `1px solid ${t.line}`, backdropFilter: 'blur(18px)', display: 'flex', alignItems: 'center', padding: '0 6px', zIndex: 20,
      boxShadow: '0 14px 30px -12px rgba(0,0,0,.35)' }}>
      {TABS.map((x) => {
        const on = tab === x.id;
        return (
          <button key={x.id} onClick={() => go(x.id)} style={{ flex: on ? 1.5 : 1, height: 52, borderRadius: 999, border: 0, cursor: 'pointer',
            background: on ? t.soft : 'transparent', color: on ? t.accent : t.ink2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            font: `700 12.5px ${t.body}`, transition: 'flex .3s, background .3s' }}>
            <Icon name={x.icon} size={21} stroke={on ? 2 : 1.6} />{on && x.label}
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, { T, patternURI, Stars, Skyline, AyahMarker, Cartouche, Corner, Card, Btn, IconBtn, Eyebrow, ScreenTitle, TabBar, TABS });
