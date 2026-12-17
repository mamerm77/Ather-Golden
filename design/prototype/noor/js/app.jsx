/* Noor v2 — Phone + presenter shell */
const THEMES = window.NOOR_THEMES;
const baseTheme = id => THEMES.find(x => x.id === id) || THEMES[0];
function resolveTheme(id, clock) {
  const t = baseTheme(id);
  if (!t.living) return t;
  const s = window.NOOR_SKY(clock);
  const darkInk = !s.dark;
  return { ...t, sky: s, dark: s.dark, c: { ...t.c, bg: s.top, ink: s.ink, ink2: darkInk ? 'rgba(11,34,64,.65)' : 'rgba(255,255,255,.7)', accent: s.accent, accentInk: darkInk ? '#FFFFFF' : '#1A1530', heroInk: s.ink, quranInk: s.ink,
    surface: darkInk ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.1)', surface2: darkInk ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.16)', hero: darkInk ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.12)', line: darkInk ? 'rgba(11,34,64,.15)' : 'rgba(255,255,255,.18)' } };
}

function themeVars(t) {
  return {
    '--bg': t.c.bg, '--surface': t.c.surface, '--surface2': t.c.surface2, '--ink': t.c.ink, '--ink2': t.c.ink2, '--line': t.c.line,
    '--accent': t.c.accent, '--accent-ink': t.c.accentInk, '--accent2': t.c.accent2, '--hero': t.c.hero, '--hero-ink': t.c.heroInk,
    '--f-ui': t.f.ui, '--f-display': t.f.display, '--f-ar': t.f.ar, '--f-arui': t.f.arUi, '--dw': t.f.displayWeight, '--dt': t.f.displayTrack,
    '--r': t.dna.radius + 'px', '--dens': t.dna.density, '--bw': t.id === 'contrast' ? '1.5px' : '1px',
  };
}

const SCREENS = {
  onboarding: OnboardingScreen, home: HomeScreen, quran: QuranScreen, reader: ReaderScreen, hifz: HifzScreen, prayer: PrayerScreen,
  qibla: QiblaScreen, adhkar: AdhkarScreen, dhikr: DhikrScreen, tasbih: TasbihScreen, journey: JourneyScreen, ask: AskScreen,
  ramadan: RamadanScreen, zakat: ZakatScreen, explore: ExploreScreen, names: NamesScreen, calendar: CalendarScreen, appearance: AppearanceScreen,
};
const PATTERN_TOP = ['mushaf', 'andalus', 'desert', 'emerald', 'bloom', 'kufic', 'mihrab', 'qalam'];

function Phone({ s, set }) {
  const t = resolveTheme(s.themeId, s.clock);
  const L = window.NOOR_I18N[s.lang];
  const rtl = s.lang === 'ar';
  const num = v => (rtl ? toAr(v) : String(v));
  const scrollRef = React.useRef();
  const go = id => { set({ screen: id }); if (scrollRef.current) scrollRef.current.scrollTop = 0; };
  const ctx = {
    t, L, lang: s.lang, rtl, num, go, screen: s.screen, clock: s.clock,
    homeLayout: s.homeLayout, nav: s.nav, quranMode: s.quranMode, arSize: s.arSize, showTr: s.showTr,
    setThemeId: id => set({ themeId: id, ...dnaDefaults(id) }),
    setHomeLayout: v => set({ homeLayout: v }), setNav: v => set({ nav: v }), setQuranMode: v => set({ quranMode: v }),
    setArSize: v => set({ arSize: v }), setShowTr: v => set({ showTr: v }), setLang: v => set({ lang: v }),
  };
  const Scr = SCREENS[s.screen] || HomeScreen;
  const showAudio = s.screen === 'reader';
  const noNav = s.screen === 'onboarding';
  return (
    <NoorCtx.Provider value={ctx}>
      <div className="phone">
        <div className={'screen ' + (t.dna.upper ? 'upper ' : '') + (s.nav === 'top' && !showAudio && !noNav ? 'has-top' : '')} dir={rtl ? 'rtl' : 'ltr'} data-card={t.dna.card} style={themeVars(t)} data-screen-label={s.screen}>
          {t.living && <div className="sky-bg" style={{ background: `linear-gradient(180deg, ${t.sky.top} 0%, ${t.sky.bot} 100%)` }} />}
          {t.living && t.sky.dark && <Pattern kind="stars" op={1} color="#fff" />}
          {t.dna.pattern === 'aurora' && <Pattern />}
          {t.dna.pattern === 'stars' && <Pattern op={1} />}
          {t.dna.pattern === 'paper' && <Pattern op={1} />}
          <div className={'scroll' + (showAudio || noNav ? ' no-nav' : '')} ref={scrollRef} key={s.themeId + s.screen + s.lang}>
            <div className="fade-in" style={{ position: 'relative' }}>
              {PATTERN_TOP.includes(t.id) && (
                <div style={{ position: 'absolute', top: -54, left: 0, right: 0, height: 260, overflow: 'hidden', pointerEvents: 'none', WebkitMaskImage: 'linear-gradient(#000, transparent)', maskImage: 'linear-gradient(#000, transparent)' }}><Pattern /></div>
              )}
              <Scr />
            </div>
          </div>
          <StatusBar />
          <div className="island" />
          {noNav ? null : showAudio ? <AudioBar /> : <Nav />}
          <div className="home-ind" />
        </div>
      </div>
    </NoorCtx.Provider>
  );
}

