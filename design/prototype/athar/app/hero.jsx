// Hero artwork layer, Five-Skies exact home, glass backdrop, configurable tab bar
function useSky() {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  if (t.skyMode === 'prayer') {
    const k = st.current.id === 'sunrise' ? 'dhuhr' : st.current.id;
    const p = PRAYER_SKY[k] || PRAYER_SKY.isha;
    return { sky1: p.sky1, sky2: p.sky2, dark: p.dark, st };
  }
  return { sky1: t.sky1, sky2: t.sky2, dark: t.dark, st };
}

// Richer illustrated scene (city + mosque + palms + reflection) — Five Skies vocabulary
function SceneFS({ height = 300 }) {
  const t = T();
  const far = t.dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)';
  const mid = t.silhouette;
  const lit = t.glow;
  const bld = [[8, 120], [30, 90], [52, 140], [80, 104], [104, 70], [292, 84], [316, 130], [340, 96], [364, 118]];
  return (
    <svg viewBox="0 0 390 300" width="100%" height={height} preserveAspectRatio="xMidYMax slice" style={{ display: 'block' }}>
      <path d="M0 210 60 186 120 200 190 176 260 198 330 182 390 196V300H0z" fill={far} />
      {bld.map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={232 - h} width="20" height={h} fill={mid} opacity=".72" />
          {Array.from({ length: Math.floor(h / 16) }, (_, r) => (r * 7 + i) % 3 === 0 && <rect key={r} x={x + 5 + (r % 2) * 7} y={240 - h + r * 16} width="3" height="5" fill={lit} opacity=".55" />)}
        </g>
      ))}
      <g fill={mid}>
        <rect x="70" y="92" width="10" height="150" /><path d="M68 92h14l-7-20z" /><rect x="66" y="120" width="18" height="5" /><rect x="66" y="160" width="18" height="4" />
        <rect x="310" y="92" width="10" height="150" /><path d="M308 92h14l-7-20z" /><rect x="306" y="120" width="18" height="5" /><rect x="306" y="160" width="18" height="4" />
        <path d="M96 242v-46h38v46zM96 196a19 19 0 0 1 38 0zM256 242v-46h38v46zM256 196a19 19 0 0 1 38 0z" />
        <path d="M132 242v-56h126v56z" /><path d="M140 186c0-34 26-52 55-60 29 8 55 26 55 60z" />
        <path d="M150 186a16 16 0 0 1 32 0zM208 186a16 16 0 0 1 32 0z" />
        <rect x="193" y="104" width="4" height="22" /><path d="M195 94a5 5 0 1 0 4 8 4 4 0 1 1-4-8z" />
        <rect x="0" y="240" width="390" height="10" />
      </g>
      <g fill={lit}>
        {[146, 162, 178, 204, 220, 236].map((x) => <path key={x} d={`M${x} 236v-20a5 5 0 0 1 10 0v20z`} opacity=".95" />)}
        <path d="M188 238v-28a7 7 0 0 1 14 0v28z" />
        {[104, 118, 264, 278].map((x) => <path key={x} d={`M${x} 236v-14a4 4 0 0 1 8 0v14z`} opacity=".8" />)}
        <rect x="73" y="132" width="4" height="8" rx="2" opacity=".8" /><rect x="313" y="132" width="4" height="8" rx="2" opacity=".8" />
      </g>
      {/* palms */}
      {[[28, 1], [358, -1]].map(([x, d]) => (
        <g key={x} stroke={mid} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d={`M${x} 244q${4 * d} -40 0 -74`} />
          <path d={`M${x} 170q${-18 * d} -6 ${-30 * d} 8M${x} 170q${18 * d} -8 ${30 * d} 6M${x} 170q${-8 * d} -16 ${-22 * d} -18M${x} 170q${10 * d} -16 ${24 * d} -16M${x} 170q0 -10 ${4 * d} -22`} strokeWidth="2.4" />
        </g>
      ))}
      {/* water reflection */}
      <rect x="0" y="250" width="390" height="50" fill={t.dark ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.25)'} />
      <g opacity=".35" fill={lit}>
        {[150, 172, 194, 216, 238].map((x, i) => <rect key={x} x={x} y={256 + (i % 2) * 6} width="8" height="2" rx="1" className="shimmer" style={{ animationDelay: i * .3 + 's' }} />)}
      </g>
    </svg>
  );
}

