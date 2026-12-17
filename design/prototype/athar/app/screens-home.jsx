// Today (two layouts), Quran index, Adhkar, More/Menu
function PrayerRow({ compact }) {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 2 }}>
      {PRAYERS.map((p) => {
        const on = p.id === st.next.id;
        return (
          <div key={p.id} style={{ textAlign: 'center', padding: '8px 0', borderRadius: 12, background: on ? t.soft : 'transparent' }}>
            <div style={{ font: `600 11px ${t.body}`, color: on ? t.accent : t.ink2 }}>{p.en}</div>
            <div style={{ font: `700 14.5px ${t.body}`, color: on ? t.accent : (p.boundary ? t.ink2 : t.ink), marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>{p.t}</div>
            {!compact && <div style={{ font: `400 12px 'Amiri', serif`, color: t.ink2, marginTop: 1 }}>{p.ar}</div>}
          </div>
        );
      })}
    </div>
  );
}

function MushafCover({ w = 70 }) {
  const g = '#C9A24E';
  return (
    <div style={{ width: w, height: w * 1.38, borderRadius: 6, flex: 'none', position: 'relative', overflow: 'hidden',
      background: 'linear-gradient(160deg,#1B2A4F,#0E1730)', boxShadow: 'inset 0 0 0 3px #0B1226, inset 0 0 0 4px ' + g + ', 0 10px 18px -8px rgba(0,0,0,.5)' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(g, .35), backgroundSize: '22px' }} />
      <div style={{ position: 'absolute', left: '50%', top: '50%', width: w * .56, height: w * .56, transform: 'translate(-50%,-50%) rotate(45deg)',
        border: `1.5px solid ${g}`, background: '#14213F', display: 'grid', placeItems: 'center' }}>
        <span style={{ transform: 'rotate(-45deg)', font: `700 ${w * .17}px 'Amiri', serif`, color: g }}>القرآن</span>
      </div>
    </div>
  );
}

function ContinueCard({ go, last }) {
  const t = T();
  const s = SURAHS.find((x) => x.page === last.page) || SURAHS[0];
  return (
    <Card onClick={() => go('reader', { page: last.page })} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <MushafCover w={58} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Eyebrow>Continue reading</Eyebrow>
        <div style={{ font: `${t.displayWeight} 20px ${t.display}`, color: t.ink, marginTop: 4 }}>{s.en}</div>
        <div style={{ font: `400 13px ${t.body}`, color: t.ink2, marginTop: 2 }}>Page {last.page} of 604 · Juz {PAGES.find((p) => p.page === last.page)?.juz || 1}</div>
        <div style={{ height: 4, borderRadius: 4, background: t.line, marginTop: 10, overflow: 'hidden' }}>
          <div style={{ width: (last.page / 604 * 100) + '%', height: '100%', background: t.accent, minWidth: 6 }} />
        </div>
      </div>
      <div style={{ font: `700 26px 'Amiri', serif`, color: t.accent }}>{s.ar}</div>
    </Card>
  );
}

function AtharMini({ go, count }) {
  const t = T();
  return (
    <Card onClick={() => go('athar')} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 46, height: 46, borderRadius: 999, background: t.soft, color: t.accent, display: 'grid', placeItems: 'center' }}><Icon name="drop" /></div>
      <div style={{ flex: 1 }}>
        <div style={{ font: `600 15px ${t.body}`, color: t.ink }}>Athar · Istighfar</div>
        <div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>{fmt(count)} of one billion</div>
      </div>
      <Icon name="chev" size={18} style={{ color: t.ink2 }} />
    </Card>
  );
}

function DailyAyah({ go }) {
  const t = T();
  return (
    <Card style={{ textAlign: 'center', padding: 20, background: t.dark ? t.card : t.soft, borderColor: t.dark ? t.line : 'transparent' }}>
      <Eyebrow>Ayah of the day · Al-Ahzaab 33:41</Eyebrow>
      <div dir="rtl" style={{ font: `400 24px/1.9 'Amiri Quran', 'Amiri', serif`, color: t.ink, margin: '10px 0 6px' }}>يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱذْكُرُوا۟ ٱللَّهَ ذِكْرًا كَثِيرًا</div>
      <div style={{ font: `400 14px/1.5 ${t.body}`, color: t.ink2, textWrap: 'pretty' }}>O you who have believed, remember Allah with much remembrance.</div>
    </Card>
  );
}