function dnaDefaults(id) { const t = baseTheme(id); return { homeLayout: t.dna.home, nav: t.dna.nav, quranMode: t.dna.quran }; }

const DEFAULT_STATE = { themeId: 'sky', ...dnaDefaults('sky'), arSize: 28, showTr: true, lang: 'en', screen: 'home', clock: 920 - 78 };
const SCREEN_GROUPS = [
  ['Core', [['onboarding', 'Onboarding'], ['home', 'Home'], ['explore', 'Explore'], ['appearance', 'Appearance']]],
  ['Quran', [['quran', 'Quran index'], ['reader', 'Reader'], ['hifz', 'Hifz · memorize']]],
  ['Worship', [['prayer', 'Prayer times'], ['qibla', 'Qibla'], ['adhkar', 'Adhkar'], ['dhikr', 'Dhikr'], ['tasbih', 'Tasbih']]],
  ['Life', [['journey', 'My Journey'], ['ask', 'Ask Noor · AI'], ['ramadan', 'Ramadan'], ['zakat', 'Zakat'], ['names', '99 Names'], ['calendar', 'Hijri calendar']]],
];
const HOME_LAYOUTS = [['hero', 'Focus'], ['list', 'List'], ['grid', 'Grid'], ['bento', 'Bento'], ['timeline', 'Day'], ['sky', 'Sky'], ['dial', '24h Dial'], ['stories', 'Stories'], ['editorial', 'Editorial'], ['widgets', 'Widgets']];
const NAVS = [['tab', 'Tab bar'], ['dock', 'Dock'], ['pill', 'Pill'], ['top', 'Top'], ['fab', 'Center']];

function Swatch({ t }) {
  return (
    <span className="sw" style={{ background: t.living ? 'linear-gradient(#3A2D6B,#F2735A)' : t.c.bg }}>
      <span style={{ inset: 0, backgroundImage: t.dna.pattern === 'aurora' ? 'radial-gradient(circle at 20% 20%, #7C4DFF, transparent 60%), radial-gradient(circle at 80% 80%, #18C5A6, transparent 60%)' : patternCss(t.dna.pattern, t.c.accent2, .35), backgroundSize: '18px' }} />
      <span style={{ left: 7, bottom: 7, width: 12, height: 12, borderRadius: Math.min(t.dna.radius, 6), background: t.c.accent }} />
      <span style={{ right: 7, top: 7, width: 9, height: 9, borderRadius: Math.min(t.dna.radius, 6), background: t.living ? '#FFD27A' : t.c.hero, boxShadow: '0 0 0 1px rgba(0,0,0,.1)' }} />
    </span>
  );
}

function MiniPhone({ s, label, onClick }) {
  return (
    <div className="ov-cell" onClick={onClick}>
      <div className="ov-box"><div><Phone s={s} set={() => {}} /></div></div>
      <b>{label}</b>
    </div>
  );
}

