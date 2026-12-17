// Golden Mushaf reader — framed page, cartouche headers, rosette markers,
// ayah actions sheet, audio mini-player, page/translation modes, page colours.
function MushafReader({ go, startPage, pageColor, setPageColor, bookmarks, toggleBookmark, setLast, nav, frameStyle }) {
  const t = T();
  const idx0 = Math.max(0, PAGES.findIndex((p) => p.page === startPage));
  const [idx, setIdx] = React.useState(idx0);
  const [chrome, setChrome] = React.useState(true);
  const [sel, setSel] = React.useState(null);
  const [mode, setMode] = React.useState('mushaf');
  const [playing, setPlaying] = React.useState(null);
  const [sheet, setSheet] = React.useState(null); // 'tafsir' | 'display'
  const [size, setSize] = React.useState(25);
  const [anim, setAnim] = React.useState('');
  const pg = PAGES[idx];
  const pc = PAGE_COLORS[pageColor];
  const dark = pageColor === 'night' || pageColor === 'dusk';
  const gold = pc.frame;

  React.useEffect(() => { setLast({ page: pg.page }); }, [idx]);
  React.useEffect(() => {
    if (playing == null) return;
    const id = setTimeout(() => {
      if (playing < pg.ayahs.length - 1) setPlaying(playing + 1); else setPlaying(null);
    }, 3200);
    return () => clearTimeout(id);
  }, [playing, idx]);

  const turn = (d) => {
    const n = idx + d; if (n < 0 || n >= PAGES.length) return;
    setAnim(d > 0 ? 'turnL' : 'turnR'); setSel(null); setPlaying(null);
    setTimeout(() => { setIdx(n); setAnim(''); }, 220);
  };
  const touch = React.useRef(null);
  const key = (i) => `${pg.sn}:${i + 1}:${pg.page}`;
  const ui = { color: dark ? '#E9E1CF' : '#3B2C12', sub: dark ? 'rgba(233,225,207,.6)' : 'rgba(59,44,18,.6)', bar: dark ? 'rgba(20,20,20,.86)' : 'rgba(255,251,240,.9)', line: dark ? 'rgba(255,255,255,.1)' : 'rgba(120,90,30,.18)' };

  const frameInset = frameStyle === 'minimal' ? 10 : 14;

  return (
    <div style={{ position: 'absolute', inset: 0, background: pc.bg, color: pc.ink, overflow: 'hidden', transition: 'background .4s' }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) turn(dx > 0 ? 1 : -1); }}>

      {/* top bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5, paddingTop: 50, transform: chrome ? 'none' : 'translateY(-110%)', transition: 'transform .3s',
        background: ui.bar, backdropFilter: 'blur(16px)', borderBottom: `1px solid ${ui.line}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 10px' }}>
          <button onClick={() => go(nav === 'drawer' ? 'more' : 'quran')} style={rbtn(ui)}><Icon name={nav === 'drawer' ? 'menu' : 'back'} size={20} /></button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ font: `700 19px 'Amiri', serif`, color: ui.color, lineHeight: 1.1 }}>{pg.surah}</div>
            <div style={{ font: `500 11.5px ${t.body}`, color: ui.sub }}>{pg.surahEn} · Juz {pg.juz} · Page {pg.page}</div>
          </div>
          <button onClick={() => setSheet('display')} style={rbtn(ui)}><Icon name="type" size={19} /></button>
        </div>
        <div style={{ display: 'flex', margin: '0 16px 10px', padding: 3, borderRadius: 999, background: dark ? 'rgba(255,255,255,.07)' : 'rgba(120,90,30,.08)' }}>
          {[['mushaf', 'Mushaf'], ['translation', 'Translation']].map(([id, l]) => (
            <button key={id} onClick={() => setMode(id)} style={{ flex: 1, height: 30, border: 0, borderRadius: 999, cursor: 'pointer', font: `600 12.5px ${t.body}`,
              background: mode === id ? (dark ? '#2A2A2A' : '#FFFDF6') : 'transparent', color: mode === id ? gold : ui.sub }}>{l}</button>
          ))}
        </div>
      </div>

      {/* page */}
      <div className={'mushaf-scroll ' + anim} onClick={() => { if (sel != null) setSel(null); else setChrome(!chrome); }}
        style={{ position: 'absolute', inset: 0, overflowY: 'auto', padding: `${chrome ? 150 : 58}px 12px ${playing != null ? 170 : 110}px`, transition: 'padding .3s' }}>
        {mode === 'mushaf' ? (
          <div style={{ position: 'relative', padding: frameStyle === 'minimal' ? '22px 18px 30px' : '30px 24px 36px', minHeight: 560 }}>
            {/* golden frame */}
            {frameStyle !== 'minimal' && (
              <div style={{ position: 'absolute', inset: 0, border: `1.5px solid ${gold}`, borderRadius: 4, pointerEvents: 'none' }}>
                <div style={{ position: 'absolute', inset: 4, border: `1px solid ${gold}`, opacity: .55, borderRadius: 2 }} />
                <div style={{ position: 'absolute', inset: 8, backgroundImage: patternURI(gold, dark ? .08 : .1), backgroundSize: 44, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', padding: 7, opacity: frameStyle === 'ornate' ? 1 : 0 }} />
              </div>
            )}
            {frameStyle === 'minimal'
              ? <div style={{ position: 'absolute', left: 18, right: 18, top: 0, height: 1, background: gold, opacity: .5 }} />
              : [[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].map(([r, b, rot]) => (
                <div key={rot} style={{ position: 'absolute', [r ? 'right' : 'left']: -2, [b ? 'bottom' : 'top']: -2 }}><Corner color={gold} rot={rot} size={34} /></div>
              ))}

            <Cartouche text={pg.header} color={gold} ink={pc.ink} fill={dark ? 'rgba(255,255,255,.03)' : 'rgba(176,131,47,.07)'} height={48} />
            {pg.basmala && <div dir="rtl" style={{ textAlign: 'center', font: `400 ${size * .92}px/2 'Amiri Quran', 'Amiri', serif`, margin: '2px 0 4px' }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>}
            <div dir="rtl" style={{ font: `400 ${size}px/2.15 'Amiri Quran', 'Amiri', serif`, textAlign: pg.centered ? 'center' : 'justify', textAlignLast: 'center', wordSpacing: 1 }}>
              {pg.ayahs.map(([ar], i) => {
                const on = sel === i, pl = playing === i, bm = bookmarks.includes(key(i));
                return (
                  <React.Fragment key={i}>
                    <span onClick={(e) => { e.stopPropagation(); setSel(on ? null : i); }} style={{ cursor: 'pointer', borderRadius: 6, padding: '2px 0', transition: 'background .25s',
                      background: on ? (dark ? 'rgba(201,165,90,.22)' : 'rgba(176,131,47,.17)') : pl ? (dark ? 'rgba(201,165,90,.14)' : 'rgba(176,131,47,.11)') : 'transparent',
                      boxShadow: bm ? `inset 0 -2px 0 ${gold}` : 'none', WebkitBoxDecorationBreak: 'clone' }}>{ar}</span>
                    <AyahMarker n={i + 1} color={gold} size={size * 1.12} />{' '}
                  </React.Fragment>
                );
              })}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, display: 'flex', justifyContent: 'center' }}>
              <span style={{ font: `700 15px 'Amiri', serif`, color: gold, padding: '0 14px', background: pc.bg }}>{arNum(pg.page)}</span>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 2 }}>
            <Cartouche text={pg.header} color={gold} ink={pc.ink} fill="transparent" height={44} />
            {pg.ayahs.map(([ar, en], i) => (
              <div key={i} onClick={(e) => { e.stopPropagation(); setSel(i); }} style={{ padding: '16px 8px', borderBottom: `1px solid ${ui.line}`, background: playing === i ? (dark ? 'rgba(201,165,90,.1)' : 'rgba(176,131,47,.08)') : 'transparent', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ font: `700 11.5px ${t.body}`, color: gold, letterSpacing: '.06em' }}>{pg.sn}:{i + 1}</span>
                  {bookmarks.includes(key(i)) && <Icon name="bookmark" size={15} fill={gold} style={{ color: gold }} />}
                </div>
                <div dir="rtl" style={{ font: `400 ${size}px/2 'Amiri Quran','Amiri',serif`, textAlign: 'right' }}>{ar} <AyahMarker n={i + 1} color={gold} size={size} /></div>
                <div style={{ font: `400 15px/1.55 ${t.body}`, color: ui.sub, marginTop: 6, textWrap: 'pretty' }}>{en}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* page arrows */}
      {chrome && sel == null && (
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: playing != null ? 118 : 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 4 }}>
          <button onClick={() => turn(1)} disabled={idx === PAGES.length - 1} style={{ ...rbtn(ui), opacity: idx === PAGES.length - 1 ? .35 : 1 }}><Icon name="next" size={20} /></button>
          <button onClick={() => setPlaying(playing == null ? 0 : null)} className="press" style={{ height: 46, padding: '0 20px', borderRadius: 999, border: 0, cursor: 'pointer', background: gold, color: dark ? '#111' : '#FFF8E8',
            display: 'flex', alignItems: 'center', gap: 8, font: `700 14px ${t.body}`, boxShadow: '0 10px 22px -10px rgba(0,0,0,.45)' }}>
            <Icon name={playing != null ? 'pause' : 'play'} size={17} fill={playing != null ? 'none' : 'currentColor'} />{playing != null ? 'Pause' : 'Listen'}
          </button>
          <button onClick={() => turn(-1)} disabled={idx === 0} style={{ ...rbtn(ui), opacity: idx === 0 ? .35 : 1 }}><Icon name="prev" size={20} /></button>
        </div>
      )}

      {/* mini player */}
      {playing != null && (
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 28, zIndex: 6, borderRadius: 22, background: ui.bar, backdropFilter: 'blur(18px)', border: `1px solid ${ui.line}`, padding: '12px 14px', boxShadow: '0 14px 30px -14px rgba(0,0,0,.4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: gold, display: 'grid', placeItems: 'center', color: dark ? '#111' : '#fff', font: `700 16px 'Amiri', serif` }}>{arNum(playing + 1)}</div>
            <div style={{ flex: 1 }}>
              <div style={{ font: `600 14px ${t.body}`, color: ui.color }}>{pg.surahEn} · Ayah {playing + 1}</div>
              <div style={{ font: `400 12px ${t.body}`, color: ui.sub }}>Mishary Rashid Alafasy</div>
            </div>
            <button onClick={() => setPlaying(null)} style={rbtn(ui)}><Icon name="pause" size={18} /></button>
          </div>
          <div style={{ height: 3, borderRadius: 3, background: ui.line, marginTop: 10, overflow: 'hidden' }}>
            <div key={playing} className="audiobar" style={{ height: '100%', background: gold }} />
          </div>
        </div>
      )}

      {/* ayah action sheet */}
      {sel != null && !sheet && (
        <div style={{ position: 'absolute', left: 10, right: 10, bottom: 28, zIndex: 7, borderRadius: 24, background: ui.bar, backdropFilter: 'blur(20px)', border: `1px solid ${ui.line}`, padding: 14, boxShadow: '0 20px 40px -16px rgba(0,0,0,.45)' }} className="sheetin">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ font: `700 14px ${t.body}`, color: ui.color }}>{pg.surahEn} {pg.sn}:{sel + 1}</span>
            <button onClick={() => setSel(null)} style={{ ...rbtn(ui), width: 32, height: 32 }}><Icon name="close" size={16} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 6 }}>
            {[
              ['play', 'Play', () => { setPlaying(sel); setSel(null); }],
              ['bookmark', bookmarks.includes(key(sel)) ? 'Saved' : 'Bookmark', () => toggleBookmark(key(sel))],
              ['book', 'Tafsir', () => setSheet('tafsir')],
              ['copy', 'Copy', () => {}],
              ['share', 'Share', () => {}],
            ].map(([ic, l, fn]) => (
              <button key={l} onClick={fn} className="press" style={{ border: 0, background: dark ? 'rgba(255,255,255,.06)' : 'rgba(176,131,47,.09)', borderRadius: 16, padding: '12px 0 9px', cursor: 'pointer', color: gold, display: 'grid', justifyItems: 'center', gap: 5 }}>
                <Icon name={ic} size={20} fill={ic === 'bookmark' && bookmarks.includes(key(sel)) ? gold : 'none'} />
                <span style={{ font: `600 11px ${t.body}`, color: ui.color }}>{l}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* sheets */}
      {sheet && (
        <div onClick={() => setSheet(null)} style={{ position: 'absolute', inset: 0, zIndex: 9, background: 'rgba(0,0,0,.35)' }}>
          <div onClick={(e) => e.stopPropagation()} className="sheetin" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, borderRadius: '26px 26px 0 0', background: dark ? '#161616' : '#FFFBF1', padding: '10px 20px 36px', maxHeight: '70%', overflowY: 'auto' }}>
            <div style={{ width: 40, height: 5, borderRadius: 9, background: ui.line, margin: '0 auto 16px' }} />
            {sheet === 'tafsir' && sel != null && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div style={{ font: `700 18px ${t.body}`, color: ui.color }}>Tafsir · {pg.sn}:{sel + 1}</div>
                  <div style={{ font: `600 12px ${t.body}`, color: gold }}>Al-Muyassar ▾</div>
                </div>
                <div dir="rtl" style={{ font: `400 22px/2 'Amiri Quran','Amiri',serif`, color: ui.color, margin: '14px 0', padding: 14, borderRadius: 14, background: dark ? 'rgba(255,255,255,.04)' : 'rgba(176,131,47,.07)', textAlign: 'center' }}>{pg.ayahs[sel][0]}</div>
                <div style={{ font: `400 15px/1.65 ${t.body}`, color: ui.sub }}>{pg.ayahs[sel][1]}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                  {['Al-Muyassar', 'Ibn Kathir', 'Al-Jalalayn', 'Al-Saʿdi'].map((b, i) => (
                    <span key={b} style={{ padding: '7px 12px', borderRadius: 999, font: `600 12px ${t.body}`, border: `1px solid ${i ? ui.line : gold}`, color: i ? ui.sub : gold }}>{b}</span>
                  ))}
                </div>
              </>
            )}
            {sheet === 'display' && (
              <>
                <div style={{ font: `700 18px ${t.body}`, color: ui.color, marginBottom: 16 }}>Page display</div>
                <div style={{ font: `600 12px ${t.body}`, color: ui.sub, marginBottom: 10, letterSpacing: '.08em', textTransform: 'uppercase' }}>Page colour</div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 22 }}>
                  {Object.entries(PAGE_COLORS).map(([k, c]) => (
                    <button key={k} onClick={() => setPageColor(k)} style={{ display: 'grid', justifyItems: 'center', gap: 6, background: 'none', border: 0, cursor: 'pointer' }}>
                      <span style={{ width: 40, height: 40, borderRadius: 99, background: c.bg, border: `1px solid ${ui.line}`, display: 'grid', placeItems: 'center', color: c.frame,
                        boxShadow: pageColor === k ? `0 0 0 2px ${dark ? '#161616' : '#FFFBF1'}, 0 0 0 4px ${gold}` : 'none' }}>{k === 'night' ? <Icon name="moon" size={16} /> : <span style={{ font: `700 13px 'Amiri',serif`, color: c.ink }}>ب</span>}</span>
                      <span style={{ font: `500 11px ${t.body}`, color: ui.sub }}>{c.name}</span>
                    </button>
                  ))}
                </div>
                <div style={{ font: `600 12px ${t.body}`, color: ui.sub, marginBottom: 10, letterSpacing: '.08em', textTransform: 'uppercase' }}>Text size</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ font: `400 16px 'Amiri',serif`, color: ui.color }}>ا</span>
                  <input type="range" min="20" max="34" value={size} onChange={(e) => setSize(+e.target.value)} style={{ flex: 1, accentColor: gold }} />
                  <span style={{ font: `400 28px 'Amiri',serif`, color: ui.color }}>ا</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function rbtn(ui) {
  return { width: 40, height: 40, borderRadius: 99, border: `1px solid ${ui.line}`, background: 'transparent', color: ui.color, display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' };
}

Object.assign(window, { MushafReader });
