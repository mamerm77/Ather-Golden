/* Noor v2 — 5 innovative Home layouts: Sky, Dial, Stories, Editorial, Widgets */
const DH = window.NOOR_DATA;
const PR_MIN = { fajr: 336, sunrise: 416, dhuhr: 742, asr: 920, maghrib: 1063, isha: 1143 };
const fmtClock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
function nextPrayerAt(min) {
  const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const k of order) if (PR_MIN[k] > min) return { k, diff: PR_MIN[k] - min };
  return { k: 'fajr', diff: 1440 - min + PR_MIN.fajr };
}
const fmtDiff = (d, lang) => lang === 'ar' ? `${Math.floor(d / 60)} س ${String(Math.round(d % 60)).padStart(2, '0')} د` : `${Math.floor(d / 60)}h ${String(Math.round(d % 60)).padStart(2, '0')}m`;

/* ---------- SKY: the whole screen is the sky at this moment ---------- */
function HomeSky() {
  const { L, lang, num, clock, go, t } = useNoor();
  const sky = window.NOOR_SKY(clock);
  const np = nextPrayerAt(clock);
  // sun position along arc between sunrise (416) and maghrib (1063)
  const dayK = (clock - 416) / (1063 - 416);
  const isDay = dayK >= 0 && dayK <= 1;
  const W = 390, cx = 20 + dayK * (W - 40), cy = 250 - Math.sin(Math.max(0, Math.min(1, dayK)) * Math.PI) * 150;
  return (
    <>
      <div className="hdr z1" style={{ paddingBottom: 0, color: sky.ink }}>
        <div className="hdr-row">
          <span className="eyebrow" style={{ color: sky.ink, opacity: .75 }}>{DH.hijri[lang]}</span>
          <button className="icbtn" style={{ background: 'rgba(255,255,255,.18)', color: sky.ink, border: 0 }} onClick={() => go('appearance')}><Icon n="palette" s={19} /></button>
        </div>
      </div>
      <div className="z1" style={{ height: 290, position: 'relative', color: sky.ink }}>
        <svg width="390" height="290" style={{ position: 'absolute', inset: 0 }}>
          <path d={`M20 250 Q195 -50 370 250`} fill="none" stroke={sky.ink} strokeOpacity=".3" strokeDasharray="2 6" />
          {Object.entries(PR_MIN).map(([k, m]) => { const kk = (m - 416) / (1063 - 416); if (kk < -0.01 || kk > 1.01) return null; const x = 20 + kk * 350, y = 250 - Math.sin(kk * Math.PI) * 150; return <g key={k}><circle cx={x} cy={y} r="3" fill={sky.ink} opacity=".6" /><text x={x} y={y + 20} textAnchor="middle" fontSize="10" fill={sky.ink} opacity=".7" fontFamily="var(--f-ui)">{L[k]}</text></g>; })}
          {isDay ? (
            <g><circle cx={cx} cy={cy} r="38" fill={sky.accent} opacity=".25" /><circle cx={cx} cy={cy} r="20" fill={sky.accent} /></g>
          ) : (
            <g><circle cx="300" cy="70" r="20" fill="#F4F1E6" /><circle cx="309" cy="63" r="18" fill={sky.top} /></g>
          )}
        </svg>
        <div style={{ position: 'absolute', left: 20, bottom: 0 }}>
          <div className="disp num" style={{ fontSize: 88, lineHeight: .9 }}>{num(fmtClock(clock))}</div>
        </div>
      </div>
      <div className="pad z1" style={{ color: sky.ink, marginTop: 14 }}>
        <div style={{ fontSize: 17, opacity: .85 }}>{L[np.k]} {L.in} <b>{num(fmtDiff(np.diff, lang))}</b> · {L.city}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6, marginTop: 22 }}>
          {['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => {
            const on = k === np.k, past = PR_MIN[k] < clock;
            return (
              <div key={k} onClick={() => go('prayer')} style={{ cursor: 'pointer', padding: '12px 4px', textAlign: 'center', borderRadius: 18, background: on ? sky.ink : 'rgba(255,255,255,.14)', color: on ? sky.top : sky.ink, backdropFilter: 'blur(14px)', opacity: past && !on ? .55 : 1 }}>
                <div style={{ fontSize: 11, fontWeight: 600 }}>{L[k]}</div>
                <div className="num" style={{ fontSize: 14, fontWeight: 700, marginTop: 3 }}>{num(fmtClock(PR_MIN[k]))}</div>
              </div>
            );
          })}
        </div>
        <div className="card" onClick={() => go('reader')} style={{ marginTop: 14, cursor: 'pointer', background: 'rgba(255,255,255,.14)', color: sky.ink, border: '1px solid rgba(255,255,255,.2)' }}>
          <div className="ar" style={{ fontSize: 26, textAlign: 'center', lineHeight: 1.8 }}>{DH.verseOfDay.ar}</div>
          {lang === 'en' && <div style={{ textAlign: 'center', fontSize: 13.5, opacity: .8 }}>{DH.verseOfDay.tr}</div>}
        </div>
        <div className="row" style={{ gap: 10, marginTop: 12 }}>
          {[['qibla', 'compass'], ['tasbih', 'beads'], ['journey', 'chart'], ['ask', 'spark']].map(([k, ic]) => (
            <button key={k} onClick={() => go(k)} style={{ flex: 1, height: 64, borderRadius: 20, background: 'rgba(255,255,255,.14)', color: sky.ink, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 11, fontWeight: 600 }}><Icon n={ic} s={20} />{L[k]}</button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- DIAL: 24-hour ring of the day ---------- */
function HomeDial() {
  const { L, lang, num, clock, go, t } = useNoor();
  const np = nextPrayerAt(clock);
  const R = 140, C = 170;
  const ang = m => (m / 1440) * 360 - 90;
  const pt = (m, r) => { const a = ang(m) * Math.PI / 180; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const arc = (m1, m2, r) => { const [x1, y1] = pt(m1, r), [x2, y2] = pt(m2, r); const large = (m2 - m1) > 720 ? 1 : 0; return `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`; };
  const [hx, hy] = pt(clock, R);
  return (
    <>
      <Header eyebrow={DH.hijri[lang]} title={L.greeting} right={<button className="icbtn" onClick={() => go('appearance')}><Icon n="palette" s={19} /></button>} />
      <div className="z1" style={{ display: 'grid', placeItems: 'center', marginTop: -6 }}>
        <svg width={C * 2} height={C * 2}>
          <circle cx={C} cy={C} r={R} fill="none" stroke={t.c.surface2} strokeWidth="22" />
          <path d={arc(416, 1063, R)} fill="none" stroke={t.c.accent} strokeOpacity=".25" strokeWidth="22" />
          <path d={arc(0, clock, R)} fill="none" stroke={t.c.accent} strokeWidth="4" strokeLinecap="round" transform="" />
          {t.dna.pattern !== 'none' && <g fill="none" stroke={t.c.accent2} strokeOpacity=".3"><rect x={C - 70} y={C - 70} width="140" height="140" /><rect x={C - 70} y={C - 70} width="140" height="140" transform={`rotate(45 ${C} ${C})`} /></g>}
          {Object.entries(PR_MIN).map(([k, m]) => {
            const [x, y] = pt(m, R), [lx, ly] = pt(m, R - 38), on = k === np.k;
            return <g key={k}><circle cx={x} cy={y} r={on ? 9 : 5} fill={on ? t.c.accent : t.c.ink} stroke={t.c.bg} strokeWidth="2" /><text x={lx} y={ly + 4} textAnchor="middle" fontSize="10.5" fontWeight={on ? 700 : 500} fill={on ? t.c.accent : t.c.ink2} fontFamily="var(--f-ui)">{L[k]}</text></g>;
          })}
          {[0, 6, 12, 18].map(h => { const [x, y] = pt(h * 60, R + 24); return <text key={h} x={x} y={y + 4} textAnchor="middle" fontSize="10" fill={t.c.ink2} fontFamily="var(--f-ui)">{num(String(h).padStart(2, '0'))}</text>; })}
          <circle cx={hx} cy={hy} r="13" fill={t.c.accent2} opacity=".3" /><circle cx={hx} cy={hy} r="6" fill={t.c.accent2} />
        </svg>
        <div style={{ position: 'absolute', textAlign: 'center', marginTop: -4 }}>
          <div className="eyebrow">{L.nextPrayer}</div>
          <div className="disp" style={{ fontSize: 34, marginTop: 4 }}>{L[np.k]}</div>
          <div className="num acc" style={{ fontSize: 15, fontWeight: 600 }}>{num(fmtDiff(np.diff, lang))}</div>
        </div>
      </div>
      <div className="pad z1 stack" style={{ marginTop: 6 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button className="card" onClick={() => go('reader')} style={{ textAlign: 'start' }}><div className="eyebrow">{L.continueReading}</div><div className="disp" style={{ fontSize: 20, marginTop: 6 }}>{lang === 'en' ? 'Al-Kahf' : 'الكهف'}</div><div className="progress" style={{ marginTop: 12 }}><i style={{ width: '42%' }} /></div></button>
          <button className="card" onClick={() => go('qibla')} style={{ textAlign: 'start' }}><div className="eyebrow">{L.qibla}</div><div className="disp num" style={{ fontSize: 26, marginTop: 6 }}>{num('258°')}</div><div className="muted" style={{ fontSize: 12 }}>{L.toMakkah}</div></button>
        </div>
      </div>
    </>
  );
}

/* ---------- STORIES: daily content as tappable full-bleed stories ---------- */
function HomeStories() {
  const { L, lang, num, go, t, clock } = useNoor();
  const [i, setI] = React.useState(0);
  React.useEffect(() => { const id = setTimeout(() => setI(x => (x + 1) % DH.stories.length), 6000); return () => clearTimeout(id); }, [i]);
  const s = DH.stories[i];
  const np = nextPrayerAt(clock);
  return (
    <>
      <div className="hdr z1" style={{ paddingBottom: 8 }}>
        <div className="hdr-row">
          <div><div className="eyebrow">{DH.greg[lang]}</div><div className="disp" style={{ fontSize: 26, marginTop: 4 }}>{L.greeting}</div></div>
          <button className="icbtn" onClick={() => go('appearance')}><Icon n="palette" s={19} /></button>
        </div>
      </div>
      <div className="pad z1" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 6 }}>
        {DH.stories.map((x, j) => (
          <button key={j} onClick={() => setI(j)} style={{ flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 58, height: 58, borderRadius: 29, padding: 2.5, background: j === i ? `conic-gradient(${t.c.accent}, ${t.c.accent2}, ${t.c.accent})` : t.c.line }}>
              <span style={{ width: '100%', height: '100%', borderRadius: '50%', background: t.c.surface, border: `2px solid ${t.c.bg}`, display: 'grid', placeItems: 'center' }}><span className="ar" style={{ fontSize: 15, lineHeight: 1, color: t.c.accent }}>{x.ar}</span></span>
            </span>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{lang === 'en' ? x.en : x.ar}</span>
          </button>
        ))}
      </div>
      <div className="pad z1" style={{ marginTop: 8 }}>
        <div className="card hero" style={{ height: 380, padding: 0, display: 'flex', flexDirection: 'column' }} onClick={() => setI((i + 1) % DH.stories.length)}>
          <Pattern color={t.c.heroInk} op={0.08} />
          {t.dna.ramadan && <Lanterns />}
          <div className="z1 row" style={{ gap: 4, padding: '14px 14px 0' }}>
            {DH.stories.map((_, j) => <div key={j} className="story-bar"><i style={{ width: j < i ? '100%' : j === i ? undefined : 0, animation: j === i ? 'storyfill 6s linear forwards' : 'none' }} key={i + '-' + j} /></div>)}
          </div>
          <div className="z1" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }} key={i}>
            <div className="fade-in">
              <div className="eyebrow">{lang === 'en' ? s.en : s.ar}</div>
              <div className="ar" style={{ fontSize: s.body.length > 30 ? 28 : 40, margin: '14px 0', lineHeight: 1.9 }}>{s.body}</div>
              {lang === 'en' && <div style={{ fontSize: 15.5, lineHeight: 1.5, opacity: .9 }}>{s.tr}</div>}
              <div style={{ fontSize: 12, opacity: .6, marginTop: 12 }}>{s.ref}</div>
            </div>
          </div>
          <div className="z1 row between" style={{ padding: '0 18px 16px', fontSize: 13, opacity: .85 }}>
            <span className="row" style={{ gap: 6 }}><Icon n="heart" s={18} /><Icon n="share" s={18} /></span>
            <span>{i + 1} / {DH.stories.length}</span>
          </div>
        </div>
        <button className="card" onClick={() => go('prayer')} style={{ width: '100%', marginTop: 12, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'start' }}>
          <Icon n="clock" s={24} />
          <span style={{ flex: 1 }}><b style={{ display: 'block' }}>{L[np.k]} · {num(fmtClock(PR_MIN[np.k]))}</b><small className="muted">{L.in} {num(fmtDiff(np.diff, lang))}</small></span>
          <span className="chip on">{L.notify}</span>
        </button>
      </div>
    </>
  );
}

function Lanterns() {
  const { t } = useNoor();
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 120, pointerEvents: 'none', zIndex: 0 }}>
      {[[40, 60, 0], [300, 90, .6], [200, 40, 1.2]].map(([x, h, d], k) => (
        <div key={k} style={{ position: 'absolute', left: x, top: 0, transformOrigin: 'top center', animation: `lantern ${3 + k}s ease-in-out ${d}s infinite` }}>
          <div style={{ width: 1, height: h, background: t.c.accent, opacity: .5, margin: '0 auto' }} />
          <div style={{ width: 18, height: 26, borderRadius: '8px 8px 4px 4px', background: t.c.accent, boxShadow: `0 0 24px ${t.c.accent}`, animation: 'glow 2.4s ease-in-out infinite', opacity: .8 }} />
        </div>
      ))}
    </div>
  );
}

