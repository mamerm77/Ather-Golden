// Features from both reference apps: Prayer tracker, Community, Charity/Zakat, Mosques & Artwork gallery,
// Audio (reciters), Reminders/Alerts, Calendar/Ramadan, Share studio (Athar), Tools hub (Tayiba)
function Seg({ items, value, onChange }) {
  const t = T();
  return (
    <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: t.dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.55)', border: `1px solid ${t.line}` }}>
      {items.map(([id, l]) => (
        <button key={id} onClick={() => onChange(id)} style={{ flex: 1, height: 34, borderRadius: 999, border: 0, cursor: 'pointer', font: `600 12.5px ${t.body}`,
          background: value === id ? t.cardSolid : 'transparent', color: value === id ? t.ink : t.ink2 }}>{l}</button>
      ))}
    </div>
  );
}
function Toggle({ on, onClick }) {
  const t = T();
  return (
    <button onClick={onClick} style={{ width: 50, height: 30, borderRadius: 99, border: 0, padding: 3, cursor: 'pointer', background: on ? t.accent : (t.dark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.12)'), transition: 'background .2s', flex: 'none' }}>
      <span style={{ display: 'block', width: 24, height: 24, borderRadius: 99, background: '#fff', transform: on ? 'translateX(20px)' : 'none', transition: 'transform .2s', boxShadow: '0 1px 3px rgba(0,0,0,.3)' }} />
    </button>
  );
}

function PrayersScreen({ go }) {
  const t = T();
  const [day, setDay] = React.useState(3);
  const [done, setDone] = React.useState({ 0: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], 1: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], 2: ['fajr', 'dhuhr', 'maghrib', 'isha'], 3: ['fajr', 'dhuhr'] });
  const list = PRAYERS.filter((p) => !p.boundary);
  const today = done[day] || [];
  const toggle = (id) => setDone({ ...done, [day]: today.includes(id) ? today.filter((x) => x !== id) : [...today, id] });
  const raka = { fajr: '2 Fard · 2 Sunnah', dhuhr: '4 Fard · 6 Sunnah', asr: '4 Fard', maghrib: '3 Fard · 2 Sunnah', isha: '4 Fard · 6 Sunnah' };
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle right={<IconBtn name="calendar" onClick={() => go('calendar')} />}>Prayer Tracker</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
            const n = (done[i] || []).length, on = day === i;
            return (
              <button key={i} onClick={() => setDay(i)} style={{ border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.soft : t.card, borderRadius: 16, padding: '8px 0', cursor: 'pointer', display: 'grid', justifyItems: 'center', gap: 4 }}>
                <span style={{ font: `600 11px ${t.body}`, color: t.ink2 }}>{d}</span>
                <span style={{ font: `700 15px ${t.body}`, color: t.ink }}>{14 + i}</span>
                <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="none" stroke={t.line} strokeWidth="2.5" /><circle cx="10" cy="10" r="8" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray={50.3} strokeDashoffset={50.3 * (1 - n / 5)} transform="rotate(-90 10 10)" strokeLinecap="round" /></svg>
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', font: `500 13px ${t.body}`, color: t.ink2, padding: '0 4px' }}>
          <span>{day === 3 ? 'Today' : `Dec ${14 + day}`} · {5 + day} Rajab 1448</span><span style={{ color: t.accent, fontWeight: 700 }}>{today.length} of 5 prayed</span>
        </div>
        <Card pad={0}>
          {list.map((p, i) => {
            const on = today.includes(p.id);
            return (
              <div key={p.id} onClick={() => toggle(p.id)} className="press" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '15px 16px', borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ font: `600 16px ${t.body}`, color: t.ink }}>{p.en} <span style={{ font: `400 15px 'Amiri',serif`, color: t.ink2 }}>{p.ar}</span></div>
                  <div style={{ font: `400 12.5px ${t.body}`, color: t.ink2 }}>{p.t} · {raka[p.id]}</div>
                </div>
                <span style={{ width: 30, height: 30, borderRadius: 99, border: `2px solid ${on ? t.accent : t.line}`, background: on ? t.accent : 'transparent', color: t.accentInk, display: 'grid', placeItems: 'center', transition: 'all .2s' }}>{on && <Icon name="check" size={16} stroke={2.6} />}</span>
              </div>
            );
          })}
        </Card>
        <Card style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
          {[['Streak', '9 days'], ['This week', `${Object.values(done).flat().length}/35`], ['On time', '86%']].map(([l, v]) => (
            <div key={l}><div style={{ font: `700 20px ${t.body}`, color: t.ink }}>{v}</div><div style={{ font: `500 11.5px ${t.body}`, color: t.ink2 }}>{l}</div></div>
          ))}
        </Card>
      </div>
    </div>
  );
}

