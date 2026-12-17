// Athar (one-billion istighfar journey), Tasbih, Qibla
function AtharScreen({ go, count, setCount, today, setToday }) {
  const t = T();
  const [phrase, setPhrase] = React.useState(0);
  const [pulse, setPulse] = React.useState(0);
  const nextM = MILESTONES.find((m) => m > count) || MILESTONES[MILESTONES.length - 1];
  const prevM = [...MILESTONES].reverse().find((m) => m <= count) || 0;
  const pct = Math.min(1, (count - prevM) / (nextM - prevM));
  const tap = () => { setCount(count + 1); setToday(today + 1); setPulse((p) => p + 1); };
  const week = [62, 140, 100, 33, 210, 120, today];
  const R = 112, C = 2 * Math.PI * R;
  return (
    <div style={{ paddingTop: 54, minHeight: '100%', background: t.dark ? undefined : `linear-gradient(180deg, ${t.sky1}, ${t.bg} 60%)` }}>
      <ScreenTitle sub="One billion istighfar · one lifetime journey" right={<IconBtn name="share" onClick={() => go('share')} />}>
        <span>Athar</span> <span style={{ font: `700 28px 'Amiri', serif`, color: t.accent }}>أثر</span>
      </ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        {/* tap ring */}
        <div style={{ display: 'grid', placeItems: 'center', padding: '6px 0' }}>
          <button onClick={tap} className="press" style={{ position: 'relative', width: 268, height: 268, borderRadius: 999, border: 0, background: 'none', cursor: 'pointer', padding: 0 }}>
            <svg width="268" height="268" viewBox="0 0 268 268" style={{ position: 'absolute', inset: 0 }}>
              <circle cx="134" cy="134" r={R} fill="none" stroke={t.line} strokeWidth="10" />
              <circle cx="134" cy="134" r={R} fill="none" stroke={t.accent} strokeWidth="10" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 134 134)" style={{ transition: 'stroke-dashoffset .4s' }} />
            </svg>
            <div key={pulse} className="ringpulse" style={{ position: 'absolute', inset: 24, borderRadius: 999, border: `2px solid ${t.accent}` }} />
            <div style={{ position: 'absolute', inset: 26, borderRadius: 999, background: t.cardSolid, border: `1px solid ${t.line}`, display: 'grid', alignContent: 'center', justifyItems: 'center',
              backgroundImage: patternURI(t.accent, .1), backgroundSize: 44, boxShadow: t.dark ? 'none' : '0 18px 40px -20px rgba(60,40,0,.35)' }}>
              <div dir="rtl" style={{ font: `400 22px 'Amiri', serif`, color: t.accent, lineHeight: 1.4 }}>{ISTIGHFAR_PHRASES[phrase].ar}</div>
              <div style={{ font: `700 44px/1.1 ${t.body}`, color: t.ink, fontVariantNumeric: 'tabular-nums', margin: '4px 0' }}>{fmt(count)}</div>
              <div style={{ font: `500 12px ${t.body}`, color: t.ink2 }}>Tap anywhere on the ring</div>
            </div>
          </button>
          <div style={{ font: `500 13px ${t.body}`, color: t.ink2, marginTop: 8 }}>{fmt(nextM - count)} to the {fmt(nextM)} milestone</div>
        </div>
        <div className="noscroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {ISTIGHFAR_PHRASES.map((p, i) => (
            <button key={i} onClick={() => setPhrase(i)} style={{ flex: 'none', whiteSpace: 'nowrap', padding: '9px 14px', borderRadius: 999, cursor: 'pointer', font: `600 12.5px ${t.body}`,
              border: `1px solid ${phrase === i ? t.accent : t.line}`, background: phrase === i ? t.soft : t.card, color: phrase === i ? t.accent : t.ink }}>{p.en}</button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Card><Eyebrow>Today</Eyebrow><div style={{ font: `700 26px ${t.body}`, color: t.ink, marginTop: 4 }}>{fmt(today)}</div></Card>
          <Card><Eyebrow>Streak</Eyebrow><div style={{ font: `700 26px ${t.body}`, color: t.ink, marginTop: 4 }}>12 <span style={{ font: `500 14px ${t.body}`, color: t.ink2 }}>days</span></div></Card>
        </div>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><Eyebrow>Last 7 days</Eyebrow><span style={{ font: `600 12px ${t.body}`, color: t.ink2 }}>{fmt(week.reduce((a, b) => a + b))}</span></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 80 }}>
            {week.map((v, i) => (
              <div key={i} style={{ flex: 1, display: 'grid', gap: 6, justifyItems: 'center' }}>
                <div style={{ width: '100%', height: Math.max(6, v / 220 * 64), borderRadius: 6, background: i === 6 ? t.accent : t.soft, transition: 'height .3s' }} />
                <span style={{ font: `600 10.5px ${t.body}`, color: i === 6 ? t.accent : t.ink2 }}>{'FSSMTWT'[i]}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <Eyebrow style={{ marginBottom: 12 }}>Milestones</Eyebrow>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {MILESTONES.map((m, i) => {
              const done = count >= m;
              const lbl = m >= 1e9 ? '1B' : m >= 1e6 ? m / 1e6 + 'M' : m >= 1e3 ? m / 1e3 + 'K' : m;
              return (
                <React.Fragment key={m}>
                  {i > 0 && <div style={{ flex: 1, height: 2, background: done ? t.accent : t.line }} />}
                  <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
                    <div style={{ width: 14, height: 14, transform: 'rotate(45deg)', background: done ? t.accent : 'transparent', border: `2px solid ${done ? t.accent : t.line}` }} />
                    <span style={{ font: `600 9.5px ${t.body}`, color: done ? t.ink : t.ink2 }}>{lbl}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function TasbihScreen({ go }) {
  const t = T();
  const [i, setI] = React.useState(0);
  const [c, setC] = React.useState(0);
  const [total, setTotal] = React.useState(0);
  const d = TASBIH[i];
  const tap = () => {
    setTotal(total + 1);
    if (c + 1 >= d.target) { setC(0); setI((i + 1) % TASBIH.length); } else setC(c + 1);
  };
  const beads = 33;
  return (
    <div onClick={tap} style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${t.sky1}, ${t.sky2})`, cursor: 'pointer', overflow: 'hidden', userSelect: 'none' }}>
      {t.stars && <Stars height={420} seed={3} />}
      <div style={{ position: 'relative', paddingTop: 54 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 20px' }}>
          <IconBtn name="back" onClick={() => go('adhkar')} />
          <div style={{ font: `${t.displayWeight} 22px ${t.display}`, color: t.dark ? t.ink : t.title, alignSelf: 'center' }}>Tasbih</div>
          <IconBtn name="undo" onClick={() => { setC(0); }} />
        </div>
      </div>
      <div style={{ position: 'relative', textAlign: 'center', marginTop: 28, padding: '0 24px' }}>
        <div dir="rtl" style={{ font: `400 44px/1.5 'Amiri', serif`, color: t.dark ? t.ink : t.title }}>{d.ar}</div>
        <div style={{ font: `600 16px ${t.body}`, color: t.accent }}>{d.tr}</div>
        <div style={{ font: `400 14px ${t.body}`, color: t.ink2, marginTop: 2 }}>{d.en}</div>
      </div>
      {/* bead arc */}
      <div style={{ position: 'relative', height: 250, marginTop: 18 }}>
        <svg viewBox="0 0 390 250" width="100%" height="250">
          {Array.from({ length: beads }, (_, k) => {
            const a = Math.PI * (0.08 + 0.84 * k / (beads - 1));
            const x = 195 - Math.cos(a) * 160, y = 40 + Math.sin(a) * 170;
            const on = k < Math.round(c / d.target * beads);
            return <circle key={k} cx={x} cy={y} r={on ? 7.5 : 6} fill={on ? t.accent : 'none'} stroke={on ? t.accent : t.ink2} strokeOpacity={on ? 1 : .45} strokeWidth="1.3" style={{ transition: 'all .2s' }} />;
          })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', paddingTop: 30 }}>
          <div style={{ textAlign: 'center' }}>
            <div key={c} className="countpop" style={{ font: `300 88px/1 ${t.body}`, color: t.dark ? t.ink : t.ink, fontVariantNumeric: 'tabular-nums' }}>{c}</div>
            <div style={{ font: `600 14px ${t.body}`, color: t.ink2 }}>of {d.target}</div>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
        {TASBIH.map((_, k) => <span key={k} style={{ width: k === i ? 22 : 7, height: 7, borderRadius: 9, background: k === i ? t.accent : t.ink2, opacity: k === i ? 1 : .35, transition: 'all .3s' }} />)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <div style={{ textAlign: 'center', font: `600 13px ${t.body}`, color: t.dark ? t.ink2 : t.ink2, marginBottom: 8 }}>Tap anywhere · Today {total}</div>
        <Skyline height={110} />
      </div>
    </div>
  );
}

function QiblaScreen({ go }) {
  const t = T();
  const [heading, setHeading] = React.useState(200);
  React.useEffect(() => {
    let raf, t0 = performance.now();
    const loop = (now) => { const k = (now - t0) / 1000; setHeading(QIBLA_DEG - 70 * Math.exp(-k * .35) * Math.cos(k * 1.1)); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const diff = Math.round(((QIBLA_DEG - heading + 540) % 360) - 180);
  const aligned = Math.abs(diff) <= 3;
  return (
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${t.sky1}, ${t.sky2})`, overflow: 'hidden' }}>
      {t.stars && <Stars height={500} seed={11} />}
      <div style={{ position: 'relative', paddingTop: 54 }}>
        <div style={{ padding: '6px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <IconBtn name="close" onClick={() => go('home')} />
        </div>
        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <div style={{ font: `${t.displayWeight} 32px ${t.display}`, color: t.dark ? t.ink : t.title }}>Qibla</div>
          <div style={{ font: `400 14px ${t.body}`, color: t.ink2 }}>{CITY} · toward Makkah, {QIBLA_DEG}° W · 1,174 km</div>
        </div>
        {/* tape */}
        <div style={{ position: 'relative', height: 44, marginTop: 22, overflow: 'hidden', WebkitMask: 'linear-gradient(90deg,transparent,#000 20%,#000 80%,transparent)' }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, transform: `translateX(${-heading * 4}px)` }}>
            {Array.from({ length: 145 }, (_, k) => {
              const deg = k * 5 - 0; const major = deg % 45 === 0;
              return <div key={k} style={{ position: 'absolute', left: deg * 4, top: 0, width: 1, height: major ? 18 : 9, background: t.ink2, opacity: major ? .9 : .4 }}>
                {major && <span style={{ position: 'absolute', top: 22, left: -14, width: 28, textAlign: 'center', font: `600 11px ${t.body}`, color: t.ink2 }}>{['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(deg / 45) % 8]}</span>}
              </div>;
            })}
            <div style={{ position: 'absolute', left: QIBLA_DEG * 4 - 6, top: -2, width: 12, height: 12, transform: 'rotate(45deg)', background: t.accent }} />
          </div>
          <div style={{ position: 'absolute', left: '50%', top: 0, width: 2, height: 22, background: t.ink, marginLeft: -1 }} />
        </div>
      </div>
      {/* dial */}
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', marginTop: 14 }}>
        <div style={{ position: 'relative', width: 290, height: 290 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 999, border: `1px solid ${t.line}`, background: t.dark ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.45)', backdropFilter: 'blur(6px)' }} />
          <div style={{ position: 'absolute', inset: 0, transform: `rotate(${-heading}deg)` }}>
            {Array.from({ length: 72 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: '50%', top: 8, width: 1.5, height: k % 18 === 0 ? 14 : 7, background: k === 0 ? '#C0392B' : t.ink2, opacity: k % 18 === 0 ? 1 : .4, transformOrigin: '50% 137px', transform: `rotate(${k * 5}deg)` }} />
            ))}
            {['N', 'E', 'S', 'W'].map((l, k) => (
              <div key={l} style={{ position: 'absolute', left: '50%', top: 26, width: 20, marginLeft: -10, textAlign: 'center', transformOrigin: '50% 119px', transform: `rotate(${k * 90}deg)`, font: `700 13px ${t.body}`, color: k ? t.ink2 : '#C0392B' }}>{l}</div>
            ))}
            {/* kaaba pointer */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, transform: `rotate(${QIBLA_DEG}deg)` }}>
              <div style={{ position: 'absolute', left: -2, top: -70, width: 4, height: 30, borderRadius: 4, background: `linear-gradient(${t.accent}, transparent)` }} />
              <div style={{ position: 'absolute', left: -14, top: -98, width: 28, height: 28, borderRadius: 5, background: '#141414', border: `2px solid ${t.accent}`, transform: `rotate(${-QIBLA_DEG + heading}deg)` }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 7, height: 4, background: t.accent }} />
              </div>
            </div>
          </div>
          <div style={{ position: 'absolute', inset: 92, borderRadius: 999, background: aligned ? t.accent : t.cardSolid, border: `1px solid ${t.line}`, display: 'grid', placeItems: 'center', transition: 'background .3s' }}>
            <div style={{ textAlign: 'center', color: aligned ? t.accentInk : t.ink }}>
              <div style={{ font: `700 30px ${t.body}`, fontVariantNumeric: 'tabular-nums' }}>{Math.round((heading + 360) % 360)}°</div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: '50%', top: -10, marginLeft: -7, width: 0, height: 0, borderLeft: '7px solid transparent', borderRight: '7px solid transparent', borderTop: `10px solid ${t.ink}` }} />
        </div>
        <div style={{ marginTop: 22, padding: '10px 18px', whiteSpace: 'nowrap', borderRadius: 999, background: aligned ? t.accent : t.card, color: aligned ? t.accentInk : t.ink, border: `1px solid ${t.line}`, font: `600 14px ${t.body}` }}>
          {aligned ? 'You are facing the Qibla' : `Turn ${diff > 0 ? 'right' : 'left'} · ${Math.abs(diff)}°`}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}><Skyline height={90} windows={false} /></div>
    </div>
  );
}

Object.assign(window, { AtharScreen, TasbihScreen, QiblaScreen });