function HomeHero({ go, last, count }) {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  return (
    <div>
      <HeroArt height={420}>
        <div style={{ paddingTop: 54 }}>
          <div style={{ padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ font: `600 14px ${t.body}`, opacity: .85 }}>{st.current.en} now · <span style={{ fontFamily: "'Amiri',serif" }}>أثر</span></div>
            <div style={{ display: 'flex', gap: 8 }}><GlassCircle icon="image" onClick={() => go('mosques')} /><GlassCircle icon="settings" onClick={() => go('more')} /></div>
          </div>
          <div style={{ padding: '22px 20px 0' }}>
            <div style={{ font: `${t.displayWeight} 22px ${t.display}` }}>{st.next.en} in</div>
            <div style={{ font: `300 58px/1.05 ${t.body}`, fontVariantNumeric: 'tabular-nums', letterSpacing: '-.02em', textShadow: '0 2px 18px rgba(0,0,0,.2)' }}>{st.countdown}</div>
            <div style={{ font: `400 14px ${t.body}`, opacity: .8, marginTop: 6 }}>Begins at {st.next.t} · {CITY} · {HIJRI}</div>
          </div>
        </div>
      </HeroArt>
      <div style={{ padding: '0 16px', marginTop: -26, position: 'relative', display: 'grid', gap: 12 }}>
        <Card pad={10} style={{ background: t.cardSolid }}><PrayerRow /></Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Btn kind="secondary" icon="compass" onClick={() => go('qibla')}>Find Qibla</Btn>
          <Btn icon="book" onClick={() => go('reader', { page: last.page })}>Open Mushaf</Btn>
        </div>
        <ContinueCard go={go} last={last} />
        <AtharMini go={go} count={count} />
        <DailyAyah go={go} />
      </div>
    </div>
  );
}

function HomeDashboard({ go, last, count }) {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  const hr = Math.floor(secs / 3600);
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <div style={{ padding: '58px 16px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0 4px' }}>
        <div>
          <div style={{ font: `400 26px 'Amiri', serif`, color: t.accent, lineHeight: 1 }} dir="rtl">السلام عليكم</div>
          <h1 style={{ margin: '6px 0 0', font: `${t.displayWeight} 30px/1.1 ${t.display}`, color: t.title }}>Assalamu alaikum</h1>
          <div style={{ font: `400 13.5px ${t.body}`, color: t.ink2, marginTop: 6 }}>{greet} · Thu 17 Dec · {HIJRI}</div>
        </div>
        <IconBtn name="search" onClick={() => go('quran')} />
      </div>
      <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
        <Card pad={18} style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: -20, bottom: -8, width: 220, opacity: t.dark ? .5 : .12, pointerEvents: 'none' }}><Skyline height={90} windows={false} /></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Eyebrow style={{ color: t.accent }}>Next prayer · {CITY}</Eyebrow>
            <span style={{ font: `600 12px ${t.body}`, color: t.ink2, fontVariantNumeric: 'tabular-nums' }}>in {st.countdown}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, margin: '8px 0 12px', position: 'relative' }}>
            <span style={{ font: `${t.displayWeight} 40px ${t.display}`, color: t.ink }}>{st.next.en}</span>
            <span style={{ font: `700 40px ${t.body}`, color: t.accent, fontVariantNumeric: 'tabular-nums' }}>{st.next.t}</span>
          </div>
          <PrayerRow compact />
        </Card>
        <ContinueCard go={go} last={last} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
          {[['Qibla', 'compass', 'qibla'], ['Tasbih', 'beads', 'tasbih'], ['Adhkar', 'grid', 'adhkar'], ['Athar', 'drop', 'athar']].map(([l, i, s]) => (
            <button key={s} onClick={() => go(s)} className="press" style={{ border: `1px solid ${t.line}`, background: t.card, borderRadius: t.radius * .8, padding: '14px 0 10px',
              display: 'grid', justifyItems: 'center', gap: 6, color: t.accent, cursor: 'pointer', font: `600 12px ${t.body}` }}>
              <Icon name={i} size={24} /><span style={{ color: t.ink }}>{l}</span>
            </button>
          ))}
        </div>
        <AtharMini go={go} count={count} />
        <DailyAyah go={go} />
      </div>
    </div>
  );
}