const POSTS = [
  { u: 'Maryam_A', ago: '12m', lang: 'EN', t: 'Please make dua for my mum', b: 'She has surgery tomorrow morning. JazakAllahu khayran to everyone.', r: 48, av: '#C98A5E' },
  { u: 'abu_yusuf', ago: '40m', lang: 'AR', t: 'دخل شهر رجب. كيف تستعدون لرمضان؟', b: 'شاركونا عاداتكم في الصيام والقيام.', r: 31, av: '#5E8CC9', rtl: true },
  { u: 'Ines.dz', ago: '1h', lang: 'FR', t: 'Conseils pour mémoriser Al-Mulk ?', b: 'Je veux la réciter chaque nuit avant de dormir.', r: 17, av: '#7AA86A' },
  { u: 'Omar K.', ago: '3h', lang: 'EN', t: 'Reached 100,000 istighfar on Athar', b: 'Took 4 months, one tap at a time. Alhamdulillah.', r: 92, av: '#B07AC9' },
];
function CommunityScreen() {
  const t = T();
  const [f, setF] = React.useState('new');
  return (
    <div style={{ paddingTop: 54, position: 'relative' }}>
      <ScreenTitle right={<div style={{ display: 'flex', gap: 8 }}><IconBtn name="bell" /><IconBtn name="users" /></div>}>Community</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
        <div className="noscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
          {[['new', 'Newest'], ['top', 'Most replies'], ['all', 'All languages'], ['en', 'English'], ['ar', 'العربية']].map(([id, l]) => (
            <button key={id} onClick={() => setF(id)} style={{ flex: 'none', whiteSpace: 'nowrap', padding: '8px 14px', borderRadius: 999, cursor: 'pointer', font: `600 12.5px ${t.body}`, border: `1px solid ${f === id ? t.accent : t.line}`, background: f === id ? t.soft : t.card, color: f === id ? t.accent : t.ink }}>{l}</button>
          ))}
        </div>
        {POSTS.map((p, i) => (
          <Card key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: 99, background: p.av, color: '#fff', display: 'grid', placeItems: 'center', font: `700 13px ${t.body}` }}>{p.u[0]}</span>
              <span style={{ flex: 1, font: `600 13px ${t.body}`, color: t.ink }}>{p.u} <span style={{ color: t.ink2, fontWeight: 400 }}>· {p.ago}</span></span>
              <span style={{ padding: '3px 8px', borderRadius: 6, background: t.soft, color: t.accent, font: `700 10px ${t.body}` }}>{p.lang}</span>
            </div>
            <div dir={p.rtl ? 'rtl' : 'ltr'} style={{ font: `${p.rtl ? "700 18px 'Amiri',serif" : `700 16px ${t.body}`}`, color: t.ink }}>{p.t}</div>
            <div dir={p.rtl ? 'rtl' : 'ltr'} style={{ font: `400 13.5px/1.5 ${p.rtl ? "'Amiri',serif" : t.body}`, color: t.ink2, marginTop: 4 }}>{p.b}</div>
            <div style={{ display: 'flex', gap: 16, marginTop: 12, font: `600 12px ${t.body}`, color: t.ink2 }}><span>💬 {p.r} replies</span><span>🤲 Made dua</span></div>
          </Card>
        ))}
      </div>
      <button className="press" style={{ position: 'sticky', bottom: 100, left: '100%', marginRight: 18, float: 'right', marginTop: 14, height: 48, padding: '0 22px', borderRadius: 999, border: 0, background: t.cta, color: t.ctaInk, font: `700 14px ${t.body}`, display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 12px 24px -10px rgba(0,0,0,.5)', cursor: 'pointer' }}><Icon name="plus" size={18} />Ask</button>
    </div>
  );
}