/* ---------- EDITORIAL: magazine front page ---------- */
function HomeEditorial() {
  const { L, lang, num, go, t, clock } = useNoor();
  const np = nextPrayerAt(clock);
  return (
    <>
      <div className="z1" style={{ padding: '8px 20px 0' }}>
        <div className="row between" style={{ fontSize: 10.5, letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 600, borderBottom: `1px solid ${t.c.ink}`, paddingBottom: 8 }}>
          <span>{DH.greg[lang]}</span><button onClick={() => go('appearance')} style={{ textTransform: 'inherit', letterSpacing: 'inherit', fontWeight: 'inherit', fontSize: 'inherit' }}>{L.appearance} ↗</button>
        </div>
        <div className="disp" style={{ fontSize: 92, fontStyle: lang === 'en' ? 'italic' : 'normal', lineHeight: .85, margin: '12px 0 4px', letterSpacing: '-0.04em' }}>{lang === 'en' ? 'Noor' : 'نور'}</div>
        <div className="row between" style={{ fontSize: 10.5, letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 600, borderTop: `2px solid ${t.c.ink}`, borderBottom: `1px solid ${t.c.ink}`, padding: '7px 0' }}>
          <span>{DH.hijri[lang]}</span><span>{L.city}</span>
        </div>
      </div>
      <div className="pad z1" style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 0, marginTop: 16 }}>
        <div onClick={() => go('prayer')} style={{ paddingInlineEnd: 14, borderInlineEnd: `1px solid ${t.c.ink}`, cursor: 'pointer' }}>
          <div className="eyebrow" style={{ color: t.c.accent }}>{L.nextPrayer}</div>
          <div className="disp" style={{ fontSize: 50, lineHeight: .95, marginTop: 6 }}>{L[np.k]}</div>
          <div className="disp num" style={{ fontSize: 30, fontStyle: 'italic', marginTop: 4 }}>{num(fmtClock(PR_MIN[np.k]))}</div>
          <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 10, color: t.c.ink2 }}>{lang === 'en' ? `In ${fmtDiff(np.diff, lang)}. The congregation at the nearest masjid begins ten minutes after the call.` : `بعد ${toAr(fmtDiff(np.diff, lang))}. تقام الجماعة في أقرب مسجد بعد الأذان بعشر دقائق.`}</p>
        </div>
        <div style={{ paddingInlineStart: 14 }}>
          {['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => (
            <div key={k} className="row between" style={{ padding: '7px 0', borderBottom: `1px solid ${t.c.line}`, fontSize: 13, fontWeight: k === np.k ? 700 : 400, color: k === np.k ? t.c.accent : 'inherit' }}>
              <span>{L[k]}</span><span className="num">{num(fmtClock(PR_MIN[k]))}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="pad z1" style={{ marginTop: 22 }}>
        <div style={{ borderTop: `2px solid ${t.c.ink}`, paddingTop: 14, textAlign: 'center' }}>
          <div className="eyebrow">{L.dailyVerse} — {DH.verseOfDay.ref}</div>
          <div className="ar" style={{ fontSize: 40, lineHeight: 1.7, margin: '6px 0' }}>{DH.verseOfDay.ar}</div>
          {lang === 'en' && <div className="disp" style={{ fontSize: 24, fontStyle: 'italic', lineHeight: 1.15 }}>“{DH.verseOfDay.tr}”</div>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 22, borderTop: `1px solid ${t.c.ink}` }}>
          {[['reader', 'I', L.continueReading], ['adhkar', 'II', L.adhkarFor], ['journey', 'III', L.journey]].map(([k, n, lab], j) => (
            <button key={k} onClick={() => go(k)} style={{ textAlign: 'start', padding: '12px 10px 0', borderInlineStart: j ? `1px solid ${t.c.line}` : 'none' }}>
              <div className="disp" style={{ fontSize: 28, fontStyle: 'italic', color: t.c.accent }}>{n}</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.3, marginTop: 4 }}>{lab}</div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- WIDGETS: configurable widget board ---------- */
function HomeWidgets() {
  const { L, lang, num, go, t, clock } = useNoor();
  const np = nextPrayerAt(clock);
  const [done, setDone] = React.useState({ fajr: true, dhuhr: true });
  const W = ({ span = 1, rows = 1, children, onClick, tone, style }) => (
    <div className={'card ' + (tone || '')} onClick={onClick} style={{ gridColumn: `span ${span}`, gridRow: `span ${rows}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: onClick ? 'pointer' : 'default', padding: 16, ...style }}>{children}</div>
  );
  return (
    <>
      <div className="hdr z1" style={{ paddingBottom: 10 }}>
        <div className="hdr-row">
          <div><div className="eyebrow">{DH.hijri[lang]}</div><div className="disp" style={{ fontSize: 28, marginTop: 4 }}>{L.today}</div></div>
          <div className="row" style={{ gap: 8 }}><button className="icbtn" onClick={() => go('ask')}><Icon n="spark" s={19} /></button><button className="icbtn" onClick={() => go('appearance')}><Icon n="palette" s={19} /></button></div>
        </div>
      </div>
      <div className="pad z1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gridAutoRows: 78, gap: 12 }}>
        <W span={4} rows={2} tone="hero" onClick={() => go('prayer')}>
          <div className="row between"><span className="eyebrow">{L.nextPrayer}</span><span className="num" style={{ fontSize: 13, opacity: .8 }}>{L.in} {num(fmtDiff(np.diff, lang))}</span></div>
          <div className="row between" style={{ alignItems: 'flex-end' }}>
            <div className="disp" style={{ fontSize: 44 }}>{L[np.k]}</div>
            <div className="disp num" style={{ fontSize: 30 }}>{num(fmtClock(PR_MIN[np.k]))}</div>
          </div>
          <div className="row" style={{ gap: 4 }}>{['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => <div key={k} style={{ flex: 1, height: 5, background: PR_MIN[k] < clock ? t.c.accent : 'rgba(127,127,127,.3)' }} />)}</div>
        </W>
        <W span={2} rows={2} onClick={() => go('journey')}>
          <div className="row between"><span className="eyebrow">{L.journey}</span><Icon n="flame" s={18} /></div>
          <div><div className="disp num" style={{ fontSize: 44, color: t.c.accent }}>{num(23)}</div><div className="muted" style={{ fontSize: 12 }}>{L.streak}</div></div>
          <div className="row" style={{ gap: 3 }}>{[1, 1, 1, 1, 1, 0, 0].map((x, j) => <div key={j} style={{ flex: 1, height: 18, background: x ? t.c.accent : t.c.surface2, opacity: x ? .4 + j * .12 : 1 }} />)}</div>
        </W>
        <W span={2} onClick={() => go('qibla')} tone="accent" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon n="compass" s={26} /><div style={{ textAlign: 'end' }}><div className="num" style={{ fontWeight: 700, fontSize: 18 }}>{num('258°')}</div><div style={{ fontSize: 11, opacity: .8 }}>{L.qibla}</div></div>
        </W>
        <W span={2} onClick={() => go('tasbih')} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon n="beads" s={24} /><div style={{ textAlign: 'end' }}><div className="num" style={{ fontWeight: 700, fontSize: 18 }}>{num(213)}</div><div className="muted" style={{ fontSize: 11 }}>{L.tasbih}</div></div>
        </W>
        <W span={4} rows={2} onClick={() => go('hifz')}>
          <div className="row between"><span className="eyebrow">{L.hifz} · {lang === 'en' ? 'Al-Ikhlas' : 'الإخلاص'}</span><span className="chip on">{num('3/4')}</span></div>
          <div className="ar" style={{ fontSize: 24, textAlign: 'center', lineHeight: 1.6 }}>{DH.ikhlas[0]} <span style={{ filter: 'blur(6px)' }}>{DH.ikhlas[1]}</span></div>
          <div className="progress"><i style={{ width: '75%' }} /></div>
        </W>
        <W span={4} rows={1} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => (
            <button key={k} onClick={() => setDone({ ...done, [k]: !done[k] })} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 600 }}>
              <span style={{ width: 30, height: 30, borderRadius: Math.min(t.dna.radius, 15), border: `2px solid ${done[k] ? t.c.accent : t.c.ink2}`, background: done[k] ? t.c.accent : 'transparent', color: t.c.accentInk, display: 'grid', placeItems: 'center' }}>{done[k] && <Icon n="check" s={14} w={3} />}</span>{L[k]}
            </button>
          ))}
        </W>
      </div>
    </>
  );
}

Object.assign(window, { HomeSky, HomeDial, HomeStories, HomeEditorial, HomeWidgets, Lanterns, PR_MIN, nextPrayerAt, fmtClock, fmtDiff });