function QuranIndex({ go, last, bookmarks }) {
  const t = T();
  const [seg, setSeg] = React.useState('surah');
  const [q, setQ] = React.useState('');
  const list = SURAHS.filter((s) => !q || (s.en + s.mean + s.ar + s.n).toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle sub="Mushaf Madinah · Hafs ʿan ʿAsim">Quran</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <ContinueCard go={go} last={last} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 46, borderRadius: 999, padding: '0 16px', background: t.card, border: `1px solid ${t.line}`, color: t.ink2 }}>
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search surah, 2:255 or words" style={{ flex: 1, border: 0, outline: 0, background: 'transparent', color: t.ink, font: `400 15px ${t.body}` }} />
        </div>
        <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: t.dark ? 'rgba(255,255,255,.05)' : t.cta2 }}>
          {[['surah', 'Surah'], ['juz', 'Juz'], ['marks', 'Bookmarks']].map(([id, l]) => (
            <button key={id} onClick={() => setSeg(id)} style={{ flex: 1, height: 36, borderRadius: 999, border: 0, cursor: 'pointer', font: `600 13px ${t.body}`,
              background: seg === id ? t.cardSolid : 'transparent', color: seg === id ? t.ink : t.ink2, boxShadow: seg === id ? '0 1px 3px rgba(0,0,0,.12)' : 'none' }}>{l}</button>
          ))}
        </div>
        {seg === 'surah' && (
          <Card pad={0}>
            {list.map((s, i) => (
              <div key={s.n} onClick={() => go('reader', { page: s.page })} className="press" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px',
                borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
                <div style={{ width: 38, height: 38, position: 'relative', display: 'grid', placeItems: 'center', flex: 'none' }}>
                  <svg viewBox="0 0 38 38" width="38" height="38" style={{ position: 'absolute' }}><g fill="none" stroke={t.accent} strokeWidth="1.2"><rect x="8" y="8" width="22" height="22" rx="3" /><rect x="8" y="8" width="22" height="22" rx="3" transform="rotate(45 19 19)" /></g></svg>
                  <span style={{ font: `700 12px ${t.body}`, color: t.ink }}>{s.n}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ font: `600 15.5px ${t.body}`, color: t.ink }}>{s.en}</div>
                  <div style={{ font: `400 12.5px ${t.body}`, color: t.ink2 }}>{s.mean} · {s.ayahs} ayahs · {s.type}</div>
                </div>
                <div style={{ font: `700 22px 'Amiri', serif`, color: t.accent }}>{s.ar}</div>
              </div>
            ))}
          </Card>
        )}
        {seg === 'juz' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
            {Array.from({ length: 30 }, (_, i) => (
              <button key={i} onClick={() => go('reader', { page: i === 14 ? 293 : i ? 2 : 1 })} className="press" style={{ aspectRatio: '1', borderRadius: 14, border: `1px solid ${t.line}`, background: t.card, cursor: 'pointer', color: t.ink }}>
                <div style={{ font: `700 18px 'Amiri', serif`, color: t.accent }}>{arNum(i + 1)}</div>
                <div style={{ font: `500 10px ${t.body}`, color: t.ink2 }}>Juz {i + 1}</div>
              </button>
            ))}
          </div>
        )}
        {seg === 'marks' && (
          <Card pad={0}>
            {bookmarks.length === 0 && <div style={{ padding: 24, textAlign: 'center', font: `400 14px ${t.body}`, color: t.ink2 }}>Tap any ayah in the Mushaf and choose Bookmark.</div>}
            {bookmarks.map((b, i) => (
              <div key={b} onClick={() => go('reader', { page: +b.split(':')[2] })} className="press" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 16px', borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
                <Icon name="bookmark" size={18} style={{ color: t.accent }} fill={t.accent} />
                <div style={{ flex: 1, font: `600 15px ${t.body}`, color: t.ink }}>{SURAHS.find((s) => s.n === +b.split(':')[0]).en} {b.split(':')[0]}:{b.split(':')[1]}</div>
                <span style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>p. {b.split(':')[2]}</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}

function AdhkarScreen({ go }) {
  const t = T();
  const [open, setOpen] = React.useState(null);
  const [counts, setCounts] = React.useState({});
  if (open) {
    const g = ADHKAR.find((a) => a.id === open);
    return (
      <div style={{ paddingTop: 54 }}>
        <ScreenTitle onBack={() => setOpen(null)} sub={g.ar}>{g.en}</ScreenTitle>
        <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
          {g.items.map(([ar, en, n], i) => {
            const k = open + i, c = counts[k] || 0, done = c >= n;
            return (
              <Card key={k} onClick={() => !done && setCounts({ ...counts, [k]: c + 1 })} pad={18} style={{ opacity: done ? .6 : 1 }}>
                <div dir="rtl" style={{ font: `400 24px/1.9 'Amiri', serif`, color: t.ink, textAlign: 'center' }}>{ar}</div>
                <div style={{ font: `400 14px/1.5 ${t.body}`, color: t.ink2, textAlign: 'center', margin: '6px 0 14px' }}>{en}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${t.line}`, paddingTop: 12 }}>
                  <span style={{ font: `500 12px ${t.body}`, color: t.ink2 }}>Tap card to count</span>
                  <span style={{ font: `700 14px ${t.body}`, color: done ? t.accent : t.ink, display: 'flex', gap: 6, alignItems: 'center' }}>{done && <Icon name="check" size={16} />}{c} / {n}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle sub="Hisn al-Muslim · daily remembrance">Adhkar</ScreenTitle>
      <div style={{ padding: '0 16px' }}>
        <Card style={{ textAlign: 'center', marginBottom: 14, padding: 18, background: t.dark ? t.card : t.soft, borderColor: 'transparent' }}>
          <div dir="rtl" style={{ font: `400 22px/1.8 'Amiri', serif`, color: t.ink }}>أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ</div>
          <div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>Verily, in the remembrance of Allah do hearts find rest. · 13:28</div>
        </Card>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {ADHKAR.map((a) => (
            <button key={a.id} onClick={() => setOpen(a.id)} className="press" style={{ aspectRatio: '1/1.08', borderRadius: t.radius * .8, border: `1px solid ${t.line}`, cursor: 'pointer',
              background: t.card, backgroundImage: patternURI(t.accent, t.dark ? .1 : .14), backgroundSize: 40, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 6, padding: 6 }}>
              <span style={{ font: `700 22px 'Amiri', serif`, color: t.accent, lineHeight: 1.2 }}>{a.glyph}</span>
              <span style={{ font: `600 12px ${t.body}`, color: t.ink }}>{a.en}</span>
            </button>
          ))}
        </div>
        <Card onClick={() => go('tasbih')} style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ color: t.accent }}><Icon name="beads" size={26} /></div>
          <div style={{ flex: 1, font: `600 15px ${t.body}`, color: t.ink }}>Open Tasbih counter</div>
          <Icon name="chev" size={18} style={{ color: t.ink2 }} />
        </Card>
      </div>
    </div>
  );
}

function MoreScreen({ go, themeId, setTheme, pageColor, setPageColor, nav }) {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  const Row = ({ icon, label, ar, to, right }) => (
    <div onClick={to ? () => go(to) : undefined} className={to ? 'press' : ''} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px', cursor: to ? 'pointer' : 'default' }}>
      <span style={{ color: t.accent, display: 'grid' }}><Icon name={icon} size={21} /></span>
      <span style={{ flex: 1, font: `500 15px ${t.body}`, color: t.ink }}>{label}</span>
      {ar && <span style={{ font: `400 15px 'Amiri', serif`, color: t.ink2 }}>{ar}</span>}
      {right || (to && <Icon name="chev" size={16} style={{ color: t.ink2 }} />)}
    </div>
  );
  const Group = ({ title, children }) => (
    <div style={{ marginBottom: 16 }}>
      <Eyebrow style={{ padding: '0 6px 8px' }}>{title}</Eyebrow>
      <Card pad={0} style={{ overflow: 'hidden' }}>{React.Children.map(children, (c, i) => <div style={{ borderTop: i ? `1px solid ${t.line}` : 0 }}>{c}</div>)}</Card>
    </div>
  );
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={nav === 'drawer' ? () => go('reader') : null} sub={null}>{nav === 'drawer' ? 'Menu' : 'More'}</ScreenTitle>
      <div style={{ padding: '0 16px' }}>
        <Card style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ font: `700 22px 'Amiri', serif`, color: t.accent }} dir="rtl">٨ رجب ١٤٤٨</div>
            <div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>Thursday, 17 December 2026</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ font: `600 12px ${t.body}`, color: t.ink2 }}>{st.next.en} in</div>
            <div style={{ font: `700 18px ${t.body}`, color: t.ink, fontVariantNumeric: 'tabular-nums' }}>{st.countdown}</div>
          </div>
        </Card>
        <Group title="Quran services">
          <Row icon="list" label="Surah index" ar="فهرس السور" to="quran" />
          <Row icon="book" label="Open Mushaf" ar="المصحف" to="reader" />
          <Row icon="expand" label="Printed Mushaf · full screen" ar="المصحف المطبوع" to="printed" />
          <Row icon="library" label="Library · Tafsir & Hadith" ar="المكتبة" to="library" />
          <Row icon="headphones" label="Audio & reciters" ar="القرّاء" to="audio" />
          <Row icon="bookmark" label="Bookmarks" ar="العلامات" to="quran" />
        </Group>
        <Group title="Prayer">
          <Row icon="compass" label="Qibla" ar="القبلة" to="qibla" />
          <Row icon="beads" label="Tasbih" ar="التسبيح" to="tasbih" />
          <Row icon="grid" label="Adhkar al-Muslim" ar="أذكار المسلم" to="adhkar" />
          <Row icon="drop" label="Athar · One Billion Istighfar" to="athar" />
          <Row icon="check" label="Prayer tracker" to="prayers" />
          <Row icon="bell" label="Reminders & Adhan" to="alerts" />
        </Group>
        <Group title="The year · Community">
          <Row icon="calendar" label="Hijri calendar & Ramadan" to="calendar" />
          <Row icon="coins" label="Zakat & Charity" to="charity" />
          <Row icon="users" label="Community" to="community" />
          <Row icon="image" label="Mosques & Islamic art" to="mosques" />
          <Row icon="share" label="Share studio" to="share" />
        </Group>
        <Group title="Appearance">
          <div style={{ padding: 14 }}>
            <div style={{ font: `500 14px ${t.body}`, color: t.ink, marginBottom: 10 }}>App style</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
              {Object.values(THEMES).map((th) => (
                <button key={th.id} onClick={() => setTheme(th.id)} style={{ border: `2px solid ${themeId === th.id ? t.accent : 'transparent'}`, borderRadius: 14, padding: 3, background: 'none', cursor: 'pointer' }}>
                  <div style={{ height: 52, borderRadius: 10, background: th.mesh || `linear-gradient(180deg, ${th.sky1}, ${th.bg})`, position: 'relative', overflow: 'hidden', border: `1px solid ${th.line}` }}>
                    <div style={{ position: 'absolute', left: 8, bottom: 8, width: 18, height: 18, borderRadius: 99, background: th.accent }} />
                    <div style={{ position: 'absolute', right: 8, bottom: 10, width: 20, height: 5, borderRadius: 9, background: th.ink, opacity: .5 }} />
                  </div>
                  <div style={{ font: `600 10.5px ${t.body}`, color: t.ink, marginTop: 5 }}>{th.name}</div>
                </button>
              ))}
            </div>
          </div>
          <div style={{ padding: 14 }}>
            <div style={{ font: `500 14px ${t.body}`, color: t.ink, marginBottom: 10 }}>Mushaf page colour</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {Object.entries(PAGE_COLORS).map(([k, c]) => (
                <button key={k} onClick={() => setPageColor(k)} title={c.name} style={{ width: 38, height: 38, borderRadius: 99, background: c.bg, cursor: 'pointer',
                  border: `1px solid ${t.line}`, boxShadow: pageColor === k ? `0 0 0 2px ${t.cardSolid}, 0 0 0 4px ${t.accent}` : 'none', display: 'grid', placeItems: 'center', color: c.frame }}>
                  {k === 'night' && <Icon name="moon" size={16} />}
                </button>
              ))}
            </div>
          </div>
        </Group>
      </div>
    </div>
  );
}

Object.assign(window, { HomeHero, HomeDashboard, QuranIndex, AdhkarScreen, MoreScreen, PrayerRow, MushafCover });