function CharityScreen({ go }) {
  const t = T();
  const [sub, setSub] = React.useState(null);
  const orgs = ['National Platform for Zakat', 'Dubai Charity Association', 'Beit Al Khair Society', 'Dar Al Ber Society', 'Emirates Red Crescent'];
  if (sub === 'calc') return <ZakatCalc back={() => setSub(null)} />;
  if (sub) return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={() => setSub(null)} sub="United Arab Emirates · verified organisations">{sub}</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 10 }}>
        {orgs.map((o) => (
          <Card key={o} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 40, height: 40, borderRadius: 12, background: t.soft, color: t.accent, display: 'grid', placeItems: 'center' }}><Icon name="heart" size={20} /></span>
            <div style={{ flex: 1 }}><div style={{ font: `600 14.5px ${t.body}`, color: t.ink }}>{o}</div><div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>Official · accepts {sub}</div></div>
            <Btn style={{ height: 36, padding: '0 14px', fontSize: 13 }}>Give ↗</Btn>
          </Card>
        ))}
        <div style={{ font: `400 12px/1.5 ${t.body}`, color: t.ink2, textAlign: 'center', padding: 8 }}>You give directly to the charity. The app never sees or takes any of it.</div>
      </div>
    </div>
  );
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle>Zakat & Charity</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
        <Card pad={12} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 18 }}>🇦🇪</span><span style={{ flex: 1, font: `600 14px ${t.body}`, color: t.ink }}>United Arab Emirates</span><Icon name="chev" size={16} style={{ color: t.ink2, transform: 'rotate(90deg)' }} /></Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[['Zakat', 'coins', 'Obligatory 2.5%'], ['Sadaqah', 'heart', 'Voluntary giving'], ['Zakat al-Fitr', 'gift', 'Before Eid prayer'], ['Fidya', 'drop', 'Missed fasts']].map(([l, ic, s]) => (
            <Card key={l} onClick={() => setSub(l)} pad={16}>
              <span style={{ color: t.accent }}><Icon name={ic} size={26} /></span>
              <div style={{ font: `700 16px ${t.body}`, color: t.ink, marginTop: 14 }}>{l}</div>
              <div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{s}</div>
            </Card>
          ))}
        </div>
        <Card onClick={() => setSub('calc')} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: t.accent }}><Icon name="grid" size={22} /></span>
          <div style={{ flex: 1 }}><div style={{ font: `600 15px ${t.body}`, color: t.ink }}>Zakat Calculator</div><div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>8 quick steps · nisab by gold price</div></div>
          <Icon name="chev" size={16} style={{ color: t.ink2 }} />
        </Card>
        <div onClick={() => go('share')} className="press" style={{ borderRadius: t.radius, padding: 18, background: t.cta, color: t.ctaInk, cursor: 'pointer' }}>
          <div style={{ font: `700 17px ${t.body}` }}>Support Athar أثر</div>
          <div style={{ font: `400 13px/1.45 ${t.body}`, opacity: .85, marginTop: 4 }}>Free for everyone, no ads. Unlock artwork to keep it that way.</div>
        </div>
      </div>
    </div>
  );
}
function ZakatCalc({ back }) {
  const t = T();
  const steps = ['How much cash do you have?', 'Gold you own (value)', 'Silver you own (value)', 'Savings & bank balances', 'Investments & shares', 'Business stock', 'Money owed to you', 'Debts due now'];
  const [s, setS] = React.useState(0);
  const [v, setV] = React.useState(Array(8).fill(''));
  const total = v.slice(0, 7).reduce((a, b) => a + (+b || 0), 0) - (+v[7] || 0);
  const nisab = 25000;
  if (s >= 8) return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={back}>Your Zakat</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
        <Card pad={22} style={{ textAlign: 'center' }}>
          <Eyebrow>Zakat due</Eyebrow>
          <div style={{ font: `700 44px ${t.body}`, color: t.accent, margin: '8px 0' }}>AED {fmt(Math.max(0, total >= nisab ? Math.round(total * .025) : 0))}</div>
          <div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>Zakatable wealth AED {fmt(Math.max(0, total))} · Nisab ≈ AED {fmt(nisab)}</div>
        </Card>
        <Btn onClick={() => setS(0)} kind="secondary">Recalculate</Btn>
      </div>
    </div>
  );
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={back} sub={`Step ${s + 1} of 8`}>Zakat</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 16 }}>
        <div style={{ height: 5, borderRadius: 5, background: t.line }}><div style={{ width: `${(s + 1) / 8 * 100}%`, height: '100%', borderRadius: 5, background: t.accent, transition: 'width .3s' }} /></div>
        <div style={{ font: `${t.displayWeight} 26px/1.2 ${t.display}`, color: t.ink }}>{steps[s]}</div>
        <Card pad={6} style={{ display: 'flex', alignItems: 'center', padding: '6px 16px' }}>
          <span style={{ font: `600 18px ${t.body}`, color: t.ink2 }}>AED</span>
          <input inputMode="numeric" value={v[s]} onChange={(e) => { const n = [...v]; n[s] = e.target.value.replace(/\D/g, ''); setV(n); }} placeholder="0" style={{ flex: 1, border: 0, outline: 0, background: 'transparent', font: `700 30px ${t.body}`, color: t.ink, padding: 10 }} />
        </Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Btn kind="secondary" onClick={() => setS(s + 1)}>Skip</Btn><Btn onClick={() => setS(s + 1)}>Next</Btn>
        </div>
      </div>
    </div>
  );
}