function HeroArt({ height = 330, children, fade = true }) {
  const t = T();
  const sky = useSky();
  const art = ARTS[t.art] || ARTS.svg;
  return (
    <div style={{ position: 'relative', height, overflow: 'hidden', background: `linear-gradient(180deg, ${sky.sky1}, ${sky.sky2})`, transition: 'background 1s' }}>
      {art.src && <img src={art.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: art.pos }} />}
      {art.src && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.45), rgba(0,0,0,.05) 45%, transparent)' }} />}
      {art.pattern && <div style={{ position: 'absolute', inset: 0, background: t.mesh || 'none' }} />}
      {art.pattern && <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(t.accent, .35, t.pattern), backgroundSize: 64 }} />}
      {!art.src && !art.pattern && (sky.dark || t.stars) && <Stars height={height * .6} count={60} />}
      {!art.src && !art.pattern && (
        <>
          <div style={{ position: 'absolute', left: '22%', top: height * .3, width: 30, height: 30, borderRadius: 99, boxShadow: `9px -5px 0 0 ${sky.dark ? '#F6EBC8' : '#FFF'}`, filter: `drop-shadow(0 0 12px ${sky.dark ? 'rgba(246,235,200,.6)' : 'rgba(255,255,255,.8)'})` }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}><SceneFS height={height * .62} /></div>
        </>
      )}
      {fade && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: `linear-gradient(180deg, transparent, ${t.glass ? 'rgba(0,0,0,0)' : t.bg})` }} />}
      <div style={{ position: 'absolute', inset: 0, color: (art.src || sky.dark) ? '#F6F2E8' : t.ink }}>{children}</div>
    </div>
  );
}

