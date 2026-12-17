// Library: printed Mushaf editions, Tafsir books, Hadith books + printed (scanned) full-screen reader
function BookCover({ c = ['#0E2244', '#C9A24E'], title, w = 92, locked }) {
  const [bg, g] = c;
  return (
    <div style={{ width: w, height: w * 1.38, borderRadius: '4px 8px 8px 4px', position: 'relative', overflow: 'hidden', flex: 'none',
      background: `linear-gradient(110deg, rgba(0,0,0,.35), transparent 14%), ${bg}`, boxShadow: `inset 0 0 0 4px ${bg}, inset 0 0 0 5px ${g}, 0 12px 22px -10px rgba(0,0,0,.55)` }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: patternURI(g, .3), backgroundSize: w * .3 }} />
      <div style={{ position: 'absolute', left: '50%', top: '46%', width: w * .52, height: w * .52, transform: 'translate(-50%,-50%) rotate(45deg)', border: `1.5px solid ${g}`, background: bg }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: '46%', transform: 'translateY(-50%)', textAlign: 'center', font: `700 ${w * .15}px/1.1 'Amiri', serif`, color: g, padding: '0 10px' }}>{title}</div>
      {locked && <div style={{ position: 'absolute', right: 6, top: 6, width: 22, height: 22, borderRadius: 99, background: 'rgba(0,0,0,.45)', color: '#fff', display: 'grid', placeItems: 'center' }}><Icon name="download" size={13} /></div>}
    </div>
  );
}