// Mosques & Artwork gallery — choose hero background (Five Skies' mosque picker + Islamic art)
function GalleryScreen({ go, art, setArt }) {
  const t = T();
  const keys = Object.keys(ARTS);
  const [i, setI] = React.useState(Math.max(0, keys.indexOf(art)));
  const k = keys[i], a = ARTS[k];
  const touch = React.useRef(0);
  const locked = ['city', 'manuscript'].includes(k);
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={() => go('home')} sub="Swipe through Islamic artwork and choose the one on your Today screen">Mosques & Art</ScreenTitle>
      <div onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (dx < -40) setI(Math.min(keys.length - 1, i + 1)); if (dx > 40) setI(Math.max(0, i - 1)); }}
        style={{ position: 'relative', height: 440, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 14, transform: `translateX(${36 - i * 332}px)`, transition: 'transform .4s cubic-bezier(.2,.8,.2,1)' }}>
          {keys.map((kk, j) => {
            const aa = ARTS[kk];
            return (
              <div key={kk} onClick={() => setI(j)} style={{ flex: 'none', width: 318, height: 430, borderRadius: 28, overflow: 'hidden', position: 'relative', border: `1px solid ${t.line}`, transform: j === i ? 'none' : 'scale(.94)', transition: 'transform .4s', cursor: 'pointer',
                background: aa.pattern ? (t.mesh || t.sky1) : `linear-gradient(180deg, ${t.sky1}, ${t.sky2})` }}>
                {aa.src && <img src={aa.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: aa.pos }} />}
                {aa.pattern && <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(t.accent, .4, t.pattern), backgroundSize: 60 }} />}
                {!aa.src && !aa.pattern && <><Stars height={250} count={40} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}><SceneFS height={260} /></div></>}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(0,0,0,.65))' }} />
                {j === 1 && <span style={{ position: 'absolute', left: 16, top: 16, padding: '5px 11px', borderRadius: 999, background: '#EFC873', color: '#1A1A2E', font: `700 11.5px ${t.body}` }}>New</span>}
                {['city', 'manuscript'].includes(kk) && <span style={{ position: 'absolute', right: 14, top: 14, width: 34, height: 34, borderRadius: 99, background: 'rgba(0,0,0,.35)', backdropFilter: 'blur(10px)', color: '#fff', display: 'grid', placeItems: 'center', border: '1px solid rgba(255,255,255,.25)' }}><Icon name="lock" size={16} /></span>}
                <div style={{ position: 'absolute', left: 20, bottom: 20, color: '#fff' }}>
                  <div style={{ font: `400 26px ${t.display === "'DM Sans', sans-serif" ? "'Newsreader',serif" : t.display}` }}>{aa.name}</div>
                  <div style={{ font: `400 13px ${t.body}`, opacity: .8 }}>{aa.by}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, margin: '12px 0 16px' }}>
        {keys.map((_, j) => <span key={j} style={{ width: j === i ? 18 : 6, height: 6, borderRadius: 9, background: j === i ? t.accent : t.ink2, opacity: j === i ? 1 : .4, transition: 'all .3s' }} />)}
      </div>
      <div style={{ padding: '0 16px', display: 'grid', gap: 10 }}>
        {art === k ? <Btn kind="secondary" icon="check">Showing on Today</Btn> :
          locked ? <Btn icon="lock" onClick={() => setArt(k)}>Unlock · AED 7.99</Btn> : <Btn onClick={() => setArt(k)}>Use on Today</Btn>}
        <div style={{ font: `400 12px ${t.body}`, color: t.ink2, textAlign: 'center' }}>Unlocking artwork supports the app and keeps it free, with no ads.</div>
      </div>
    </div>
  );
}