function App() {
  const [s, setS] = React.useState(() => { try { return { ...DEFAULT_STATE, ...JSON.parse(localStorage.getItem('noor-state-v2') || '{}') }; } catch (e) { return DEFAULT_STATE; } });
  const [view, setView] = React.useState(() => localStorage.getItem('noor-view-v2') || 'single');
  const [scale, setScale] = React.useState(1);
  const set = patch => setS(p => ({ ...p, ...patch }));
  React.useEffect(() => { localStorage.setItem('noor-state-v2', JSON.stringify(s)); }, [s]);
  React.useEffect(() => { localStorage.setItem('noor-view-v2', view); }, [view]);
  React.useEffect(() => {
    const fit = () => { const el = document.querySelector('.stage'); if (!el) return; setScale(Math.min(1, (el.clientHeight - 90) / 864, (el.clientWidth - 30) / 410)); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, [view]);
  const t = resolveTheme(s.themeId, s.clock);
  const Seg = ({ opts, val, onSet, wrap }) => <div className="seg" style={wrap ? { flexWrap: 'wrap' } : {}}>{opts.map(([k, l]) => <button key={k} className={val === k ? 'on' : ''} onClick={() => onSet(k)} style={wrap ? { flex: '1 0 30%' } : {}}>{l}</button>)}</div>;
  const groups = ['Concept', 'Modern', 'Heritage', 'Seasonal'];
  const pickTheme = id => set({ themeId: id, ...dnaDefaults(id) });
  const stageBg = t.living ? `linear-gradient(${t.sky.top}, ${t.sky.bot})` : `radial-gradient(ellipse at 50% 40%, ${t.dark ? '#2A2B30' : '#F3F1EC'}, ${t.dark ? '#141417' : '#DDDAD3'})`;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="brand-mark"><i /></span><div><b>Noor</b><small>Islamic & Quran app · v2 style system</small></div></div>
        <div>
          <h6>App style · {THEMES.length}</h6>
          <div className="style-list">
            {groups.map(g => (
              <React.Fragment key={g}>
                <div className="group-h">{g}</div>
                {THEMES.filter(th => th.group === g).map(th => (
                  <button key={th.id} className={'style-item ' + (th.id === s.themeId ? 'on' : '')} onClick={() => pickTheme(th.id)}>
                    <Swatch t={th} /><span><b>{th.name}</b><small>{th.tag}</small></span>
                  </button>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </aside>

      <main className="stage" style={{ background: view === 'single' ? stageBg : '#E8E6E1', transition: 'background .6s' }}>
        <div className="stage-top">
          <div className="seg" style={{ background: 'rgba(255,255,255,.75)', backdropFilter: 'blur(10px)', boxShadow: '0 2px 10px rgba(0,0,0,.08)' }}>
            {[['single', 'Interactive'], ['styles', 'All styles'], ['layouts', 'All home layouts'], ['screens', 'All screens']].map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)} style={{ padding: '7px 14px' }}>{l}</button>)}
          </div>
        </div>
        {view === 'single' && (
          <div className="phone-scaler" style={{ transform: `scale(${scale})`, marginTop: 40 }}>
            <Phone s={s} set={set} />
          </div>
        )}
        {view === 'styles' && (
          <div className="overview">{THEMES.map(th => <MiniPhone key={th.id} s={{ ...s, themeId: th.id, ...dnaDefaults(th.id), screen: 'home' }} label={th.name} onClick={() => { pickTheme(th.id); set({ screen: 'home' }); setView('single'); }} />)}</div>
        )}
        {view === 'layouts' && (
          <div className="overview">{HOME_LAYOUTS.map(([k, l]) => <MiniPhone key={k} s={{ ...s, homeLayout: k, screen: 'home' }} label={l + ' · ' + t.name} onClick={() => { set({ homeLayout: k, screen: 'home' }); setView('single'); }} />)}</div>
        )}
        {view === 'screens' && (
          <div className="overview">{SCREEN_GROUPS.flatMap(g => g[1]).map(([k, l]) => <MiniPhone key={k} s={{ ...s, screen: k }} label={l} onClick={() => { set({ screen: k }); setView('single'); }} />)}</div>
        )}
      </main>

      <aside className="side">
        <div>
          <h6>Screens · 18</h6>
          {SCREEN_GROUPS.map(([g, items]) => (
            <div key={g} style={{ marginBottom: 8 }}>
              <div className="group-h" style={{ margin: '4px 2px' }}>{g}</div>
              <div className="screen-list">{items.map(([k, l]) => <button key={k} className={s.screen === k ? 'on' : ''} onClick={() => set({ screen: k })}>{l}</button>)}</div>
            </div>
          ))}
        </div>
        <div><h6>Home layout · 10</h6><Seg wrap val={s.homeLayout} onSet={v => set({ homeLayout: v, screen: 'home' })} opts={HOME_LAYOUTS} /></div>
        <div><h6>Navigation · 5</h6><Seg wrap val={s.nav} onSet={v => set({ nav: v })} opts={NAVS} /></div>
        <div><h6>Quran view · 3</h6><Seg val={s.quranMode} onSet={v => set({ quranMode: v, screen: 'reader' })} opts={[['page', 'Mushaf'], ['verse', 'Verses'], ['study', 'Word·Tajweed']]} /></div>
        <div>
          <h6>Time of day · {fmtClock(s.clock)}</h6>
          <input type="range" min="0" max="1439" step="5" value={s.clock} onChange={e => set({ clock: +e.target.value })} style={{ width: '100%', accentColor: '#16171A' }} />
          <div className="row between note" style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between' }}><span>Fajr</span><span>Dhuhr</span><span>Maghrib</span><span>Isha</span></div>
          <p className="note" style={{ fontSize: 11.5, marginTop: 4 }}>Drives the next prayer everywhere, and the whole palette of <b>Living Sky</b>.</p>
        </div>
        <div><h6>Language</h6><Seg val={s.lang} onSet={v => set({ lang: v })} opts={[['en', 'English'], ['ar', 'العربية · RTL']]} /></div>
        <div><h6>Arabic size · {s.arSize}px</h6><input type="range" min="20" max="38" value={s.arSize} onChange={e => set({ arSize: +e.target.value })} style={{ width: '100%', accentColor: '#16171A' }} /></div>
        <button className="seg" style={{ justifyContent: 'center', padding: 10, fontSize: 12.5, fontWeight: 600, color: '#4A4843' }} onClick={() => set(dnaDefaults(s.themeId))}>Reset to style defaults</button>
      </aside>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