function LibraryScreen({ go, edition, setEdition }) {
  const t = T();
  const [seg, setSeg] = React.useState('mushaf');
  const [open, setOpen] = React.useState(null);
  if (open && open.type === 'hadith') return <HadithBook book={open.b} back={() => setOpen(null)} />;
  if (open && open.type === 'tafsir') return <TafsirBook book={open.b} back={() => setOpen(null)} />;
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle sub="Authenticated printed Mushafs, Tafsir and Hadith — offline">Library <span style={{ font: `700 24px 'Amiri',serif`, color: t.accent }}>المكتبة</span></ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: t.dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.55)', border: `1px solid ${t.line}`, backdropFilter: 'blur(12px)' }}>
          {[['mushaf', 'Mushaf'], ['tafsir', 'Tafsir'], ['hadith', 'Hadith']].map(([id, l]) => (
            <button key={id} onClick={() => setSeg(id)} style={{ flex: 1, height: 36, borderRadius: 999, border: 0, cursor: 'pointer', font: `600 13px ${t.body}`,
              background: seg === id ? t.cardSolid : 'transparent', color: seg === id ? t.ink : t.ink2, boxShadow: seg === id ? '0 2px 6px rgba(0,0,0,.15)' : 'none' }}>{l}</button>
          ))}
        </div>

        {seg === 'mushaf' && (
          <>
            <Card pad={18} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <BookCover c={EDITIONS[edition].cover} title={EDITIONS[edition].ar} w={84} />
              <div style={{ flex: 1 }}>
                <Eyebrow style={{ color: t.accent }}>Reading edition</Eyebrow>
                <div style={{ font: `${t.displayWeight} 20px ${t.display}`, color: t.ink, marginTop: 4 }}>{EDITIONS[edition].name}</div>
                <div style={{ font: `400 12.5px/1.4 ${t.body}`, color: t.ink2, marginTop: 2 }}>{EDITIONS[edition].sub}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, font: `600 11.5px ${t.body}`, color: t.accent }}><Icon name="check" size={14} /> Verified page images · 604 pages</div>
                <Btn style={{ height: 40, marginTop: 10, fontSize: 13.5 }} icon="expand" onClick={() => go('printed', { page: 1 })}>Read full screen</Btn>
              </div>
            </Card>
            <Eyebrow style={{ padding: '4px 4px 0' }}>Printed editions · المصاحف المطبوعة</Eyebrow>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {Object.entries(EDITIONS).map(([k, e]) => (
                <button key={k} onClick={() => e.ok && setEdition(k)} className="press" style={{ border: 0, background: 'none', cursor: e.ok ? 'pointer' : 'default', display: 'grid', justifyItems: 'center', gap: 6, padding: 0 }}>
                  <div style={{ borderRadius: 10, padding: 4, boxShadow: edition === k ? `0 0 0 2px ${t.accent}` : 'none' }}><BookCover c={e.cover} title={e.ar} w={88} locked={!e.ok} /></div>
                  <span style={{ font: `600 12px ${t.body}`, color: t.ink, textAlign: 'center' }}>{e.name}</span>
                  <span style={{ font: `400 10.5px ${t.body}`, color: t.ink2, marginTop: -4 }}>{e.ok ? (edition === k ? 'Selected' : 'Downloaded') : 'Download'}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {seg === 'tafsir' && (
          <Card pad={0}>
            {TAFSIR_BOOKS.map((b, i) => (
              <div key={b.id} onClick={() => b.have && setOpen({ type: 'tafsir', b })} className="press" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 14px', borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
                <BookCover c={[['#3B2410', '#D7B26A'], ['#0E3B2E', '#CDAE63'], ['#14213F', '#C9A24E'], ['#4A1A24', '#D9B370']][i % 4]} title={b.ar.split(' ').slice(-1)[0]} w={40} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ font: `700 16px 'Amiri', serif`, color: t.ink }}>{b.ar}</div>
                  <div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{b.en} · {b.author}</div>
                </div>
                {b.have ? <Icon name="chev" size={16} style={{ color: t.ink2 }} /> :
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 999, background: t.soft, color: t.accent, font: `600 11px ${t.body}` }}><Icon name="download" size={13} />{b.size}</span>}
              </div>
            ))}
          </Card>
        )}

        {seg === 'hadith' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, borderRadius: 999, padding: '0 16px', background: t.card, border: `1px solid ${t.line}`, color: t.ink2, backdropFilter: 'blur(12px)' }}>
              <Icon name="search" size={17} /><span style={{ font: `400 14px ${t.body}` }}>Words, or e.g. Bukhari 1</span>
            </div>
            <Card pad={0}>
              {HADITH_BOOKS.map((b, i) => (
                <div key={b.id} onClick={() => setOpen({ type: 'hadith', b })} className="press" style={{ display: 'flex', alignItems: 'center', padding: '13px 16px', borderTop: i ? `1px solid ${t.line}` : 0, cursor: 'pointer' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ font: `600 15px ${t.body}`, color: t.ink }}>{b.en}</div>
                    <div style={{ font: `400 12px ${t.body}`, color: t.ink2 }}>{fmt(b.n)} hadith · {b.grade}</div>
                  </div>
                  <div style={{ font: `700 19px 'Amiri', serif`, color: t.accent }}>{b.ar}</div>
                </div>
              ))}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function HadithBook({ book, back }) {
  const t = T();
  const [fav, setFav] = React.useState({});
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={back} sub={`${book.ar} · ${fmt(book.n)} hadith`}>{book.en}</ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }} className="noscroll">
          {['All', 'Revelation', 'Faith', 'Knowledge', 'Prayer', 'Character'].map((c, i) => (
            <span key={c} style={{ flex: 'none', padding: '8px 14px', borderRadius: 999, font: `600 12.5px ${t.body}`, background: i ? t.card : t.soft, color: i ? t.ink : t.accent, border: `1px solid ${i ? t.line : 'transparent'}` }}>{c}</span>
          ))}
        </div>
        {HADITH_SAMPLE.map((h, i) => (
          <Card key={i} pad={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ padding: '4px 10px', borderRadius: 999, background: t.soft, color: t.accent, font: `700 11px ${t.body}` }}>#{i + 1} · {h.ch}</span>
              <span style={{ font: `600 11px ${t.body}`, color: '#2E9E6A', display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="check" size={13} />Sahih</span>
            </div>
            <div dir="rtl" style={{ font: `400 22px/1.9 'Amiri', serif`, color: t.ink, textAlign: 'right' }}>{h.ar}</div>
            <div style={{ font: `400 14px/1.55 ${t.body}`, color: t.ink2, marginTop: 8, textWrap: 'pretty' }}>{h.en}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
              <span style={{ font: `500 11.5px ${t.body}`, color: t.ink2 }}>{h.narr} · {h.ref}</span>
              <span style={{ display: 'flex', gap: 14, color: t.accent }}>
                <span onClick={() => setFav({ ...fav, [i]: !fav[i] })} style={{ cursor: 'pointer' }}><Icon name="bookmark" size={18} fill={fav[i] ? t.accent : 'none'} /></span>
                <Icon name="share" size={18} />
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TafsirBook({ book, back }) {
  const t = T();
  return (
    <div style={{ paddingTop: 54 }}>
      <ScreenTitle onBack={back} sub={`${book.en} · ${book.author}`}><span style={{ fontFamily: "'Amiri',serif" }}>{book.ar}</span></ScreenTitle>
      <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
        <Cartouche text="سُورَةُ الفَاتِحَةِ" color={t.accent} ink={t.ink} fill={t.soft} height={46} />
        {PAGES[0].ayahs.slice(0, 3).map(([ar], i) => (
          <Card key={i} pad={18}>
            <div dir="rtl" style={{ font: `400 23px/2 'Amiri Quran','Amiri',serif`, color: t.ink, textAlign: 'center', padding: 12, borderRadius: 14, background: t.soft }}>{ar} <AyahMarker n={i + 1} color={t.accent} size={24} /></div>
            <div style={{ font: `400 14.5px/1.65 ${t.body}`, color: t.ink2, marginTop: 12, textWrap: 'pretty' }}>{TAFSIR_SAMPLE[i + 1]}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── Printed Mushaf full-screen reader (scanned authenticated pages) ──
function PrintedReader({ go, startPage = 1, edition, pageColor, setPageColor, frameStyle, setLast }) {
  const t = T();
  const ed = EDITIONS[edition] || EDITIONS.madani;
  const pages = ed.pages;
  const [i, setI] = React.useState(Math.max(0, pages.indexOf(startPage)));
  const [chrome, setChrome] = React.useState(true);
  const [spread, setSpread] = React.useState(false);
  const [anim, setAnim] = React.useState('');
  const [sheet, setSheet] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const p = pages[i] || 1;
  const meta = PAGE_META[p] || PAGE_META[1];
  const pc = PAGE_COLORS[pageColor];
  const dark = pageColor === 'night' || pageColor === 'dusk';
  const gold = pc.frame;
  React.useEffect(() => { if (edition === 'madani') setLast({ page: p }); }, [p]);
  const turn = (d) => { const n = i + d; if (n < 0 || n >= pages.length) return; setAnim(d > 0 ? 'turnL' : 'turnR'); setTimeout(() => { setI(n); setAnim(''); }, 220); };
  const src = (n) => `assets/mushaf/${ed.dir}/${String(n).padStart(3, '0')}.png`;
  const touch = React.useRef(0);
  const ui = { color: dark ? '#EDE5D2' : '#3B2C12', sub: dark ? 'rgba(237,229,210,.6)' : 'rgba(59,44,18,.6)', bar: dark ? 'rgba(18,18,22,.6)' : 'rgba(255,250,238,.6)', line: dark ? 'rgba(255,255,255,.12)' : 'rgba(120,90,30,.2)' };
  const imgFilter = dark ? 'invert(1) sepia(.25) brightness(.95)' : pageColor === 'sepia' ? 'sepia(.6) contrast(1.05)' : 'none';
  const Page = ({ n }) => (
    <div style={{ position: 'relative', flex: 1, height: '100%', padding: frameStyle === 'minimal' ? 6 : 14 }}>
      {frameStyle !== 'minimal' && (
        <div style={{ position: 'absolute', inset: 4, border: `2px solid ${gold}`, borderRadius: 3, pointerEvents: 'none', boxShadow: `inset 0 0 0 4px ${pc.bg}, inset 0 0 0 5px ${gold}` }}>
          {frameStyle === 'ornate' && <div style={{ position: 'absolute', inset: 6, backgroundImage: patternURI(gold, .35), backgroundSize: 26, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', padding: 6 }} />}
          {[[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].map(([r, b, rot]) => (
            <div key={rot} style={{ position: 'absolute', [r ? 'right' : 'left']: -3, [b ? 'bottom' : 'top']: -3 }}><Corner color={gold} rot={rot} size={28} /></div>
          ))}
        </div>
      )}
      <img src={src(n)} alt={`Mushaf page ${n}`} style={{ position: 'absolute', inset: frameStyle === 'ornate' ? 22 : frameStyle === 'classic' ? 16 : 6, width: `calc(100% - ${(frameStyle === 'ornate' ? 22 : frameStyle === 'classic' ? 16 : 6) * 2}px)`, height: `calc(100% - ${(frameStyle === 'ornate' ? 22 : frameStyle === 'classic' ? 16 : 6) * 2}px)`, objectFit: 'contain', filter: imgFilter, transition: 'filter .4s' }} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, background: pc.bg, transition: 'background .4s', overflow: 'hidden' }}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) turn(dx > 0 ? 1 : -1); }}>
      <div onClick={() => setChrome(!chrome)} className={anim} style={{ position: 'absolute', left: 0, right: 0, top: chrome ? 108 : 46, bottom: chrome ? 92 : 22, display: 'flex', flexDirection: 'row-reverse', transition: 'top .3s, bottom .3s', cursor: 'pointer' }}>
        <Page n={p} />
        {spread && pages[i + 1] && <Page n={pages[i + 1]} />}
      </div>

      {/* glass top bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 50, zIndex: 5, background: ui.bar, backdropFilter: 'blur(22px) saturate(1.5)', WebkitBackdropFilter: 'blur(22px) saturate(1.5)', borderBottom: `1px solid ${ui.line}`, transform: chrome ? 'none' : 'translateY(-110%)', transition: 'transform .3s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 10px' }}>
          <button onClick={() => go('library')} style={rbtn(ui)}><Icon name="back" size={20} /></button>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ font: `700 18px 'Amiri', serif`, color: ui.color, lineHeight: 1.1 }}>{meta[0]} · الجزء {arNum(meta[2])}</div>
            <div style={{ font: `500 11px ${t.body}`, color: ui.sub }}>{ed.name} · page {p} of 604</div>
          </div>
          <button onClick={() => setSheet(true)} style={rbtn(ui)}><Icon name="type" size={19} /></button>
        </div>
      </div>

      {/* glass bottom bar */}
      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 22, zIndex: 5, height: 58, borderRadius: 999, background: ui.bar, backdropFilter: 'blur(22px) saturate(1.5)', WebkitBackdropFilter: 'blur(22px) saturate(1.5)', border: `1px solid ${ui.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', transform: chrome ? 'none' : 'translateY(160%)', transition: 'transform .3s' }}>
        <button onClick={() => turn(1)} style={{ ...rbtn(ui), opacity: i >= pages.length - 1 ? .3 : 1 }}><Icon name="next" size={20} /></button>
        <button onClick={() => setSpread(!spread)} style={{ ...rbtn(ui), background: spread ? gold : 'transparent', color: spread ? '#111' : ui.color }} title="Two-page spread"><Icon name="layers" size={18} /></button>
        <button onClick={() => setPlaying(!playing)} className="press" style={{ height: 42, padding: '0 18px', borderRadius: 999, border: 0, background: gold, color: dark ? '#111' : '#FFF8E8', display: 'flex', alignItems: 'center', gap: 7, font: `700 13.5px ${t.body}`, cursor: 'pointer' }}>
          <Icon name={playing ? 'pause' : 'play'} size={16} fill={playing ? 'none' : 'currentColor'} />{playing ? 'Al-Afasy' : 'Listen'}
        </button>
        <button onClick={() => go('reader', { page: p })} style={rbtn(ui)} title="Switch to text mode"><Icon name="book" size={18} /></button>
        <button onClick={() => turn(-1)} style={{ ...rbtn(ui), opacity: i <= 0 ? .3 : 1 }}><Icon name="prev" size={20} /></button>
      </div>

      {/* page scrubber */}
      {chrome && pages.length > 1 && (
        <div style={{ position: 'absolute', left: 30, right: 30, bottom: 88, zIndex: 4, display: 'flex', gap: 4, direction: 'rtl' }}>
          {pages.map((n, k) => <span key={n} onClick={() => setI(k)} style={{ flex: 1, height: 4, borderRadius: 4, background: k === i ? gold : ui.line, cursor: 'pointer' }} />)}
        </div>
      )}

      {sheet && (
        <div onClick={() => setSheet(false)} style={{ position: 'absolute', inset: 0, zIndex: 9, background: 'rgba(0,0,0,.3)' }}>
          <div onClick={(e) => e.stopPropagation()} className="sheetin" style={{ position: 'absolute', left: 10, right: 10, bottom: 20, borderRadius: 28, background: dark ? 'rgba(24,24,28,.8)' : 'rgba(255,251,241,.8)', backdropFilter: 'blur(24px)', border: `1px solid ${ui.line}`, padding: 20 }}>
            <div style={{ font: `700 17px ${t.body}`, color: ui.color, marginBottom: 14 }}>Page colour</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              {Object.entries(PAGE_COLORS).map(([k, c]) => (
                <button key={k} onClick={() => setPageColor(k)} style={{ display: 'grid', justifyItems: 'center', gap: 6, background: 'none', border: 0, cursor: 'pointer' }}>
                  <span style={{ width: 42, height: 42, borderRadius: 99, background: c.bg, border: `1px solid ${ui.line}`, display: 'grid', placeItems: 'center', color: c.frame, boxShadow: pageColor === k ? `0 0 0 3px ${gold}` : 'none' }}>{k === 'night' ? <Icon name="moon" size={16} /> : <span style={{ font: `700 14px 'Amiri',serif`, color: c.ink }}>ب</span>}</span>
                  <span style={{ font: `500 11px ${t.body}`, color: ui.sub }}>{c.name}</span>
                </button>
              ))}
            </div>
            <div style={{ font: `700 17px ${t.body}`, color: ui.color, margin: '18px 0 10px' }}>Edition</div>
            <div style={{ font: `400 13.5px ${t.body}`, color: ui.sub }}>{ed.name} — {ed.sub}. Change it in Library → Mushaf.</div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { LibraryScreen, PrintedReader, BookCover, HadithBook, TafsirBook });