function AudioScreen() {
  const t = T();
  const [r, setR] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [rep, setRep] = React.useState(false);
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle sub="Recitations · download for offline">Audio</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <Card pad={20} style={{ textAlign: 'center' }}>
          <div style={{ width: 150, height: 150, margin: '0 auto', borderRadius: 999, position: 'relative', background: t.soft, display: 'grid', placeItems: 'center' }}>
            <div className={playing ? 'spin' : ''} style={{ position: 'absolute', inset: 8, borderRadius: 999, border: `1.5px dashed ${t.accent}`, opacity: .6 }} />
            <span style={{ font: `700 34px 'Amiri',serif`, color: t.accent }}>الكهف</span>
          </div>
          <div style={{ font: `700 18px ${t.body}`, color: t.ink, marginTop: 14 }}>Al-Kahf · Ayah 1–110</div>
          <div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>{RECITERS[r].en}</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 3, height: 34, margin: '14px 0' }}>
            {Array.from({ length: 32 }, (_, k) => <span key={k} className={playing ? 'eq' : ''} style={{ width: 3, borderRadius: 3, background: k < 12 ? t.accent : t.line, height: 6 + ((k * 37) % 26), animationDelay: (k % 7) * .1 + 's' }} />)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
            <span onClick={() => setRep(!rep)} style={{ color: rep ? t.accent : t.ink2, cursor: 'pointer' }}><Icon name="repeat" size={20} /></span>
            <span style={{ color: t.ink }}><Icon name="prev" size={26} style={{ transform: 'scaleX(-1)' }} /></span>
            <button onClick={() => setPlaying(!playing)} className="press" style={{ width: 64, height: 64, borderRadius: 99, border: 0, background: t.cta, color: t.ctaInk, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><Icon name={playing ? 'pause' : 'play'} size={26} fill={playing ? 'none' : 'currentColor'} /></button>
            <span style={{ color: t.ink }}><Icon name="next" size={26} style={{ transform: 'scaleX(-1)' }} /></span>
            <span style={{ color: t.ink2, font: `700 13px ${t.body}` }}>1×</span>
          </div>
        </Card>
        <Eyebrow style={{ padding: '0 4px' }}>Reciters · القرّاء</Eyebrow>
        <Card pad={0}>
          {RECITERS.map((x, i) => (
            <div key={x.en} onClick={() => setR(i)} className="press" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
              <span style={{ width: 38, height: 38, borderRadius: 99, background: r === i ? t.accent : t.soft, color: r === i ? t.accentInk : t.accent, display: 'grid', placeItems: 'center', font: `700 15px 'Amiri',serif` }}>{x.ar[0]}</span>
              <div style={{ flex: 1 }}><div style={{ font: `600 14.5px ${t.body}`, color: t.ink }}>{x.en}</div><div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{x.style} · {x.ar}</div></div>
              <span style={{ color: t.ink2 }}><Icon name={i < 2 ? 'check' : 'download'} size={17} /></span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function RemindersScreen() {
  const t = T();
  const [on, setOn] = React.useState({ fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true, adhan: true, days: true, ayah: false, jumuah: true, kahf: true });
  const tg = (k) => setOn({ ...on, [k]: !on[k] });
  const Row = ({ k, l, s }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
      <div style={{ flex: 1 }}><div style={{ font: `500 15px ${t.body}`, color: t.ink }}>{l}</div>{s && <div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{s}</div>}</div>
      <Toggle on={on[k]} onClick={() => tg(k)} />
    </div>
  );
  const Group = ({ children }) => <Card pad={0}>{React.Children.map(children, (c, i) => <div style={{ borderTop: i ? `1px solid ${t.line}` : 0 }}>{c}</div>)}</Card>;
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle>Reminders</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><div style={{ font: `600 15px ${t.body}`, color: t.ink }}>Today</div><Btn style={{ height: 36, fontSize: 13 }} icon="plus">New Reminder</Btn></Card>
        <div className="noscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
          {['Morning adhkar', 'Read Quran', 'Istighfar 100', 'Evening adhkar', 'Witr'].map((s) => <span key={s} style={{ flex: 'none', whiteSpace: 'nowrap', padding: '8px 14px', borderRadius: 999, border: `1px dashed ${t.accent}`, color: t.accent, font: `600 12.5px ${t.body}` }}>+ {s}</span>)}
        </div>
        <Eyebrow style={{ padding: '0 4px' }}>Prayer alerts</Eyebrow>
        <Group>{PRAYERS.filter((p) => !p.boundary).map((p) => <Row key={p.id} k={p.id} l={p.en} s={`${p.t} · Adhan`} />)}</Group>
        <Group>
          <Row k="adhan" l="Adhan sound" s="Makkah · Ali Ahmed Mulla" />
          <Row k="jumuah" l="Jumuʿah reminder" s="Friday 11:30" />
          <Row k="kahf" l="Surah Al-Kahf on Friday" />
          <Row k="days" l="Islamic days" s="White days, ʿArafah, ʿAshura" />
          <Row k="ayah" l="Ayah of the day" />
        </Group>
      </div>
    </div>
  );
}

function CalendarScreen() {
  const t = T();
  const [ram, setRam] = React.useState(false);
  const start = 1; // Dec 1 2026 = Tuesday
  const ev = [['27 Rajab', 'Al-Israʾ wal-Miʿraj', 'Jan 5'], ['15 Shaʿban', 'Mid-Shaʿban', 'Jan 23'], ['1 Ramadan', 'Ramadan begins', 'Feb 8'], ['1 Shawwal', 'Eid al-Fitr', 'Mar 10']];
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle>Calendar</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <Card pad={20} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 70, height: 70, borderRadius: 99, background: '#F3E9C8', boxShadow: `inset -22px 0 0 0 ${t.dark ? '#1B2350' : '#C9BFA3'}, 0 0 24px rgba(243,233,200,.4)` }} />
          <div><div style={{ font: `700 26px 'Amiri',serif`, color: t.accent }}>٨ رجب ١٤٤٨</div><div style={{ font: `400 13px ${t.body}`, color: t.ink2 }}>Waxing crescent · 52% lit</div></div>
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', font: `700 15px ${t.body}`, color: t.ink, marginBottom: 10 }}><span>December 2026</span><span style={{ color: t.ink2, fontWeight: 500 }}>Jumada II – Rajab</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, textAlign: 'center' }}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} style={{ font: `600 11px ${t.body}`, color: t.ink2 }}>{d}</span>)}
            {Array.from({ length: start }, (_, i) => <span key={'e' + i} />)}
            {Array.from({ length: 31 }, (_, i) => {
              const d = i + 1, today = d === 17, hij = ((d + 20 - 1) % 30) + 1;
              return <span key={d} style={{ padding: '6px 0', borderRadius: 10, background: today ? t.accent : 'transparent', color: today ? t.accentInk : t.ink }}>
                <div style={{ font: `600 13px ${t.body}` }}>{d}</div><div style={{ font: `400 9.5px ${t.body}`, opacity: .6 }}>{arNum(d >= 10 ? d - 9 : hij)}</div></span>;
            })}
          </div>
        </Card>
        <Card style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}><div style={{ font: `600 15px ${t.body}`, color: t.ink }}>Ramadan Mode</div><div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>Suhoor & Iftar countdown on Today</div></div>
          <Toggle on={ram} onClick={() => setRam(!ram)} />
        </Card>
        <Eyebrow style={{ padding: '0 4px' }}>Coming up</Eyebrow>
        <Card pad={0}>
          {ev.map(([h, n, g], i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderTop: i ? `1px solid ${t.line}` : 0 }}>
              <div style={{ flex: 1 }}><div style={{ font: `600 14.5px ${t.body}`, color: t.ink }}>{n}</div><div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{h} 1448</div></div>
              <span style={{ font: `600 12.5px ${t.body}`, color: t.accent }}>{g}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// Athar share studio — create an ayah/dhikr card on Islamic artwork
function ShareStudio({ go, count }) {
  const t = T();
  const [bg, setBg] = React.useState('palace');
  const [txt, setTxt] = React.useState(0);
  const texts = [
    ['فَقُلْتُ ٱسْتَغْفِرُوا۟ رَبَّكُمْ إِنَّهُۥ كَانَ غَفَّارًا', '“Ask forgiveness of your Lord. Indeed, He is ever a Perpetual Forgiver.” — Nuh 71:10'],
    ['أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', '“Verily, in the remembrance of Allah do hearts find rest.” — Ar-Raʿd 13:28'],
    [`${arNum(count)} استغفار`, `${fmt(count)} istighfar on my Athar journey`],
  ];
  const a = ARTS[bg];
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={() => go('athar')} sub="Make a card from an ayah or your milestone">Share Studio</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <div style={{ aspectRatio: '4/5', borderRadius: 24, overflow: 'hidden', position: 'relative', background: a.pattern ? t.mesh || t.sky1 : `linear-gradient(180deg, ${t.sky1}, ${t.sky2})`, boxShadow: '0 20px 40px -20px rgba(0,0,0,.5)' }}>
          {a.src && <img src={a.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: a.pos }} />}
          {a.pattern && <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(t.accent, .4, t.pattern), backgroundSize: 60 }} />}
          {!a.src && !a.pattern && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}><SceneFS height={240} /></div>}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,.1) 55%, rgba(0,0,0,.4))' }} />
          <div style={{ position: 'absolute', inset: 18, border: '1px solid rgba(255,255,255,.4)', borderRadius: 16 }} />
          <div style={{ position: 'absolute', left: 30, right: 30, top: 50, textAlign: 'center', color: '#fff' }}>
            <div dir="rtl" style={{ font: `400 30px/1.8 'Amiri Quran','Amiri',serif`, textShadow: '0 2px 16px rgba(0,0,0,.5)' }}>{texts[txt][0]}</div>
            <div style={{ font: `400 13.5px/1.5 ${t.body}`, opacity: .9, marginTop: 10 }}>{texts[txt][1]}</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', color: '#fff', font: `700 14px 'Amiri',serif`, opacity: .85 }}>أثر · ATHAR</div>
        </div>
        <div className="noscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
          {Object.entries(ARTS).map(([k, x]) => (
            <button key={k} onClick={() => setBg(k)} style={{ flex: 'none', width: 56, height: 56, borderRadius: 14, padding: 0, cursor: 'pointer', overflow: 'hidden', border: `2px solid ${bg === k ? t.accent : 'transparent'}`, background: x.pattern ? t.accent : `linear-gradient(${t.sky1},${t.sky2})` }}>
              {x.src && <img src={x.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </button>
          ))}
        </div>
        <Seg items={[[0, 'Ayah'], [1, 'Dhikr'], [2, 'Milestone']]} value={txt} onChange={setTxt} />
        <Btn icon="share">Share card</Btn>
      </div>
    </div>
  );
}