function PrayerTableFS() {
  const t = T();
  const { secs } = useDubaiNow();
  const st = prayerState(secs);
  const cur = st.current.id;
  const rows = [['Sunnah', [2, '–', 6, 4, 2, 6]], ['Fard', [2, '–', 4, 4, 3, 4]]];
  const cell = { font: `600 13px ${t.body}`, textAlign: 'center', padding: '5px 0' };
  return (
    <Card pad={12} style={{ padding: '10px 10px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '54px repeat(6,1fr)', position: 'relative' }}>
        <div style={{ ...cell, textAlign: 'left', color: t.ink2, fontWeight: 500 }}>Prayer</div>
        {PRAYERS.map((p) => <div key={p.id} style={{ ...cell, color: p.id === cur ? t.ink : t.ink2, background: p.id === cur ? t.soft : 'none', borderRadius: '10px 10px 0 0' }}>{p.en}</div>)}
        <div style={{ ...cell, textAlign: 'left', color: t.ink2, fontWeight: 500 }}>Time</div>
        {PRAYERS.map((p) => <div key={p.id} style={{ ...cell, font: `700 14.5px ${t.body}`, color: p.boundary ? t.ink2 : t.ink, background: p.id === cur ? t.soft : 'none', fontVariantNumeric: 'tabular-nums' }}>{p.t}</div>)}
        <div style={{ gridColumn: '1 / -1', height: 1, background: t.line, margin: '4px 0' }} />
        {rows.map(([l, v], ri) => (
          <React.Fragment key={l}>
            <div style={{ ...cell, textAlign: 'left', color: t.ink2, fontWeight: 500, fontSize: 12 }}>{l}</div>
            {v.map((x, i) => <div key={i} style={{ ...cell, fontSize: 12.5, color: ri ? t.ink : t.ink2, background: PRAYERS[i].id === cur ? t.soft : 'none', borderRadius: ri ? '0 0 10px 10px' : 0 }}>{x}</div>)}
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
}

function HomeSkies({ go, last, count }) {
  const t = T();
  const sky = useSky();
  const st = sky.st;
  const art = ARTS[t.art] || ARTS.svg;
  return (
    <div>
      <HeroArt height={560}>
        <div style={{ padding: '58px 20px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ font: `400 22px ${t.display}` }}>{st.current.en} now</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <GlassCircle icon="mosque" onClick={() => go('mosques')} dot />
              <GlassCircle icon="menu" onClick={() => go('more')} />
            </div>
          </div>
          <div style={{ font: `400 22px ${t.display}`, marginTop: 18 }}>{st.next.en} in</div>
          <div style={{ font: `300 76px/1 ${t.display}`, fontVariantNumeric: 'tabular-nums', letterSpacing: '-.01em', textShadow: '0 2px 20px rgba(0,0,0,.25)' }}>{st.countdown}</div>
          <div style={{ font: `600 15px ${t.body}`, marginTop: 10 }}>Begins at {st.next.t}</div>
          <div style={{ font: `400 13px ${t.body}`, opacity: .8 }}>{CITY} · {HIJRI}</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12, padding: '7px 12px', borderRadius: 999, background: 'rgba(255,255,255,.14)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,.18)', font: `600 12.5px ${t.body}` }}>
            <Icon name="sun" size={14} /> 24° · Clear <span style={{ opacity: .6, fontWeight: 400 }}>· Weather</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, font: `600 14px ${t.body}` }}>
            <Icon name="mosque" size={16} /> {art.src ? art.name : 'Sheikh Zayed Grand Mosque'}
          </div>
        </div>
      </HeroArt>
      <div style={{ padding: '0 14px', marginTop: -70, position: 'relative', display: 'grid', gap: 12 }}>
        <PrayerTableFS />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Btn icon="compass" onClick={() => go('qibla')}>Find the Qibla</Btn>
          <Btn icon="heart" onClick={() => go('share')}>Share & Support</Btn>
        </div>
        <ContinueCard go={go} last={last} />
        <AtharMini go={go} count={count} />
        <DailyAyah go={go} />
      </div>
    </div>
  );
}

function GlassCircle({ icon, onClick, dot }) {
  return (
    <button onClick={onClick} className="press" style={{ position: 'relative', width: 44, height: 44, borderRadius: 99, border: '1px solid rgba(255,255,255,.22)', background: 'rgba(255,255,255,.12)',
      backdropFilter: 'blur(14px)', color: 'inherit', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
      <Icon name={icon} size={20} />
      {dot && <span style={{ position: 'absolute', top: 6, right: 7, width: 8, height: 8, borderRadius: 9, background: '#EFC873' }} />}
    </button>
  );
}

// Animated glass backdrop (gradual, drifting orbs)
function GlassBackdrop() {
  const t = T();
  if (!t.glass && !t.mesh) return <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${t.bgTop}, ${t.bg} 320px)` }} />;
  return (
    <div style={{ position: 'absolute', inset: 0, background: t.mesh, overflow: 'hidden' }}>
      <div className="orb o1" style={{ background: t.accent }} />
      <div className="orb o2" style={{ background: t.sky2 }} />
      <div className="orb o3" style={{ background: t.sky1 }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(t.dark ? '#ffffff' : t.accent, t.dark ? .05 : .08, t.pattern), backgroundSize: 56 }} />
    </div>
  );
}

function TabBar2({ variant, tabs, tab, go }) {
  const t = T();
  if (variant === 'drawer') return null;
  const glassBg = { background: t.tabBg, backdropFilter: 'blur(24px) saturate(1.6)', WebkitBackdropFilter: 'blur(24px) saturate(1.6)' };
  if (variant === 'classic') {
    return (
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: 22, paddingTop: 8, ...glassBg, borderTop: `1px solid ${t.line}`, display: 'flex', zIndex: 20 }}>
        {tabs.map(([id, l, ic]) => {
          const on = tab === id;
          return (
            <button key={id} onClick={() => go(id)} style={{ flex: 1, background: 'none', border: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: on ? t.accent : t.ink2, font: `600 10.5px ${t.body}`, minHeight: 44 }}>
              <Icon name={ic} size={23} stroke={on ? 2 : 1.6} />{l}
            </button>
          );
        })}
      </div>
    );
  }
  if (variant === 'skies') {
    return (
      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 22, height: 66, borderRadius: 26, ...glassBg, border: `1px solid ${t.line}`, display: 'flex', padding: 5, zIndex: 20, boxShadow: '0 16px 30px -14px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)' }}>
        {tabs.map(([id, l, ic]) => {
          const on = tab === id;
          return (
            <button key={id} onClick={() => go(id)} style={{ flex: 1, borderRadius: 21, border: 0, cursor: 'pointer', background: on ? (t.dark ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.75)') : 'transparent',
              color: on ? t.ink : t.ink2, display: 'grid', justifyItems: 'center', alignContent: 'center', gap: 3, font: `600 10.5px ${t.body}`, transition: 'background .25s' }}>
              <Icon name={ic} size={22} stroke={on ? 2.1 : 1.7} />{l}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div style={{ position: 'absolute', left: 14, right: 14, bottom: 24, height: 64, borderRadius: 999, ...glassBg, border: `1px solid ${t.line}`, display: 'flex', alignItems: 'center', padding: '0 6px', zIndex: 20, boxShadow: '0 14px 30px -12px rgba(0,0,0,.35)' }}>
      {tabs.map(([id, l, ic]) => {
        const on = tab === id;
        return (
          <button key={id} onClick={() => go(id)} style={{ flex: on ? 1.6 : 1, height: 52, borderRadius: 999, border: 0, cursor: 'pointer', background: on ? t.soft : 'transparent', color: on ? t.accent : t.ink2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, font: `700 12.5px ${t.body}`, transition: 'flex .3s, background .3s', whiteSpace: 'nowrap' }}>
            <Icon name={ic} size={21} stroke={on ? 2 : 1.6} />{on && l}
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, { HeroArt, HomeSkies, PrayerTableFS, GlassBackdrop, TabBar2, SceneFS, GlassCircle, useSky });
