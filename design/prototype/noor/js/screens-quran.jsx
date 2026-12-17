/* Noor — Quran index + reader (page & verse modes) + audio */
const DQ = window.NOOR_DATA;

function QuranScreen() {
  const { L, lang, num, go, t } = useNoor();
  const [tab, setTab] = React.useState('surahs');
  return (
    <>
      <Header eyebrow={lang === 'en' ? 'القرآن الكريم' : 'Al-Quran'} title={L.quran} right={<button className="icbtn"><Icon n="bookmark" s={19} /></button>} />
      <div className="pad z1">
        <div className="search"><Icon n="search" s={18} />{L.search}</div>
        <div className="card hero" style={{ marginTop: 14, cursor: 'pointer' }} onClick={() => go('reader')}>
          <Pattern color={t.c.heroInk} op={0.07} />
          <div className="z1 row between">
            <div>
              <div className="eyebrow">{L.khatmah}</div>
              <div className="disp num" style={{ fontSize: 30, marginTop: 6 }}>{num(287)} <small style={{ fontSize: 14, opacity: .7 }}>/ {num(604)}</small></div>
              <div style={{ fontSize: 13, opacity: .75, marginTop: 2 }}>{lang === 'en' ? '6 pages/day to finish by Ramadan' : '٦ صفحات يوميًا للختم قبل رمضان'}</div>
            </div>
            <svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="5" /><circle cx="32" cy="32" r="27" fill="none" stroke={t.c.accent} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 27 * .475} 999`} transform="rotate(-90 32 32)" /></svg>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
          <button className="card row" onClick={() => go('hifz')} style={{ gap: 10, padding: 14 }}><span className="acc"><Icon n="eye" s={22} /></span><b style={{ fontSize: 14 }}>{L.hifz}</b></button>
          <button className="card row" onClick={() => { go('reader'); }} style={{ gap: 10, padding: 14 }}><span className="acc"><Icon n="layers" s={22} /></span><b style={{ fontSize: 14 }}>{L.study}</b></button>
        </div>
        <div className="row" style={{ gap: 8, margin: '18px 0 6px' }}>
          {['surahs', 'juz', 'bookmarks'].map(k => <button key={k} className={'chip ' + (tab === k ? 'on' : '')} onClick={() => setTab(k)}>{L[k]}</button>)}
        </div>
        {tab === 'juz' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 10 }}>
            {Array.from({ length: 30 }, (_, i) => (
              <button key={i} className="card" onClick={() => go('reader')} style={{ padding: 14, textAlign: 'center' }}>
                <div className="disp num" style={{ fontSize: 22 }}>{num(i + 1)}</div>
                <div className="muted" style={{ fontSize: 11 }}>{L.juz}</div>
                {i < 9 && <div className="progress" style={{ marginTop: 8, height: 3 }}><i style={{ width: i < 8 ? '100%' : '55%' }} /></div>}
              </button>
            ))}
          </div>
        ) : (
          <div className="list">
            {(tab === 'bookmarks' ? DQ.surahs.filter(s => [18, 36, 67, 55].includes(s.n)) : DQ.surahs).map(s => (
              <button key={s.n} className="li" onClick={() => go('reader')}>
                <SurahBadge n={s.n} />
                <span className="grow">
                  <b>{lang === 'en' ? s.en : s.ar}</b>
                  <small>{lang === 'en' ? s.mean + ' · ' : ''}{L[s.type]} · {num(s.v)} {L.verses}</small>
                </span>
                {lang === 'en' && <span className="ar" style={{ fontSize: 22, color: t.c.accent, lineHeight: 1 }}>{s.ar}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function SurahFrame({ children }) {
  const { t } = useNoor();
  // Decorated surah title band, style-aware
  if (t.id === 'mushaf') return (
    <div style={{ border: `1.5px solid ${t.c.accent2}`, padding: 3, margin: '0 0 14px' }}>
      <div style={{ border: `1px solid ${t.c.accent2}`, background: t.c.hero, color: t.c.heroInk, height: 52, display: 'grid', placeItems: 'center', position: 'relative', backgroundImage: patternCss('ornament', t.c.accent2, .35) }}>
        <div style={{ background: t.c.hero, padding: '0 18px', borderRadius: 26, border: `1px solid ${t.c.accent2}` }}>{children}</div>
      </div>
    </div>
  );
  return (
    <div style={{ height: 60, display: 'grid', placeItems: 'center', margin: '0 0 14px', borderRadius: t.dna.arch ? '60px 60px 0 0' : 'var(--r)', background: t.c.surface2, position: 'relative', overflow: 'hidden', border: t.dna.card === 'chunky' ? `2px solid ${t.c.ink}` : 'none' }}>
      <Pattern op={0.2} />
      <div className="z1">{children}</div>
    </div>
  );
}

function MushafPage({ size }) {
  const { t, num } = useNoor();
  return (
    <div style={{ background: t.c.page, margin: '0 14px', padding: '18px 18px 14px', borderRadius: t.dna.radius > 10 ? 14 : 2, boxShadow: t.dark ? 'none' : '0 10px 30px -18px rgba(60,40,20,.35)', border: t.id === 'mushaf' ? `1px solid ${t.c.accent2}` : `1px solid ${t.c.line}`, position: 'relative' }}>
      {t.id === 'mushaf' && <div style={{ position: 'absolute', inset: 6, border: `1px solid ${t.c.accent2}55`, pointerEvents: 'none' }} />}
      <SurahFrame><span className="ar" style={{ fontSize: 20, lineHeight: 1.3, whiteSpace: 'nowrap', display: 'block' }}>سُورَةُ الفَاتِحَةِ</span></SurahFrame>
      <div className="ar" style={{ fontSize: size, textAlign: 'justify', textAlignLast: 'center', color: t.c.quranInk, lineHeight: 2.25 }}>
        {DQ.fatiha.map((v, i) => (
          <React.Fragment key={i}>{v.ar} <span className="ayah-n">﴿{toAr(i + 1)}﴾</span> </React.Fragment>
        ))}
      </div>
      <div style={{ textAlign: 'center', fontSize: 12, color: t.c.ink2, marginTop: 10 }} className="num">— {num(1)} —</div>
    </div>
  );
}

function VerseList({ size, showTr }) {
  const { t, lang, num } = useNoor();
  const [active, setActive] = React.useState(1);
  return (
    <div className="pad">
      <SurahFrame><span className="ar" style={{ fontSize: 20, lineHeight: 1.3, whiteSpace: 'nowrap', display: 'block' }}>سُورَةُ الفَاتِحَةِ</span></SurahFrame>
      {DQ.fatiha.map((v, i) => (
        <div key={i} onClick={() => setActive(i)} style={{ padding: '16px 14px', margin: '0 -14px', borderRadius: 'var(--r)', background: active === i ? t.c.surface : 'transparent', borderBottom: active === i ? 'none' : `var(--bw) solid ${t.c.line}`, cursor: 'pointer', transition: 'background .2s', border: active === i && t.dna.card === 'chunky' ? `2px solid ${t.c.ink}` : undefined }}>
          <div className="row between" style={{ marginBottom: 6 }}>
            <Rub size={30} color={t.c.accent2}><span style={{ fontSize: 10.5, fontWeight: 700 }}>{num(i + 1)}</span></Rub>
            <div className="row muted" style={{ gap: 14, opacity: active === i ? 1 : 0, transition: 'opacity .2s' }}><Icon n="play" s={16} /><Icon n="bookmark" s={16} /><Icon n="share" s={16} /></div>
          </div>
          <div className="ar" style={{ fontSize: size, textAlign: 'right', color: active === i ? t.c.accent : t.c.quranInk, lineHeight: 2.1 }}>{v.ar}</div>
          {showTr && lang === 'en' && <div style={{ fontSize: 14.5, lineHeight: 1.55, color: t.c.ink2, marginTop: 4 }}>{v.tr}</div>}
        </div>
      ))}
    </div>
  );
}

function AudioBar() {
  const { t, L, lang } = useNoor();
  const [play, setPlay] = React.useState(false);
  const [p, setP] = React.useState(18);
  React.useEffect(() => { if (!play) return; const i = setInterval(() => setP(x => (x >= 100 ? 0 : x + 0.6)), 100); return () => clearInterval(i); }, [play]);
  return (
    <div className="card" style={{ position: 'absolute', left: 12, right: 12, bottom: 26, zIndex: 35, padding: '12px 14px', background: t.dark ? t.c.surface2 : t.c.surface, boxShadow: '0 18px 40px -16px rgba(0,0,0,.4)', backdropFilter: 'blur(20px)' }}>
      <div className="row" style={{ gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 'calc(var(--r)*.5)', background: t.c.hero, display: 'grid', placeItems: 'center', color: t.c.heroInk, flex: 'none' }}><Icon n="mosque" s={20} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{lang === 'en' ? 'Mishary Alafasy' : 'مشاري العفاسي'}</div>
          <div className="muted" style={{ fontSize: 12 }}>{L.reciter} · {lang === 'en' ? 'Al-Fatihah' : 'الفاتحة'}</div>
        </div>
        <button className="muted" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : '' }}><Icon n="prev" s={18} fill /></button>
        <button onClick={() => setPlay(!play)} style={{ width: 44, height: 44, borderRadius: 22, background: t.c.accent, color: t.c.accentInk, display: 'grid', placeItems: 'center', border: t.dna.card === 'chunky' ? `2px solid ${t.c.ink}` : 'none' }}><Icon n={play ? 'pause' : 'play'} s={18} fill /></button>
        <button className="muted" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : '' }}><Icon n="next" s={18} fill /></button>
      </div>
      <div className="progress" style={{ height: 3, marginTop: 10 }}><i style={{ width: p + '%', transition: 'width .1s linear' }} /></div>
    </div>
  );
}

function ReaderScreen() {
  const { t, L, quranMode, setQuranMode, arSize, setArSize, showTr, go, lang, rtl } = useNoor();
  return (
    <>
      <div className="hdr z1" style={{ paddingBottom: 10 }}>
        <div className="hdr-row">
          <button className="icbtn" onClick={() => go('quran')}><div style={{ transform: rtl ? 'scaleX(-1)' : '' }}><Icon n="back" s={20} /></div></button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{lang === 'en' ? 'Al-Fatihah' : 'الفاتحة'}</div>
            <div className="muted" style={{ fontSize: 11.5 }}>{L.juzProgress}</div>
          </div>
          <button className="icbtn" onClick={() => setArSize(arSize >= 34 ? 22 : arSize + 4)}><Icon n="text" s={19} /></button>
        </div>
        <div className="seg" style={{ marginTop: 14, background: t.c.surface2, borderRadius: 'min(var(--r),12px)' }}>
          {['page', 'verse', 'study'].map(m => (
            <button key={m} onClick={() => setQuranMode(m)} style={{ flex: 1, padding: '8px', borderRadius: 'min(var(--r),10px)', fontSize: 13, fontWeight: 600, background: quranMode === m ? t.c.surface : 'transparent', color: quranMode === m ? t.c.ink : t.c.ink2, boxShadow: quranMode === m ? '0 1px 3px rgba(0,0,0,.12)' : 'none' }}>{L[m]}</button>
          ))}
        </div>
      </div>
      <div className="fade-in" key={quranMode}>
        {quranMode === 'page' ? <MushafPage size={arSize} /> : quranMode === 'study' ? <StudyView size={arSize} /> : <VerseList size={arSize} showTr={showTr} />}
      </div>
    </>
  );
}

Object.assign(window, { QuranScreen, ReaderScreen, AudioBar });