// Tayiba-style tools hub
function ToolsScreen({ go }) {
  const t = T();
  const tools = [['compass', 'Qibla', 'qibla'], ['beads', 'Tasbih', 'tasbih'], ['grid', 'Adhkar', 'adhkar'], ['drop', 'Athar', 'athar'], ['check', 'Prayer tracker', 'prayers'], ['calendar', 'Hijri calendar', 'calendar'], ['coins', 'Zakat', 'charity'], ['headphones', 'Audio', 'audio'], ['library', 'Library', 'library'], ['image', 'Mosques & art', 'mosques'], ['share', 'Share studio', 'share'], ['users', 'Community', 'community']];
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle sub="Everything in one place">Tools</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {tools.map(([ic, l, s]) => (
          <Card key={s} onClick={() => go(s)} pad={14} style={{ display: 'grid', justifyItems: 'center', gap: 8, textAlign: 'center' }}>
            <span style={{ width: 48, height: 48, borderRadius: 16, background: t.soft, color: t.accent, display: 'grid', placeItems: 'center' }}><Icon name={ic} size={24} /></span>
            <span style={{ font: `600 12.5px ${t.body}`, color: t.ink }}>{l}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { PrayersScreen, CommunityScreen, CharityScreen, GalleryScreen, AudioScreen, RemindersScreen, CalendarScreen, ShareStudio, ToolsScreen, Toggle, Seg });
