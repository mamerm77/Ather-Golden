/* Noor — Home screen, 5 structural layouts */
const D = window.NOOR_DATA;

function useCountdown() {
  const [s, setS] = React.useState(1 * 3600 + 12 * 60 + 38);
  React.useEffect(() => { const i = setInterval(() => setS(x => (x > 0 ? x - 1 : 0)), 1000); return () => clearInterval(i); }, []);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return { h, m, sec, str: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`, pct: 1 - s / (3 * 3600) };
}

function Greeting({ center }) {
  const { L, lang, go, t } = useNoor();
  return (
    <div className="hdr z1" style={{ paddingBottom: 6, textAlign: center ? 'center' : 'start' }}>
      <div className="hdr-row" style={center ? { justifyContent: 'center', position: 'relative' } : {}}>
        <div>
          <div className="eyebrow">{D.hijri[lang]} · {D.greg[lang]}</div>
        </div>
        {!center && <div className="row" style={{ gap: 8 }}>
          <button className="icbtn" onClick={() => go('appearance')}><Icon n="palette" s={19} /></button>
          <button className="icbtn"><Icon n="bell" s={19} /></button>
        </div>}
      </div>
      <h1 className="disp" style={{ fontSize: center ? 30 : 32, marginTop: 6 }}>{L.greeting}{lang === 'en' ? ',' : '،'}<br /><span className="acc">{lang === 'en' ? D.user : 'أحمد'}</span></h1>
      {center && <div className="orn" style={{ display: 'flex', justifyContent: 'center', gap: 10, color: t.c.accent2, marginTop: 10, alignItems: 'center' }}><i style={{ height: 1, width: 46, background: 'currentColor', opacity: .6 }} /><b style={{ width: 7, height: 7, transform: 'rotate(45deg)', background: 'currentColor' }} /><i style={{ height: 1, width: 46, background: 'currentColor', opacity: .6 }} /></div>}
    </div>
  );
}

function NextPrayerHero({ big }) {
  const { L, lang, num, t, go } = useNoor();
  const cd = useCountdown();
  const nxt = D.prayers.find(p => p.next);
  return (
    <div className="card hero" onClick={() => go('prayer')} style={{ padding: big ? 24 : 20, cursor: 'pointer' }}>
      <Pattern color={t.c.heroInk} op={0.08} />
      <div className="z1">
        <div className="row between">
          <span className="eyebrow">{L.nextPrayer}</span>
          <span className="row" style={{ gap: 6, fontSize: 12.5, opacity: .75 }}><Icon n="pin" s={14} />{L.city}</span>
        </div>
        <div className="row between" style={{ alignItems: 'flex-end', marginTop: big ? 22 : 14 }}>
          <div>
            <div className="disp" style={{ fontSize: big ? 46 : 36 }}>{L[nxt.id]}</div>
            <div className="ar" style={{ fontSize: 18, opacity: .7, lineHeight: 1.6, textAlign: lang === 'en' ? 'left' : 'right' }}>{lang === 'en' ? D.prayerAr[nxt.id] : ''}</div>
          </div>
          <div style={{ textAlign: 'end' }}>
            <div className="disp num" style={{ fontSize: big ? 30 : 24 }}>{num(nxt.t12)}<small style={{ fontSize: 13, marginInlineStart: 4, opacity: .7 }}>{nxt.ap}</small></div>
            <div className="num" style={{ fontSize: 13, opacity: .75 }}>{L.in} {num(cd.str)}</div>
          </div>
        </div>
        {big && (
          <div className="row between" style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid rgba(127,127,127,.25)' }}>
            {D.prayers.filter(p => !p.minor).map(p => (
              <div key={p.id} style={{ textAlign: 'center', opacity: p.next ? 1 : .6 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>{L[p.id]}</div>
                <div className="num" style={{ fontSize: 13, marginTop: 3 }}>{num(p.time)}</div>
                {p.next && <div style={{ width: 4, height: 4, borderRadius: 2, background: t.c.accent, margin: '5px auto 0' }} />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ContinueCard({ compact }) {
  const { L, lang, num, go, t } = useNoor();
  return (
    <div className="card" onClick={() => go('reader')} style={{ cursor: 'pointer' }}>
      <div className="row between">
        <div>
          <div className="eyebrow">{L.continueReading}</div>
          <div className="disp" style={{ fontSize: 22, marginTop: 6 }}>{lang === 'en' ? 'Al-Kahf' : 'الكهف'}</div>
          <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{lang === 'en' ? 'Verse 46 · Juz 15' : 'الآية ٤٦ · الجزء ١٥'}</div>
        </div>
        {!compact && <div className="ar" style={{ fontSize: 34, color: t.c.accent, lineHeight: 1 }}>الكهف</div>}
      </div>
      <div className="row" style={{ marginTop: 14, gap: 10 }}>
        <div className="progress" style={{ flex: 1 }}><i style={{ width: '42%' }} /></div>
        <span className="num muted" style={{ fontSize: 12 }}>{num('42%')}</span>
      </div>
    </div>
  );
}

function VerseCard({ tone }) {
  const { L, lang, t } = useNoor();
  return (
    <div className={'card ' + (tone || '')} style={{ textAlign: 'center', padding: '22px 20px' }}>
      <div className="eyebrow">{L.dailyVerse}</div>
      <div className="ar" style={{ fontSize: 28, margin: '10px 0 4px', color: tone ? 'inherit' : t.c.quranInk }}>{D.verseOfDay.ar}</div>
      {lang === 'en' && <div style={{ fontSize: 14, lineHeight: 1.5, opacity: .85 }}>{D.verseOfDay.tr}</div>}
      <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>{lang === 'en' ? D.verseOfDay.ref : D.verseOfDay.refAr}</div>
    </div>
  );
}

const TOOLS = [
  { id: 'quran', icon: 'book', k: 'quran' },
  { id: 'qibla', icon: 'compass', k: 'qibla' },
  { id: 'tasbih', icon: 'beads', k: 'tasbih' },
  { id: 'adhkar', icon: 'hands', k: 'adhkar' },
  { id: 'names', icon: 'star', k: 'names' },
  { id: 'calendar', icon: 'calendar', k: 'calendar' },
];

function ToolRow() {
  const { L, go } = useNoor();
  return (
    <div className="row between" style={{ alignItems: 'flex-start' }}>
      {TOOLS.slice(1, 6).map(x => (
        <button key={x.id} onClick={() => go(x.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, width: 64 }}>
          <span className="icbtn" style={{ width: 54, height: 54 }}><Icon n={x.icon} s={23} /></span>
          <span style={{ fontSize: 11.5, fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>{L[x.k]}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Layout 1: HERO / focus ---------- */
function HomeHero() {
  const { t } = useNoor();
  const center = t.dna.header === 'center';
  return (
    <>
      <Greeting center={center} />
      <div className="pad stack z1" style={{ marginTop: 10 }}>
        <NextPrayerHero big />
        <div style={{ margin: '10px 0' }}><ToolRow /></div>
        <ContinueCard />
        <VerseCard />
      </div>
    </>
  );
}

/* ---------- Layout 2: LIST (classic) ---------- */
function HomeList() {
  const { L, num, go, t, lang } = useNoor();
  const center = t.dna.header === 'center';
  return (
    <>
      <Greeting center={center} />
      <div className="pad z1" style={{ marginTop: 10 }}>
        <NextPrayerHero />
        <div className="sec-t"><h3>{L.prayer}</h3><a onClick={() => go('prayer')}>{L.today}</a></div>
        <div className="card" style={{ padding: '4px 18px' }}>
          <div className="list">
            {D.prayers.map(p => (
              <div key={p.id} className="li" style={{ color: p.next ? t.c.accent : 'inherit', opacity: p.minor ? .6 : 1 }}>
                <Icon n={p.id === 'fajr' || p.id === 'isha' || p.id === 'maghrib' ? 'moon' : 'sun'} s={20} />
                <span className="grow"><b>{L[p.id]}</b></span>
                <span className="num" style={{ fontWeight: p.next ? 700 : 500 }}>{num(p.time)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="sec-t"><h3>{L.continueReading}</h3></div>
        <ContinueCard />
        <div className="sec-t"><h3>{L.tools}</h3></div>
        <div className="card" style={{ padding: '4px 18px' }}>
          <div className="list">
            {TOOLS.slice(1).map(x => (
              <button key={x.id} className="li" onClick={() => go(x.id)}>
                <span style={{ color: t.c.accent }}><Icon n={x.icon} s={21} /></span>
                <span className="grow"><b>{L[x.k]}</b></span>
                <span className="muted" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : '' }}><Icon n="chev" s={16} /></span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ height: 16 }} />
        <VerseCard />
      </div>
    </>
  );
}

/* ---------- Layout 3: GRID (tiles) ---------- */
function HomeGrid() {
  const { L, go, t, num } = useNoor();
  const playful = t.dna.playful;
  const tileColors = playful ? ['#FFB547', '#4DB6AC', '#7B6CF6', '#FF7A59', '#5AA9E6', '#F06292'] : null;
  return (
    <>
      <Greeting />
      <div className="pad z1" style={{ marginTop: 10 }}>
        <NextPrayerHero />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
          {TOOLS.map((x, i) => (
            <button key={x.id} className="card" onClick={() => go(x.id)} style={{ textAlign: 'start', height: playful ? 132 : 118, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: playful ? tileColors[i] : undefined, color: playful ? '#fff' : undefined, borderRadius: t.dna.arch ? '70px 70px 0 0' : undefined, paddingTop: t.dna.arch ? 26 : undefined }}>
              {t.dna.arch && <Pattern op={0.1} />}
              <span className="z1" style={{ color: playful ? '#fff' : t.c.accent, animation: playful ? `wob ${2 + i * .3}s ease-in-out infinite` : 'none', alignSelf: t.dna.arch ? 'center' : 'flex-start' }}><Icon n={x.icon} s={playful ? 34 : 26} /></span>
              <span className="z1" style={{ fontWeight: 700, fontSize: playful ? 17 : 15, fontFamily: playful ? 'var(--f-display)' : undefined, alignSelf: t.dna.arch ? 'center' : 'flex-start' }}>{L[x.k]}</span>
            </button>
          ))}
        </div>
        <div style={{ height: 14 }} />
        <ContinueCard compact />
        <div style={{ height: 14 }} />
        <VerseCard />
      </div>
    </>
  );
}

/* ---------- Layout 4: BENTO ---------- */
function HomeBento() {
  const { L, go, t, num, lang } = useNoor();
  const cd = useCountdown();
  const nxt = D.prayers.find(p => p.next);
  const B = { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer', textAlign: 'start' };
  return (
    <>
      <Greeting />
      <div className="pad z1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: 86, gap: 12, marginTop: 12 }}>
        <div className="card hero" onClick={() => go('prayer')} style={{ ...B, gridRow: 'span 3' }}>
          <Pattern color={t.c.heroInk} op={0.08} />
          <span className="eyebrow z1">{L.nextPrayer}</span>
          <div className="z1" style={{ display: 'grid', placeItems: 'center' }}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="6" />
              <circle cx="60" cy="60" r="52" fill="none" stroke={t.c.accent} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 52 * cd.pct} 999`} transform="rotate(-90 60 60)" />
            </svg>
            <div style={{ position: 'absolute', textAlign: 'center' }}>
              <div className="disp" style={{ fontSize: 26 }}>{L[nxt.id]}</div>
              <div className="num" style={{ fontSize: 12, opacity: .75 }}>{num(cd.str)}</div>
            </div>
          </div>
          <div className="z1 num disp" style={{ fontSize: 22 }}>{num(nxt.t12)} <small style={{ fontSize: 12, opacity: .7 }}>{nxt.ap}</small></div>
        </div>
        <button className="card accent" onClick={() => go('qibla')} style={{ ...B, gridRow: 'span 2' }}>
          <Icon n="compass" s={30} />
          <div><div style={{ fontWeight: 700, fontSize: 16 }}>{L.qibla}</div><div className="muted num" style={{ fontSize: 12.5 }}>{num('258°')} · {L.city.split(',')[0]}</div></div>
        </button>
        <button className="card" onClick={() => go('tasbih')} style={{ ...B, flexDirection: 'row', alignItems: 'center' }}>
          <span style={{ fontWeight: 700 }}>{L.tasbih}</span><span className="disp num acc" style={{ fontSize: 24 }}>{num(33)}</span>
        </button>
        <button className="card" onClick={() => go('reader')} style={{ ...B, gridColumn: 'span 2', gridRow: 'span 2' }}>
          <div className="row between"><span className="eyebrow">{L.continueReading}</span><span className="chip on"><Icon n="play" s={12} fill />{L.listen}</span></div>
          <div className="row between" style={{ alignItems: 'flex-end' }}>
            <div><div className="disp" style={{ fontSize: 26 }}>{lang === 'en' ? 'Al-Kahf' : 'الكهف'}</div><div className="muted" style={{ fontSize: 13 }}>{lang === 'en' ? 'Verse 46 of 110' : 'الآية ٤٦ من ١١٠'}</div></div>
            <div className="ar" style={{ fontSize: 40, color: t.c.accent, lineHeight: 1 }}>الكهف</div>
          </div>
          <div className="progress"><i style={{ width: '42%' }} /></div>
        </button>
        <button className="card" onClick={() => go('adhkar')} style={B}><Icon n="moon" s={22} /><span style={{ fontWeight: 700, fontSize: 14 }}>{L.adhkarFor}</span></button>
        <button className="card" onClick={() => go('names')} style={B}><span className="ar" style={{ fontSize: 24, lineHeight: 1, color: t.c.accent, textAlign: 'start' }}>الرَّحْمَٰن</span><span style={{ fontWeight: 700, fontSize: 14 }}>{L.names}</span></button>
        <div style={{ gridColumn: 'span 2', gridRow: 'span 2' }}><VerseCard /></div>
      </div>
    </>
  );
}

