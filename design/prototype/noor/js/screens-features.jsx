/* Noor v2 — new feature screens */
const DF = window.NOOR_DATA;

/* Word-by-word study with tajweed colouring (used inside Reader) */
function StudyView({ size }) {
  const { t, lang } = useNoor();
  const [sel, setSel] = React.useState([1, 3]);
  const [tj, setTj] = React.useState(true);
  const rules = [['tafkhim', 'Tafkhim', 'تفخيم'], ['shamsi', 'Lam Shamsi', 'لام شمسية'], ['madd', 'Madd', 'مد'], ['izhar', 'Izhar', 'إظهار']];
  const w = DF.wbw[sel[0]][sel[1]];
  return (
    <div className="pad">
      <div className="row between" style={{ marginBottom: 10 }}>
        <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
          {rules.map(([k, en, ar]) => <span key={k} className="row" style={{ gap: 5, fontSize: 11.5, fontWeight: 600 }}><i style={{ width: 8, height: 8, borderRadius: 4, display: 'block' }} className={'tj-' + k + 'bg'} /><span className={'tj-' + k}>●</span>{lang === 'en' ? en : ar}</span>)}
        </div>
        <button className={'tog ' + (tj ? 'on' : '')} onClick={() => setTj(!tj)}><i /></button>
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row between">
          <div className={'ar ' + (tj && w[2] ? 'tj-' + w[2] : '')} style={{ fontSize: 40, lineHeight: 1.4 }}>{w[0]}</div>
          <div style={{ textAlign: 'end' }}>
            <div style={{ fontWeight: 700, fontSize: 17 }}>{w[1]}</div>
            <div className="muted" style={{ fontSize: 12 }}>{lang === 'en' ? 'Verse' : 'الآية'} {sel[0] + 1} · {lang === 'en' ? 'word' : 'كلمة'} {sel[1] + 1}</div>
            {w[2] && <span className="chip" style={{ marginTop: 6 }}>{rules.find(r => r[0] === w[2])[lang === 'en' ? 1 : 2]}</span>}
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn" style={{ height: 36, fontSize: 13, padding: '0 14px' }}><Icon n="play" s={13} fill />{lang === 'en' ? 'Hear word' : 'استمع'}</button>
          <button className="btn sec" style={{ height: 36, fontSize: 13, padding: '0 14px' }}><Icon n="mic" s={14} />{lang === 'en' ? 'Practice' : 'تدرّب'}</button>
        </div>
      </div>
      <div style={{ direction: 'rtl', textAlign: 'center' }}>
        {DF.wbw.map((verse, vi) => (
          <React.Fragment key={vi}>
            {verse.map((wd, wi) => (
              <span key={wi} className={'word ' + (sel[0] === vi && sel[1] === wi ? 'on' : '')} onClick={() => setSel([vi, wi])}>
                <span className={'ar ' + (tj && wd[2] ? 'tj-' + wd[2] : '')} style={{ fontSize: size * .9, lineHeight: 1.5, color: tj && wd[2] ? undefined : t.c.quranInk }}>{wd[0]}</span>
                {lang === 'en' && <span style={{ fontSize: 10, color: t.c.ink2, direction: 'ltr', maxWidth: 80, lineHeight: 1.2 }}>{wd[1]}</span>}
              </span>
            ))}
            <span className="ayah-n" style={{ fontSize: size * .7, margin: '0 4px' }}>﴿{toAr(vi + 1)}﴾</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* Hifz — memorisation with progressive hiding + self-rating */
function HifzScreen() {
  const { L, lang, num, t } = useNoor();
  const [level, setLevel] = React.useState(1); // 0 show, 1 hide last words, 2 first letters, 3 hide all
  const [shown, setShown] = React.useState({});
  const [rated, setRated] = React.useState(null);
  const mask = (line, li) => {
    const words = line.split(' ');
    return words.map((wd, wi) => {
      const key = li + '-' + wi;
      let hidden = level === 3 || (level === 1 && wi >= Math.ceil(words.length / 2)) ;
      if (level === 2) return <span key={wi} className="ar" style={{ margin: '0 4px', cursor: 'pointer' }} onClick={() => setShown({ ...shown, [key]: 1 })}>{shown[key] ? wd : wd.slice(0, 2) + '…'}</span>;
      return <span key={wi} className={'ar ' + (hidden ? 'blur-word' : '') + (shown[key] ? ' show' : '')} style={{ margin: '0 4px' }} onClick={() => setShown({ ...shown, [key]: 1 })}>{wd}</span>;
    });
  };
  const levels = lang === 'en' ? ['Read', 'Half', 'Hints', 'Recall'] : ['قراءة', 'نصف', 'تلميح', 'استظهار'];
  return (
    <>
      <Header back="quran" eyebrow={lang === 'en' ? 'Al-Ikhlas · 112' : 'الإخلاص · ١١٢'} title={L.hifz} />
      <div className="pad z1">
        <div className="row" style={{ gap: 6 }}>{levels.map((x, i) => <button key={i} className={'chip ' + (level === i ? 'on' : '')} onClick={() => { setLevel(i); setShown({}); }}>{num(i + 1)} · {x}</button>)}</div>
        <div className="card" style={{ marginTop: 14, padding: '22px 18px', textAlign: 'center' }}>
          <Pattern op={0.06} />
          <div className="z1" style={{ fontSize: 30, lineHeight: 2.3, color: t.c.quranInk, direction: 'rtl' }}>
            {DF.ikhlas.map((l, li) => <div key={li}>{mask(l, li)} <span className="ayah-n">﴿{toAr(li + 1)}﴾</span></div>)}
          </div>
          <div className="muted z1" style={{ fontSize: 12, marginTop: 8 }}>{lang === 'en' ? 'Tap a hidden word to reveal it' : 'اضغط على الكلمة المخفية لإظهارها'}</div>
        </div>
        <div className="sec-t"><h3>{lang === 'en' ? 'How did it go?' : 'كيف كان حفظك؟'}</h3></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
          {(lang === 'en' ? [['Again', '1m'], ['Hard', '10m'], ['Good', '1d'], ['Easy', '4d']] : [['مجددًا', '١د'], ['صعب', '١٠د'], ['جيد', '١ي'], ['سهل', '٤ي']]).map(([a, b], i) => (
            <button key={i} className={'card ' + (rated === i ? 'accent' : '')} onClick={() => setRated(i)} style={{ padding: '12px 4px', textAlign: 'center' }}>
              <b style={{ display: 'block', fontSize: 14 }}>{a}</b><small className="muted">{b}</small>
            </button>
          ))}
        </div>
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row between"><b>{lang === 'en' ? 'Juz Amma progress' : 'تقدّم جزء عمّ'}</b><span className="num acc" style={{ fontWeight: 700 }}>{num('14/37')}</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13,1fr)', gap: 4, marginTop: 12 }}>
            {Array.from({ length: 37 }, (_, i) => <div key={i} style={{ aspectRatio: '1', borderRadius: Math.min(t.dna.radius, 4), background: i < 14 ? t.c.accent : i < 18 ? t.c.accent2 : t.c.surface2, opacity: i < 14 ? 1 : i < 18 ? .5 : 1 }} />)}
          </div>
        </div>
      </div>
    </>
  );
}

/* Journey — prayer tracker, streak, heatmap */
function JourneyScreen() {
  const { L, lang, num, t } = useNoor();
  const weeks = 15;
  const seed = i => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  return (
    <>
      <Header back="home" eyebrow={lang === 'en' ? 'Rajab 1448' : 'رجب ١٤٤٨'} title={L.journey} />
      <div className="pad z1">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {[[23, L.streak, 'flame'], [287, lang === 'en' ? 'pages read' : 'صفحة', 'book'], ['94%', lang === 'en' ? 'on time' : 'في وقتها', 'clock']].map(([v, l, ic], i) => (
            <div key={i} className={'card ' + (i === 0 ? 'hero' : '')} style={{ padding: 14 }}>
              <Icon n={ic} s={20} /><div className="disp num" style={{ fontSize: 28, marginTop: 10 }}>{num(v)}</div><div className="muted" style={{ fontSize: 11 }}>{l}</div>
            </div>
          ))}
        </div>
        <div className="sec-t"><h3>{lang === 'en' ? 'Prayers · last 15 weeks' : 'الصلوات · آخر ١٥ أسبوعًا'}</h3></div>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks},1fr)`, gridAutoFlow: 'column', gridTemplateRows: 'repeat(7,1fr)', gap: 3 }}>
            {Array.from({ length: weeks * 7 }, (_, i) => { const v = Math.abs(seed(i + 3)); const lvl = i > weeks * 7 - 4 ? 0 : v > .8 ? 1 : v > .5 ? .75 : v > .2 ? .5 : .2; return <div key={i} style={{ aspectRatio: '1', borderRadius: Math.min(t.dna.radius, 3), background: lvl ? t.c.accent : t.c.surface2, opacity: lvl ? .25 + lvl * .75 : 1 }} />; })}
          </div>
          <div className="row between muted" style={{ fontSize: 11, marginTop: 10 }}><span>{lang === 'en' ? 'Sep' : 'سبتمبر'}</span><span className="row" style={{ gap: 3 }}>{[.2, .5, .75, 1].map(o => <i key={o} style={{ width: 10, height: 10, background: t.c.accent, opacity: .25 + o * .75, borderRadius: 2 }} />)}</span><span>{lang === 'en' ? 'Dec' : 'ديسمبر'}</span></div>
        </div>
        <div className="sec-t"><h3>{lang === 'en' ? 'This week' : 'هذا الأسبوع'}</h3></div>
        <div className="card" style={{ padding: '14px 16px' }}>
          {['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => (
            <div key={k} className="row" style={{ gap: 8, padding: '6px 0' }}>
              <span style={{ width: 64, fontSize: 13, fontWeight: 600 }}>{L[k]}</span>
              {Array.from({ length: 7 }, (_, d) => { const ok = d < 4 || (d === 4 && k !== 'isha' && k !== 'maghrib' && k !== 'asr'); const late = k === 'fajr' && d === 2; return <span key={d} style={{ flex: 1, height: 22, borderRadius: Math.min(t.dna.radius, 6), background: ok ? (late ? t.c.accent2 : t.c.accent) : t.c.surface2, opacity: ok ? (late ? .7 : 1) : 1 }} />; })}
            </div>
          ))}
          <div className="row between muted" style={{ fontSize: 10.5, marginTop: 6, paddingInlineStart: 72 }}>{(lang === 'en' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']).map((d, i) => <span key={i} style={{ flex: 1, textAlign: 'center' }}>{d}</span>)}</div>
        </div>
      </div>
    </>
  );
}

/* Ask Noor — AI companion (live LLM) */
function AskScreen() {
  const { L, lang, t } = useNoor();
  const [msgs, setMsgs] = React.useState([{ r: 'a', x: lang === 'en' ? 'Assalamu alaikum! Ask me about a verse, a dua for a situation, or how to perform an act of worship. I cite sources and suggest consulting scholars for rulings.' : 'السلام عليكم! اسألني عن آية أو دعاء لموقف ما أو كيفية أداء عبادة. أذكر المصادر وأنصح بمراجعة العلماء في الفتاوى.' }]);
  const [q, setQ] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const ref = React.useRef();
  const sugg = lang === 'en' ? ['Dua before travelling', 'Explain Ayat al-Kursi', 'How to pray Witr?'] : ['دعاء السفر', 'تفسير آية الكرسي', 'كيف أصلي الوتر؟'];
  const send = async text => {
    const v = (text || q).trim(); if (!v || busy) return;
    setQ(''); const next = [...msgs, { r: 'u', x: v }]; setMsgs(next); setBusy(true);
    try {
      const sys = `You are Noor, a gentle Islamic knowledge companion inside a Quran app. Answer briefly (max 90 words) in ${lang === 'en' ? 'English' : 'Arabic'}. Include Arabic text for duas/verses when relevant, and cite source (Quran surah:ayah or hadith collection). For fiqh rulings, advise consulting a qualified scholar.`;
      const out = await window.genspark.complete({ messages: [{ role: 'user', content: sys + '\n\nQuestion: ' + v }] });
      setMsgs(m => [...m, { r: 'a', x: out }]);
    } catch (e) { setMsgs(m => [...m, { r: 'a', x: lang === 'en' ? 'Sorry, I could not answer right now.' : 'عذرًا، تعذّر الرد الآن.' }]); }
    setBusy(false);
  };
  React.useEffect(() => { const s = ref.current && ref.current.closest('.scroll'); if (s) s.scrollTop = s.scrollHeight; }, [msgs, busy]);
  return (
    <>
      <Header back="explore" eyebrow={lang === 'en' ? 'AI companion · beta' : 'رفيق ذكي · تجريبي'} title={L.ask} />
      <div className="pad z1" ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 80 }}>
        {msgs.map((m, i) => (
          <div key={i} className={m.r === 'u' ? '' : 'card'} style={{ alignSelf: m.r === 'u' ? 'flex-end' : 'flex-start', maxWidth: '86%', padding: '12px 14px', borderRadius: 'min(var(--r),20px)', background: m.r === 'u' ? t.c.accent : undefined, color: m.r === 'u' ? t.c.accentInk : undefined, fontSize: 14.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
            {m.r === 'a' && <div className="row acc" style={{ gap: 6, fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}><Icon n="spark" s={14} />Noor</div>}
            {m.x}
          </div>
        ))}
        {busy && <div className="card typing" style={{ alignSelf: 'flex-start', padding: '14px 16px' }}><i /><i /><i /></div>}
        {msgs.length < 2 && <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{sugg.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>}
      </div>
      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 112, zIndex: 31 }}>
        <div className="search" style={{ background: t.c.surface2, paddingInlineEnd: 6 }}>
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={lang === 'en' ? 'Ask anything…' : 'اسأل أي شيء…'} style={{ flex: 1, border: 0, outline: 0, background: 'transparent', color: t.c.ink, fontSize: 14.5 }} />
          <button onClick={() => send()} style={{ width: 38, height: 38, borderRadius: 19, background: t.c.accent, color: t.c.accentInk, display: 'grid', placeItems: 'center' }}><Icon n="send" s={17} /></button>
        </div>
      </div>
    </>
  );
}

/* Ramadan mode */
function RamadanScreen() {
  const { L, lang, num, t } = useNoor();
  const [fast, setFast] = React.useState(Array.from({ length: 30 }, (_, i) => i < 11));
  return (
    <>
      <Header back="explore" eyebrow={lang === 'en' ? 'Ramadan 1448 · Day 12' : 'رمضان ١٤٤٨ · اليوم ١٢'} title={L.ramadan} />
      <div className="pad z1">
        <div className="card hero" style={{ textAlign: 'center', padding: '26px 18px 20px', minHeight: 230 }}>
          <Lanterns />
          <div className="z1" style={{ marginTop: 40 }}>
            <div className="eyebrow">{L.iftarIn}</div>
            <div className="disp num" style={{ fontSize: 58, lineHeight: 1.05 }}>{num('02:18:44')}</div>
            <div className="row" style={{ justifyContent: 'center', gap: 26, marginTop: 14 }}>
              <div><div style={{ fontSize: 12, opacity: .7 }}>{L.suhoor}</div><div className="num" style={{ fontWeight: 700, fontSize: 17 }}>{num('05:22')}</div></div>
              <div style={{ width: 1, background: 'currentColor', opacity: .25 }} />
              <div><div style={{ fontSize: 12, opacity: .7 }}>{L.iftar}</div><div className="num" style={{ fontWeight: 700, fontSize: 17 }}>{num('18:21')}</div></div>
            </div>
          </div>
        </div>
        <div className="sec-t"><h3>{lang === 'en' ? 'Fasting tracker' : 'متابعة الصيام'}</h3><span className="num acc" style={{ fontWeight: 700, fontSize: 14 }}>{num(fast.filter(Boolean).length)}/{num(30)}</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 8 }}>
          {fast.map((f, i) => (
            <button key={i} onClick={() => setFast(fast.map((x, j) => j === i ? !x : x))} style={{ aspectRatio: '1', borderRadius: Math.min(t.dna.radius, 14), background: f ? t.c.accent : t.c.surface, color: f ? t.c.accentInk : t.c.ink2, border: i === 11 ? `2px solid ${t.c.accent}` : `1px solid ${t.c.line}`, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14 }} className="num">
              {f ? <Icon n="moon" s={16} /> : num(i + 1)}
            </button>
          ))}
        </div>
        <div className="card" style={{ marginTop: 14 }}>
          <div className="eyebrow">{lang === 'en' ? 'Dua for breaking fast' : 'دعاء الإفطار'}</div>
          <div className="ar" style={{ fontSize: 22, textAlign: 'right', marginTop: 6 }}>ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ</div>
          {lang === 'en' && <div className="muted" style={{ fontSize: 13.5 }}>The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills. — Abu Dawud</div>}
        </div>
      </div>
    </>
  );
}

/* Zakat calculator */
function ZakatScreen() {
  const { L, lang, num, t } = useNoor();
  const [v, setV] = React.useState({ cash: 48000, gold: 12000, invest: 30000, debts: 8000 });
  const nisab = 22850;
  const net = v.cash + v.gold + v.invest - v.debts;
  const due = net >= nisab ? net * 0.025 : 0;
  const fields = lang === 'en' ? [['cash', 'Cash & bank'], ['gold', 'Gold & silver'], ['invest', 'Investments'], ['debts', 'Debts owed']] : [['cash', 'النقد والبنوك'], ['gold', 'الذهب والفضة'], ['invest', 'الاستثمارات'], ['debts', 'الديون']];
  const fmt = n => num(Math.round(n).toLocaleString('en-US'));
  return (
    <>
      <Header back="explore" eyebrow={lang === 'en' ? 'AED · Nisab by gold' : 'درهم · نصاب الذهب'} title={L.zakat} />
      <div className="pad z1">
        <div className="card hero">
          <div className="eyebrow">{lang === 'en' ? 'Zakat due' : 'الزكاة المستحقة'}</div>
          <div className="disp num" style={{ fontSize: 46, marginTop: 6 }}>{fmt(due)} <small style={{ fontSize: 16, opacity: .7 }}>AED</small></div>
          <div style={{ fontSize: 13, opacity: .75 }}>{lang === 'en' ? 'Net wealth' : 'صافي الثروة'} {fmt(net)} · {lang === 'en' ? 'Nisab' : 'النصاب'} {fmt(nisab)}</div>
          <div className="progress" style={{ marginTop: 14 }}><i style={{ width: Math.min(100, net / nisab / 4 * 100) + '%' }} /></div>
        </div>
        <div className="stack" style={{ marginTop: 14 }}>
          {fields.map(([k, l]) => (
            <div key={k} className="card" style={{ padding: '14px 16px' }}>
              <div className="row between"><b style={{ fontSize: 14.5 }}>{l}</b><span className="num" style={{ fontWeight: 700, color: k === 'debts' ? t.c.accent2 : t.c.accent }}>{k === 'debts' ? '−' : ''}{fmt(v[k])}</span></div>
              <input type="range" min="0" max="100000" step="500" value={v[k]} onChange={e => setV({ ...v, [k]: +e.target.value })} style={{ width: '100%', accentColor: t.c.accent, marginTop: 8, direction: 'ltr' }} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* Onboarding — pick your style as the first experience */
function OnboardingScreen() {
  const { L, lang, t, setThemeId, go } = useNoor();
  const [step, setStep] = React.useState(0);
  const TH = window.NOOR_THEMES;
  return (
    <div style={{ minHeight: 700, display: 'flex', flexDirection: 'column', padding: '10px 20px 0' }}>
      <div className="row" style={{ gap: 6, marginBottom: 20 }}>{[0, 1, 2].map(i => <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? t.c.accent : t.c.line }} />)}</div>
      {step === 0 && (
        <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
          <Rub size={170} color={t.c.accent2} sw={1} style={{ margin: '0 auto' }}><span className="ar" style={{ fontSize: 56, lineHeight: 1, color: t.c.accent }}>نور</span></Rub>
          <div className="disp" style={{ fontSize: 40, marginTop: 24 }}>{lang === 'en' ? 'Light for every moment' : 'نورٌ لكل لحظة'}</div>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.55, marginTop: 12 }}>{lang === 'en' ? 'Quran, prayer, remembrance and reflection — in a space that looks and feels the way you want.' : 'القرآن والصلاة والذكر في مساحة تبدو كما تحب.'}</p>
        </div>
      )}
      {step === 1 && (
        <div className="fade-in" style={{ flex: 1 }}>
          <div className="disp" style={{ fontSize: 32 }}>{L.chooseStyle}</div>
          <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>{L.stylesHint}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 18 }}>
            {TH.map(th => (
              <button key={th.id} onClick={() => setThemeId(th.id, true)} style={{ textAlign: 'start' }}>
                <div style={{ height: 92, borderRadius: Math.min(th.dna.radius, 16), background: th.living ? 'linear-gradient(#3A2D6B,#F2735A)' : th.c.bg, border: th.id === t.id ? `2.5px solid ${t.c.accent}` : `1px solid ${t.c.line}`, position: 'relative', overflow: 'hidden', padding: 7 }}>
                  <div style={{ position: 'absolute', inset: 0, backgroundImage: patternCss(th.dna.pattern, th.c.accent2, .25) }} />
                  <div style={{ position: 'relative', fontFamily: th.f.display, color: th.living ? '#fff' : th.c.ink, fontSize: 15, fontWeight: th.f.displayWeight }}>Aa</div>
                  <div style={{ position: 'absolute', left: 7, right: 7, bottom: 7, height: 20, borderRadius: Math.min(th.dna.radius, 10) / 2, background: th.c.accent }} />
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, marginTop: 5, lineHeight: 1.2 }}>{lang === 'en' ? th.name : th.nameAr}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="fade-in" style={{ flex: 1 }}>
          <div className="disp" style={{ fontSize: 32 }}>{lang === 'en' ? 'Your prayer times' : 'مواقيت صلاتك'}</div>
          <div className="stack" style={{ marginTop: 18 }}>
            {[['pin', L.city, lang === 'en' ? 'Detected automatically' : 'تم التحديد تلقائيًا'], ['clock', L.method, L.methodVal], ['bell', L.notify, lang === 'en' ? 'Adhan · Mishary Alafasy' : 'الأذان · مشاري العفاسي']].map(([ic, a, b], i) => (
              <div key={i} className="card row" style={{ gap: 14 }}><span className="acc"><Icon n={ic} s={22} /></span><span style={{ flex: 1 }}><b style={{ display: 'block' }}>{a}</b><small className="muted">{b}</small></span><Icon n="check" s={18} /></div>
            ))}
          </div>
        </div>
      )}
      <button className="btn" style={{ width: '100%', marginTop: 20, height: 54 }} onClick={() => (step < 2 ? setStep(step + 1) : go('home'))}>{step === 0 ? L.begin : step === 1 ? L.next : L.continue}</button>
    </div>
  );
}

Object.assign(window, { StudyView, HifzScreen, JourneyScreen, AskScreen, RamadanScreen, ZakatScreen, OnboardingScreen });
