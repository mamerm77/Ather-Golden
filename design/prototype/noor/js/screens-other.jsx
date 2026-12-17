/* Noor — Prayer, Qibla, Adhkar, Dhikr, Tasbih, Explore, Names, Calendar, Appearance */
const DO = window.NOOR_DATA;

function PrayerScreen() {
  const { L, lang, num, t, go } = useNoor();
  const cd = useCountdown();
  const [alerts, setAlerts] = React.useState({ fajr: true, dhuhr: true, asr: true, maghrib: true, isha: false });
  // sun arc position
  const W = 330, H = 120;
  const pts = D.prayers.map((p, i) => { const x = 20 + (i / 5) * (W - 40); const y = H - Math.sin((i / 5) * Math.PI) * (H - 24) - 10; return { ...p, x, y }; });
  return (
    <>
      <Header eyebrow={DO.hijri[lang]} title={L.prayer} right={<button className="icbtn" onClick={() => go('qibla')}><Icon n="compass" s={19} /></button>} />
      <div className="pad z1">
        <div className="card hero" style={{ padding: '20px 16px 14px' }}>
          <Pattern color={t.c.heroInk} op={0.06} />
          <div className="z1" style={{ textAlign: 'center' }}>
            <div className="eyebrow">{L.nextPrayer} · {L.asr}</div>
            <div className="disp num" style={{ fontSize: 48, marginTop: 4 }}>{num(cd.str)}</div>
          </div>
          <svg className="z1" width="100%" viewBox={`0 0 ${W} ${H + 10}`} style={{ marginTop: 6, overflow: 'visible' }}>
            <path d={`M20 ${H - 10} Q${W / 2} ${-H + 40} ${W - 20} ${H - 10}`} fill="none" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 5" />
            <line x1="0" x2={W} y1={H - 10} y2={H - 10} stroke="currentColor" strokeOpacity=".15" />
            {pts.map(p => (
              <g key={p.id}>
                <circle cx={p.x} cy={p.y} r={p.next ? 9 : 4} fill={p.next ? t.c.accent : 'currentColor'} opacity={p.next ? 1 : .5} />
                {p.next && <circle cx={p.x} cy={p.y} r="16" fill={t.c.accent} opacity=".25" />}
              </g>
            ))}
          </svg>
          <div className="row between z1" style={{ fontSize: 11, opacity: .7, padding: '0 6px' }}><span>{L.fajr}</span><span>{L.isha}</span></div>
        </div>
        <div className="row between" style={{ margin: '16px 2px 6px' }}>
          <span className="row muted" style={{ gap: 6, fontSize: 13 }}><Icon n="pin" s={15} />{L.city}</span>
          <span className="muted" style={{ fontSize: 13 }}>{L.methodVal}</span>
        </div>
        <div className="stack" style={{ gap: 8, marginTop: 8 }}>
          {D.prayers.map(p => (
            <div key={p.id} className={'card ' + (p.next ? 'accent' : '')} style={{ padding: '14px 16px', opacity: p.minor ? .7 : 1 }}>
              <div className="row" style={{ gap: 14 }}>
                <Icon n={['fajr', 'maghrib', 'isha'].includes(p.id) ? 'moon' : 'sun'} s={21} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{L[p.id]}</div>
                  {lang === 'en' && <div className="ar muted" style={{ fontSize: 14, lineHeight: 1.4, textAlign: 'left' }}>{DO.prayerAr[p.id]}</div>}
                </div>
                <span className="disp num" style={{ fontSize: 20 }}>{num(p.time)}</span>
                {!p.minor && (
                  <button onClick={() => setAlerts({ ...alerts, [p.id]: !alerts[p.id] })} style={{ opacity: alerts[p.id] ? 1 : .35, marginInlineStart: 6 }}><Icon n="bell" s={19} /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function QiblaScreen() {
  const { L, num, t, rtl } = useNoor();
  const [h, setH] = React.useState(232);
  const target = 258;
  React.useEffect(() => {
    let raf, start = performance.now();
    const tick = now => { const k = Math.min(1, (now - start) / 2600); setH(232 + (target - 232) * (1 - Math.pow(1 - k, 3)) + Math.sin(now / 400) * (1 - k) * 4); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, []);
  const aligned = Math.abs(h - target) < 2;
  const R = 150;
  return (
    <>
      <Header back="prayer" eyebrow={L.toMakkah} title={L.qibla} />
      <div className="pad z1" style={{ textAlign: 'center' }}>
        <div className="disp num" style={{ fontSize: 56 }}>{num(Math.round(h) + '°')}</div>
        <div className="muted" style={{ fontSize: 14 }}>{L.fromNorth} · {num('1,264')} km {L.toMakkah}</div>
        <div style={{ width: R * 2, height: R * 2, margin: '30px auto 0', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, transform: `rotate(${-h}deg)`, transition: 'transform .05s' }}>
            <svg width={R * 2} height={R * 2} viewBox="0 0 300 300">
              <circle cx="150" cy="150" r="146" fill={t.c.surface} stroke={t.c.line} strokeWidth="1.5" />
              {t.dna.pattern !== 'none' && <g fill="none" stroke={t.c.accent2} strokeOpacity=".35"><rect x="60" y="60" width="180" height="180" /><rect x="60" y="60" width="180" height="180" transform="rotate(45 150 150)" /></g>}
              {Array.from({ length: 72 }, (_, i) => <line key={i} x1="150" y1="10" x2="150" y2={i % 18 === 0 ? 26 : i % 2 ? 16 : 20} stroke={t.c.ink2} strokeWidth={i % 18 === 0 ? 2 : 1} transform={`rotate(${i * 5} 150 150)`} />)}
              {['N', 'E', 'S', 'W'].map((d, i) => <text key={d} x="150" y="46" textAnchor="middle" fontSize="15" fontWeight="700" fill={d === 'N' ? t.c.accent : t.c.ink} transform={`rotate(${i * 90} 150 150)`} fontFamily="var(--f-ui)">{d}</text>)}
              <g transform={`rotate(${target} 150 150)`}>
                <line x1="150" y1="150" x2="150" y2="62" stroke={t.c.accent} strokeWidth="3" strokeLinecap="round" />
                <rect x="138" y="40" width="24" height="24" rx="3" fill={t.c.ink} />
                <rect x="138" y="46" width="24" height="3" fill={t.c.accent2} />
              </g>
            </svg>
          </div>
          <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '9px solid transparent', borderRight: '9px solid transparent', borderTop: `14px solid ${aligned ? t.c.accent : t.c.ink}` }} />
          <div style={{ position: 'absolute', inset: '42%', borderRadius: '50%', background: aligned ? t.c.accent : t.c.surface2, transition: 'background .3s', display: 'grid', placeItems: 'center', color: t.c.accentInk }}>{aligned && <Icon n="check" s={22} w={3} />}</div>
        </div>
        <div className="card" style={{ marginTop: 30, background: aligned ? t.c.accent : undefined, color: aligned ? t.c.accentInk : undefined, transition: 'all .3s' }}>
          <b style={{ fontSize: 15 }}>{aligned ? L.aligned : (rtl ? 'أدر هاتفك ببطء' : 'Rotate your phone slowly')}</b>
        </div>
      </div>
    </>
  );
}

function AdhkarScreen() {
  const { L, lang, num, go, t } = useNoor();
  const grid = ['grid', 'bento'].includes(t.dna.home) || t.dna.playful;
  return (
    <>
      <Header eyebrow={L.duas} title={L.adhkar} right={<button className="icbtn" onClick={() => go('tasbih')}><Icon n="beads" s={19} /></button>} />
      <div className="pad z1">
        <div className="card hero" onClick={() => go('dhikr')} style={{ cursor: 'pointer' }}>
          <Pattern color={t.c.heroInk} op={0.07} />
          <div className="z1 row between">
            <div><div className="eyebrow">{L.today}</div><div className="disp" style={{ fontSize: 26, marginTop: 6 }}>{L.adhkarFor}</div><div style={{ fontSize: 13, opacity: .75, marginTop: 4 }}>{num(8)} {L.of} {num(22)} · {num(6)} min {L.minLeft}</div></div>
            <Icon n="moon" s={44} w={1.2} />
          </div>
          <div className="progress z1" style={{ marginTop: 16 }}><i style={{ width: '36%' }} /></div>
        </div>
        <div className="sec-t"><h3>{L.duas}</h3></div>
        {grid ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {DO.adhkarCats.map(c => (
              <button key={c.id} className="card" onClick={() => go('dhikr')} style={{ textAlign: 'start', height: 112, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <span className="acc"><Icon n={c.icon} s={26} /></span>
                <span><b style={{ display: 'block', fontSize: 15 }}>{L[c.id]}</b><small className="muted">{num(c.n)} {L.dhikrs}</small></span>
              </button>
            ))}
          </div>
        ) : (
          <div className="card" style={{ padding: '4px 18px' }}>
            <div className="list">
              {DO.adhkarCats.map(c => (
                <button key={c.id} className="li" onClick={() => go('dhikr')}>
                  <span className="acc"><Icon n={c.icon} s={22} /></span>
                  <span className="grow"><b>{L[c.id]}</b></span>
                  <span className="muted num" style={{ fontSize: 13 }}>{num(c.n)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="sec-t"><h3>{L.hadithOfDay}</h3></div>
        <div className="card">
          <div className="ar" style={{ fontSize: 24, textAlign: 'right', color: t.c.quranInk }}>{DO.hadith.ar}</div>
          {lang === 'en' && <div style={{ fontSize: 14.5, marginTop: 4 }}>{DO.hadith.tr}</div>}
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>{DO.hadith.ref}</div>
        </div>
      </div>
    </>
  );
}

function DhikrScreen() {
  const { L, lang, num, t } = useNoor();
  const [counts, setCounts] = React.useState([1, 3, 0]);
  return (
    <>
      <Header back="adhkar" eyebrow={L.adhkar} title={L.adhkarFor} />
      <div className="pad z1 stack">
        {DO.dhikr.map((d, i) => {
          const done = counts[i] >= d.count;
          return (
            <div key={i} className="card" style={{ opacity: done ? .6 : 1 }}>
              <div className="ar" style={{ fontSize: 23, textAlign: 'right', color: t.c.quranInk }}>{d.ar}</div>
              {lang === 'en' && <div className="muted" style={{ fontSize: 14, lineHeight: 1.5, marginTop: 4 }}>{d.tr}</div>}
              <div className="divider" />
              <div className="row between">
                <span className="muted" style={{ fontSize: 12.5 }}>{d.ref}</span>
                <button onClick={() => setCounts(c => c.map((x, j) => j === i ? Math.min(d.count, x + 1) : x))} className="btn" style={{ height: 40, padding: '0 16px', fontSize: 14, background: done ? t.c.surface2 : t.c.accent, color: done ? t.c.ink : t.c.accentInk }}>
                  {done ? <Icon n="check" s={16} w={2.6} /> : null}<span className="num">{num(counts[i])} / {num(d.count)}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function TasbihScreen() {
  const { L, lang, num, t } = useNoor();
  const [idx, setIdx] = React.useState(0);
  const [n, setN] = React.useState(0);
  const [total, setTotal] = React.useState(213);
  const [bump, setBump] = React.useState(0);
  const target = 33;
  const d = DO.tasbih[idx];
  const tap = () => { setBump(b => b + 1); setTotal(x => x + 1); setN(x => { if (x + 1 >= target) { setTimeout(() => { setIdx(i => (i + 1) % 4); setN(0); }, 350); return target; } return x + 1; }); };
  const R = 128, C = 2 * Math.PI * R;
  return (
    <>
      <Header back="adhkar" eyebrow={`${L.total} · ${num(total)}`} title={L.tasbih} right={<button className="icbtn" onClick={() => setN(0)}><Icon n="reset" s={19} /></button>} />
      <div className="pad z1">
        <div className="row" style={{ gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {DO.tasbih.map((x, i) => <button key={i} className={'chip ' + (i === idx ? 'on' : '')} onClick={() => { setIdx(i); setN(0); }}>{lang === 'en' ? x.en : x.ar}</button>)}
        </div>
        <div onClick={tap} style={{ marginTop: 20, cursor: 'pointer', userSelect: 'none', textAlign: 'center' }}>
          <div style={{ width: R * 2 + 30, height: R * 2 + 30, margin: '0 auto', position: 'relative', display: 'grid', placeItems: 'center' }}>
            <svg width={R * 2 + 30} height={R * 2 + 30} style={{ position: 'absolute', inset: 0 }}>
              <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={t.c.surface2} strokeWidth="10" />
              <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={t.c.accent} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${C * n / target} ${C}`} transform={`rotate(-90 ${R + 15} ${R + 15})`} style={{ transition: 'stroke-dasharray .25s' }} />
              {Array.from({ length: target }, (_, i) => { const a = (i / target) * 2 * Math.PI - Math.PI / 2; return <circle key={i} cx={R + 15 + Math.cos(a) * (R - 24)} cy={R + 15 + Math.sin(a) * (R - 24)} r={i < n ? 4 : 2.5} fill={i < n ? t.c.accent2 : t.c.line} />; })}
            </svg>
            <div key={bump} style={{ animation: bump ? 'pop .25s ease' : 'none' }}>
              <div className="disp num" style={{ fontSize: 76, lineHeight: 1 }}>{num(n)}</div>
              <div className="muted num" style={{ fontSize: 14, marginTop: 4 }}>/ {num(target)}</div>
            </div>
          </div>
          <div className="ar" style={{ fontSize: 36, marginTop: 18, color: t.c.quranInk, textAlign: 'center' }}>{d.ar}</div>
          {lang === 'en' && <div className="muted" style={{ fontSize: 14 }}>{d.en} · {d.mean}</div>}
          <div className="muted" style={{ fontSize: 12, marginTop: 18, letterSpacing: '.04em' }}>{L.tapToCount}</div>
        </div>
      </div>
    </>
  );
}

function ExploreScreen() {
  const { L, go, t, lang } = useNoor();
  const items = [
    { id: 'qibla', icon: 'compass' }, { id: 'tasbih', icon: 'beads' }, { id: 'names', icon: 'star' },
    { id: 'calendar', icon: 'calendar' }, { id: 'adhkar', icon: 'hands' }, { id: 'quran', icon: 'book' },
  ];
  const extra = lang === 'en' ? ['Zakat calculator', 'Ramadan mode', 'Memorize (Hifz)', 'My Journey'] : ['حاسبة الزكاة', 'وضع رمضان', 'الحفظ', 'رحلتي'];
  const extraGo = ['zakat', 'ramadan', 'hifz', 'journey'];
  return (
    <>
      <Header eyebrow="Noor" title={L.explore} />
      <div className="pad z1">
        <button className="card accent" onClick={() => go('appearance')} style={{ width: '100%', textAlign: 'start', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex' }}>
            {window.NOOR_THEMES.slice(0, 4).map((th, i) => <span key={th.id} style={{ width: 26, height: 26, borderRadius: 13, background: th.c.accent, border: `2px solid ${t.c.accent}`, marginInlineStart: i ? -9 : 0, boxShadow: `inset 0 0 0 6px ${th.c.bg}` }} />)}
          </div>
          <div style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 15.5 }}>{L.customize}</b><small style={{ opacity: .8 }}>{L.customizeSub}</small></div>
          <Icon n="palette" s={22} />
        </button>
        <button className="card hero" onClick={() => go('ask')} style={{ width: '100%', textAlign: 'start', display: 'flex', alignItems: 'center', gap: 14, marginTop: 12 }}>
          <span style={{ width: 44, height: 44, borderRadius: 22, background: t.c.accent, color: t.c.accentInk, display: 'grid', placeItems: 'center' }}><Icon n="spark" s={22} /></span>
          <div style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 15.5 }}>{L.ask}</b><small style={{ opacity: .75 }}>{lang === 'en' ? 'Verses, duas & how-tos — with sources' : 'آيات وأدعية وأحكام مع المصادر'}</small></div>
        </button>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 14 }}>
          {items.map(x => (
            <button key={x.id} className="card" onClick={() => go(x.id)} style={{ padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <span className="acc"><Icon n={x.icon} s={26} /></span><span style={{ fontSize: 12.5, fontWeight: 600, textAlign: 'center' }}>{L[x.id]}</span>
            </button>
          ))}
        </div>
        <div className="card" style={{ padding: '4px 18px', marginTop: 14 }}>
          <div className="list">
            {extra.map((x, i) => (
              <div key={i} className="li" onClick={() => go(extraGo[i])} style={{ cursor: 'pointer' }}><span className="acc"><Icon n={['coin', 'lantern', 'eye', 'chart'][i]} s={21} /></span><span className="grow"><b>{x}</b></span><span className="muted" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : '' }}><Icon n="chev" s={16} /></span></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function NamesScreen() {
  const { L, lang, num, t } = useNoor();
  const [sel, setSel] = React.useState(0);
  const s = DO.names[sel];
  return (
    <>
      <Header back="explore" eyebrow={lang === 'en' ? 'Asma ul Husna · 99' : '٩٩ اسمًا'} title={L.names} />
      <div className="pad z1">
        <div className="card hero" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <Pattern color={t.c.heroInk} op={0.08} />
          <div className="z1">
            <Rub size={150} color={t.c.accent2} sw={1} style={{ margin: '0 auto' }}><span className="ar" style={{ fontSize: 34, lineHeight: 1.2 }}>{s.ar}</span></Rub>
            <div className="disp" style={{ fontSize: 24, marginTop: 8 }}>{s.en}</div>
            <div style={{ opacity: .75, fontSize: 14, marginTop: 2 }}>{s.mean}</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 14 }}>
          {DO.names.map((x, i) => (
            <button key={i} className="card" onClick={() => setSel(i)} style={{ padding: '12px 6px', textAlign: 'center', outline: sel === i ? `2px solid ${t.c.accent}` : 'none', outlineOffset: -2 }}>
              <div className="muted num" style={{ fontSize: 10.5 }}>{num(i + 1)}</div>
              <div className="ar" style={{ fontSize: 21, lineHeight: 1.6, color: t.c.accent, textAlign: 'center' }}>{x.ar}</div>
              <div style={{ fontSize: 11, fontWeight: 600 }}>{x.en}</div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function CalendarScreen() {
  const { L, lang, num, t } = useNoor();
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const offset = 3;
  return (
    <>
      <Header back="explore" eyebrow={lang === 'en' ? 'Rajab 1448 · Dec 2026' : 'رجب ١٤٤٨'} title={L.calendar} />
      <div className="pad z1">
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, textAlign: 'center' }}>
            {(lang === 'en' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']).map((d, i) => <div key={i} className="muted" style={{ fontSize: 11.5, fontWeight: 700, paddingBottom: 6 }}>{d}</div>)}
            {Array.from({ length: offset }).map((_, i) => <div key={'e' + i} />)}
            {days.map(d => {
              const today = d === 8, ev = d === 27, white = [13, 14, 15].includes(d);
              return (
                <div key={d} style={{ aspectRatio: '1', borderRadius: t.dna.radius > 4 ? '50%' : 2, display: 'grid', placeItems: 'center', position: 'relative', background: today ? t.c.accent : 'transparent', color: today ? t.c.accentInk : 'inherit', border: ev ? `1.5px solid ${t.c.accent2}` : 'none' }}>
                  <span className="num" style={{ fontSize: 14, fontWeight: today ? 700 : 500 }}>{num(d)}</span>
                  <span className="num" style={{ position: 'absolute', bottom: 1, fontSize: 8, opacity: .5 }}>{(d + 9) > 31 ? d - 22 : d + 9}</span>
                  {white && <span style={{ position: 'absolute', top: 3, width: 4, height: 4, borderRadius: 2, background: t.c.accent2 }} />}
                </div>
              );
            })}
          </div>
        </div>
        <div className="sec-t"><h3>{L.upcoming}</h3></div>
        <div className="stack" style={{ gap: 10 }}>
          {DO.events.map((e, i) => (
            <div key={i} className="card row" style={{ gap: 14, padding: '14px 16px' }}>
              <div style={{ width: 52, textAlign: 'center' }}><div className="disp num acc" style={{ fontSize: 26 }}>{num(e.days)}</div><div className="muted" style={{ fontSize: 10.5 }}>{lang === 'en' ? 'days' : 'يوم'}</div></div>
              <div style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 15 }}>{lang === 'en' ? e.en : e.ar}</b><small className="muted">{e.h} · {e.g}</small></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* In-app Appearance — the heart of the "change your style" feature */
function AppearanceScreen() {
  const { L, lang, t, setThemeId, homeLayout, setHomeLayout, nav, setNav, quranMode, setQuranMode, arSize, setArSize, showTr, setShowTr, setLang, rtl } = useNoor();
  const TH = window.NOOR_THEMES;
  const Seg = ({ opts, val, set }) => (
    <div style={{ display: 'flex', background: t.c.surface2, borderRadius: 'min(var(--r),12px)', padding: 3, gap: 2 }}>
      {opts.map(([k, lab]) => <button key={k} onClick={() => set(k)} style={{ flex: 1, padding: '8px 4px', fontSize: 12, fontWeight: 600, borderRadius: 'min(var(--r),9px)', background: val === k ? t.c.surface : 'transparent', color: val === k ? t.c.ink : t.c.ink2, boxShadow: val === k ? '0 1px 3px rgba(0,0,0,.15)' : 'none', whiteSpace: 'nowrap' }}>{lab}</button>)}
    </div>
  );
  return (
    <>
      <Header back="explore" eyebrow={L.stylesHint} title={L.appearance} />
      <div className="z1">
        <div className="pad sec-t" style={{ marginTop: 4 }}><h3>{L.style}</h3></div>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '2px 20px 8px', scrollbarWidth: 'none' }}>
          {TH.map(th => (
            <button key={th.id} onClick={() => setThemeId(th.id)} style={{ flex: 'none', width: 112, textAlign: 'start' }}>
              <div style={{ height: 150, borderRadius: Math.min(th.dna.radius, 18) + 'px', background: th.living ? 'linear-gradient(#3A2D6B,#F2735A)' : th.c.bg, border: th.id === t.id ? `2.5px solid ${t.c.accent}` : `1px solid ${t.c.line}`, padding: 8, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: th.dna.pattern === 'aurora' ? 'radial-gradient(circle at 20% 10%, #7C4DFF88, transparent 50%), radial-gradient(circle at 90% 70%, #18C5A688, transparent 50%)' : patternCss(th.dna.pattern, th.c.accent2, .2) }} />
                <div style={{ position: 'relative', fontFamily: th.f.display, fontWeight: th.f.displayWeight, color: th.c.ink, fontSize: 13, lineHeight: 1.1 }}>Aa <span style={{ fontFamily: th.f.ar }}>نور</span></div>
                <div style={{ position: 'relative', height: 40, borderRadius: Math.min(th.dna.radius, 14) / 2 + 'px', background: th.c.hero, border: th.dna.card === 'chunky' ? `1.5px solid ${th.c.ink}` : 'none' }} />
                <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                  <div style={{ height: 22, borderRadius: Math.min(th.dna.radius, 14) / 3 + 'px', background: th.c.surface, border: `1px solid ${th.c.line}` }} />
                  <div style={{ height: 22, borderRadius: Math.min(th.dna.radius, 14) / 3 + 'px', background: th.c.accent }} />
                </div>
                <div style={{ position: 'absolute', left: 8, right: 8, bottom: 8, height: 10, borderRadius: th.dna.nav === 'dock' || th.dna.nav === 'fab' ? 5 : 1, background: th.dna.nav === 'dock' ? th.c.hero : th.c.surface, border: `1px solid ${th.c.line}` }} />
                {th.id === t.id && <div style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, background: t.c.accent, color: t.c.accentInk, display: 'grid', placeItems: 'center' }}><Icon n="check" s={12} w={3} /></div>}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 7 }}>{lang === 'en' ? th.name : th.nameAr}</div>
              <div className="muted" style={{ fontSize: 11 }}>{th.tag}</div>
            </button>
          ))}
        </div>
        <div className="pad stack" style={{ marginTop: 10, gap: 18 }}>
          <div><div className="eyebrow" style={{ marginBottom: 8 }}>{L.homeLayout}</div>
            <Seg val={homeLayout} set={setHomeLayout} opts={[['hero', L.layoutHero], ['list', L.layoutList], ['grid', L.layoutGrid], ['bento', L.layoutBento], ['timeline', L.layoutTimeline]]} />
            <div style={{ height: 6 }} />
            <Seg val={homeLayout} set={setHomeLayout} opts={[['sky', L.layoutSky], ['dial', L.layoutDial], ['stories', L.layoutStories], ['editorial', L.layoutEditorial], ['widgets', L.layoutWidgets]]} /></div>
          <div><div className="eyebrow" style={{ marginBottom: 8 }}>{L.navigation}</div>
            <Seg val={nav} set={setNav} opts={[['tab', L.navTab], ['dock', L.navDock], ['top', L.navTop], ['fab', L.navFab], ['pill', L.navPill]]} /></div>
          <div><div className="eyebrow" style={{ marginBottom: 8 }}>{L.quranView}</div>
            <Seg val={quranMode} set={setQuranMode} opts={[['page', L.page], ['verse', L.verse], ['study', L.study]]} /></div>
          <div className="card">
            <div className="row between"><b style={{ fontSize: 14.5 }}>{L.arabicSize}</b><span className="num muted">{arSize}px</span></div>
            <input type="range" min="20" max="38" value={arSize} onChange={e => setArSize(+e.target.value)} style={{ width: '100%', accentColor: t.c.accent, marginTop: 10, direction: 'ltr' }} />
            <div className="ar" style={{ fontSize: arSize, textAlign: 'center', color: t.c.quranInk, lineHeight: 1.8 }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
            <div className="divider" />
            <div className="row between"><b style={{ fontSize: 14.5 }}>{L.translation}</b><button className={'tog ' + (showTr ? 'on' : '')} onClick={() => setShowTr(!showTr)}><i /></button></div>
            <div className="divider" />
            <div className="row between"><b style={{ fontSize: 14.5 }}>{L.language}</b>
              <div style={{ width: 150 }}><Seg val={lang} set={setLang} opts={[['en', 'English'], ['ar', 'العربية']]} /></div></div>
          </div>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { PrayerScreen, QiblaScreen, AdhkarScreen, DhikrScreen, TasbihScreen, ExploreScreen, NamesScreen, CalendarScreen, AppearanceScreen });