/* ---------- Layout 5: TIMELINE (day journey) ---------- */
function HomeTimeline() {
  const { L, go, t, num, lang } = useNoor();
  const cd = useCountdown();
  const items = [
    { k: 'fajr', time: '05:36', done: true, extra: L.morning + ' · ' + L.adhkar },
    { k: 'dhuhr', time: '12:22', done: true, extra: lang === 'en' ? 'Read 4 pages · Al-Kahf' : 'قرأت ٤ صفحات · الكهف' },
    { k: 'asr', time: '15:20', now: true },
    { k: 'maghrib', time: '17:43', extra: L.adhkarFor },
    { k: 'isha', time: '19:03', extra: lang === 'en' ? 'Surah Al-Mulk before sleep' : 'سورة الملك قبل النوم' },
  ];
  return (
    <>
      <Greeting />
      <div className="pad z1" style={{ marginTop: 4 }}>
        <div className="disp num" style={{ fontSize: 64, letterSpacing: '-0.04em', lineHeight: 1, color: t.c.accent2 }}>{num(cd.str)}</div>
        <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>{L.in} → {L.asr} · {L.city}</div>
        <div style={{ position: 'relative', marginTop: 26, paddingInlineStart: 30 }}>
          <div style={{ position: 'absolute', insetInlineStart: 9, top: 6, bottom: 6, width: 2, background: `linear-gradient(${t.c.accent} 45%, ${t.c.line} 45%)` }} />
          {items.map(it => (
            <div key={it.k} style={{ position: 'relative', marginBottom: 14 }}>
              <div style={{ position: 'absolute', insetInlineStart: -30, top: it.now ? 22 : 14, width: 20, height: 20, borderRadius: 10, background: it.done || it.now ? t.c.accent : t.c.bg, border: `2px solid ${it.done || it.now ? t.c.accent : t.c.line}`, display: 'grid', placeItems: 'center', color: t.c.accentInk, boxShadow: it.now ? `0 0 0 6px ${t.c.accent}33` : 'none' }}>{it.done && <Icon n="check" s={11} w={3} />}</div>
              {it.now ? (
                <div className="card hero" onClick={() => go('prayer')} style={{ cursor: 'pointer' }}>
                  <div className="row between"><span className="eyebrow">{L.nextPrayer}</span><span className="num" style={{ fontSize: 13 }}>{num(it.time)}</span></div>
                  <div className="disp" style={{ fontSize: 30, marginTop: 6 }}>{L[it.k]}</div>
                  <div className="row" style={{ gap: 8, marginTop: 14 }}>
                    <button className="btn" style={{ height: 38, fontSize: 13, padding: '0 14px' }}><Icon n="bell" s={15} />{L.notify}</button>
                    <button className="btn sec" style={{ height: 38, fontSize: 13, padding: '0 14px' }} onClick={e => { e.stopPropagation(); go('qibla'); }}><Icon n="compass" s={15} />{L.qibla}</button>
                  </div>
                </div>
              ) : (
                <div className="row between" style={{ padding: '10px 2px', opacity: it.done ? .55 : 1 }}>
                  <div><b style={{ fontWeight: 600, fontSize: 16 }}>{L[it.k]}</b><div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{it.extra}</div></div>
                  <span className="num">{num(it.time)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
        <VerseCard />
      </div>
    </>
  );
}

function HomeScreen() {
  const { homeLayout } = useNoor();
  const M = { hero: HomeHero, list: HomeList, grid: HomeGrid, bento: HomeBento, timeline: HomeTimeline, sky: HomeSky, dial: HomeDial, stories: HomeStories, editorial: HomeEditorial, widgets: HomeWidgets };
  const C = M[homeLayout] || HomeHero;
  return <C />;
}

Object.assign(window, { HomeScreen, useCountdown });
