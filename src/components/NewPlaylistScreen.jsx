import { coverBg } from '../lib/art.js';

export default function NewPlaylistScreen({ v }) {
  const first = v.npFirstSong;
  const coverSquare = first ? coverBg(first) : { background: '#0E0E0F' };
  return (
    <section className="a-screen" aria-label="New playlist" style={{ position: 'absolute', left: 0, top: 0, width: '1194px', height: '834px' }}>

      {/* Left column — live spine + cover preview and style controls */}
      <div style={{ position: 'absolute', left: '48px', top: '84px', width: '440px', height: '726px' }}>
        <div className="a-up" aria-hidden="true" style={{ position: 'relative', height: '268px' }}>
          <div style={{ position: 'absolute', left: 0, top: '255px', width: '440px', height: '1px', background: 'linear-gradient(90deg, transparent, #2C2C2E 15%, #2C2C2E 85%, transparent)' }} />
          <div style={{ position: 'absolute', left: 0, top: '14px', width: '440px', height: '240px', display: 'flex', justifyContent: 'center', gap: '16px', transform: `translateX(${v.npShift}px)`, transition: 'transform .9s cubic-bezier(.2,.85,.25,1)' }}>
            {/* Spine */}
            <div style={{ position: 'relative', flexShrink: 0, width: v.npSpineW + 'px', height: '240px', boxSizing: 'border-box', padding: '14px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', background: v.npHex, color: v.npInk, boxShadow: v.npEdge, transition: 'width .45s cubic-bezier(.34,1.4,.5,1), background .5s, color .5s' }}>
              <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
              <span style={{ position: 'relative', writingMode: 'vertical-rl', maxHeight: '192px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', lineHeight: '1.05', fontFamily: v.npFont, fontWeight: v.npFontW, fontSize: v.npFs + 'px', letterSpacing: v.npTrack, textTransform: v.npCase, transition: 'font-size .4s' }}>{v.npTitle}</span>
              <svg className="ic" width="10" height="10" viewBox="0 0 24 24" style={{ position: 'absolute', left: '50%', bottom: '12px', marginLeft: '-5px', opacity: .7, strokeWidth: 2.4 }}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /></svg>
            </div>
            {/* Cover + vinyl */}
            <div style={{ position: 'relative', flexShrink: 0, width: '240px', height: '240px' }}>
              <span className="vinyl-tex" style={{ position: 'absolute', left: '8px', top: '8px', width: '224px', height: '224px', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(255,255,255,.14)', transform: `translateX(${v.npVinylX}px) rotate(${v.npVinylR}deg)`, transition: 'transform 1s cubic-bezier(.2,.85,.25,1)' }}>
                <span style={{ position: 'absolute', left: '77px', top: '77px', width: '70px', height: '70px', borderRadius: '50%', ...coverBg(first) }} />
                <span style={{ position: 'absolute', left: '109px', top: '109px', width: '6px', height: '6px', borderRadius: '50%', background: '#000000' }} />
              </span>
              <span style={{ position: 'absolute', left: 0, top: 0, width: '240px', height: '240px', overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)', ...coverSquare }}>
                {v.hasSongs && !(first && first.cover) && <>
                  <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
                  <span style={{ position: 'absolute', left: '13px', top: '12px', fontSize: '8.5px', fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: v.npCoverInk }}>{v.npCoverArtist}</span>
                </>}
              </span>
              {v.noSongs && (
                <span style={{ position: 'absolute', left: 0, top: 0, width: '240px', height: '240px', boxSizing: 'border-box', border: '1.5px dashed #3A3A3C', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#636366' }}>
                  <svg className="ic" width="28" height="28" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Side color */}
        <div className="a-up" style={{ marginTop: '20px', animationDelay: '.08s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}><span id="np-color-label">SIDE COLOR</span><span style={{ color: '#F2F2F2' }}>{v.npColorName}</span></div>
          <div role="group" aria-labelledby="np-color-label" style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(10,minmax(0,1fr))' }}>
            {v.swatches.map((sw, i) => (
              <button key={i} className="btn" onClick={sw.pick} aria-label={sw.name} aria-pressed={sw.pressed} style={{ height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: sw.hex, color: sw.ink, boxShadow: sw.ring, transform: `scale(${sw.scale})`, transition: 'transform .35s cubic-bezier(.34,1.6,.5,1), box-shadow .3s' }}>
                  {sw.on && <svg className="ic a-pop" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 3 }}><path d="m5 12.5 4.5 4.5L19 7" /></svg>}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Title font */}
        <div className="a-up" style={{ marginTop: '20px', animationDelay: '.12s' }}>
          <div id="np-font-label" style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE FONT</div>
          <div role="group" aria-labelledby="np-font-label" style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '6px' }}>
            {v.fontChips.map((fc, i) => (
              <button key={i} className="btn press" onClick={fc.pick} aria-pressed={fc.pressed} style={{ height: '46px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 12px', background: fc.bg, color: fc.color, boxShadow: fc.ring }}>
                <span aria-hidden="true" style={{ fontFamily: fc.css, fontWeight: fc.weight, fontSize: '20px', lineHeight: 1 }}>Aa</span>
                <span style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.04em' }}>{fc.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Size + thickness */}
        <div className="a-up" style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '24px', animationDelay: '.16s' }}>
          <div>
            <div id="np-size-label" style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE SIZE</div>
            <div role="group" aria-labelledby="np-size-label" style={{ position: 'relative', marginTop: '8px', height: '44px', borderRadius: '11px', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05)', padding: '3px', boxSizing: 'border-box', display: 'flex' }}>
              <span aria-hidden="true" style={{ position: 'absolute', left: '3px', top: '3px', width: 'calc((100% - 6px) / 3)', height: '38px', borderRadius: '8px', background: '#3A3A3C', boxShadow: '0 1px 2px rgba(0,0,0,.5)', transform: `translateX(${v.sizeX})`, transition: 'transform .45s cubic-bezier(.34,1.4,.5,1)' }} />
              {v.sizeOpts.map((so, i) => (
                <button key={i} className="btn" onClick={so.pick} aria-pressed={so.pressed} aria-label={so.aria} style={{ position: 'relative', flex: 1, height: '38px', textAlign: 'center', fontSize: '13px', fontWeight: so.weight, color: '#F2F2F2' }}>{so.label}</button>
              ))}
            </div>
          </div>
          <label style={{ display: 'block' }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}><span>THICKNESS</span><span style={{ color: '#F2F2F2', fontVariantNumeric: 'tabular-nums' }}>{v.draftThick}</span></span>
            <input className="range" type="range" min="36" max="110" step="2" value={v.draftThick} onChange={v.onThick} style={{ marginTop: '28px', width: '100%', background: v.thickTrack }} />
          </label>
        </div>
      </div>

      {/* Right column — details + songs */}
      <div style={{ position: 'absolute', left: '536px', top: '84px', width: '610px', height: '726px', display: 'flex', flexDirection: 'column' }}>
        <label className="a-up" style={{ display: 'block' }}>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE</span>
          <input className="field field-line" type="text" value={v.draftTitle} onChange={v.onTitle} placeholder="Untitled playlist" autoComplete="off" style={{ marginTop: '6px', width: '100%', height: '60px', boxSizing: 'border-box', border: 0, borderBottom: '1px solid #2C2C2E', background: 'transparent', padding: 0, fontFamily: v.draftFontCss, fontWeight: v.draftFontW, fontSize: '40px', letterSpacing: v.draftTrack, textTransform: v.draftCase, color: '#F2F2F2', transition: 'border-color .3s' }} />
        </label>
        <label className="a-up" style={{ marginTop: '18px', display: 'block', animationDelay: '.03s' }}>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>CREATOR</span>
          <input className="field field-line" type="text" value={v.draftCreator} onChange={v.onCreator} placeholder="Your name" autoComplete="off" style={{ marginTop: '6px', width: '100%', height: '42px', boxSizing: 'border-box', border: 0, borderBottom: '1px solid #2C2C2E', background: 'transparent', padding: 0, fontFamily: 'inherit', fontWeight: 500, fontSize: '18px', color: '#F2F2F2', transition: 'border-color .3s' }} />
        </label>
        <label className="a-up" style={{ marginTop: '18px', display: 'block', animationDelay: '.04s' }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}><span>PASSCODE</span><span style={{ color: '#636366' }}>TO DELETE LATER · DEFAULT 000000</span></span>
          <input className="field field-line" type="text" inputMode="numeric" value={v.draftPasscode} onChange={v.onPasscode} placeholder="000000" autoComplete="off" style={{ marginTop: '6px', width: '100%', height: '42px', boxSizing: 'border-box', border: 0, borderBottom: '1px solid #2C2C2E', background: 'transparent', padding: 0, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 600, fontSize: '18px', letterSpacing: '.35em', color: '#F2F2F2', transition: 'border-color .3s' }} />
        </label>
        <label className="a-up" style={{ marginTop: '18px', display: 'block', animationDelay: '.05s' }}>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>DESCRIPTION</span>
          <textarea className="field field-box" rows="2" value={v.draftDesc} onChange={v.onDesc} placeholder="What is this playlist about?" style={{ marginTop: '8px', width: '100%', height: '64px', boxSizing: 'border-box', border: 0, borderRadius: '10px', background: '#1C1C1E', padding: '12px 14px', fontFamily: 'inherit', fontSize: '15px', lineHeight: '1.4', color: '#F2F2F2', resize: 'none', transition: 'box-shadow .3s' }} />
        </label>
        <div className="a-up" style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', animationDelay: '.1s' }}>
          <span style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>SONGS</span>
          <span style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.06em', color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{v.draftMeta}</span>
        </div>

        {/* Search */}
        <div className="a-up" style={{ position: 'relative', marginTop: '10px', zIndex: 5, animationDelay: '.14s' }}>
          <div style={{ height: '46px', borderRadius: '10px', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05)', display: 'flex', alignItems: 'center', padding: '0 5px 0 0' }}>
            <label style={{ flex: 1, minWidth: 0, height: '46px', display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '14px', color: '#8E8E93' }}>
              <svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <span className="sr">Search songs</span>
              <input className="field" type="text" value={v.query} onChange={v.onQuery} placeholder="Search Spotify for songs or artists" autoComplete="off" style={{ flex: 1, minWidth: 0, height: '44px', border: 0, background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: '15px', color: '#F2F2F2' }} />
            </label>
            {v.hasQuery && (
              <button className="btn press a-pop" onClick={v.clearQuery} aria-label="Clear search" style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8E8E93' }}><svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2 }}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
            )}
          </div>
          {v.hasQuery && (
            <div className="a-popover scroll-y" style={{ position: 'absolute', left: 0, right: 0, top: '52px', maxHeight: '330px', overflowY: 'auto', boxSizing: 'border-box', padding: '6px', borderRadius: '14px', background: '#1C1C1E', boxShadow: '0 24px 50px -10px rgba(0,0,0,.85), 0 0 0 1px #2C2C2E' }}>
              {v.results.map((res) => (
                <button key={res.id} className="btn hov" onClick={res.add} aria-label={res.aria} style={{ width: '100%', height: '52px', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 10px', boxSizing: 'border-box', borderRadius: '8px' }}>
                  <span aria-hidden="true" style={{ position: 'relative', width: '36px', height: '36px', borderRadius: '2px', overflow: 'hidden', flexShrink: 0, ...coverBg(res.song) }}>
                    {!(res.song && res.song.cover) && <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />}
                  </span>
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{res.title}</span>
                    <span style={{ fontSize: '12px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{res.artist}</span>
                  </span>
                  <span style={{ fontSize: '12px', color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{res.dur}</span>
                  <span aria-hidden="true" style={{ width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: res.iconBg, color: res.iconInk, transition: 'background .3s' }}>
                    {res.added
                      ? <svg className="ic a-pop" width="15" height="15" viewBox="0 0 24 24" style={{ strokeWidth: 2.6 }}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
                      : <svg className="ic" width="15" height="15" viewBox="0 0 24 24" style={{ strokeWidth: 2.4 }}><path d="M12 5v14" /><path d="M5 12h14" /></svg>}
                  </span>
                </button>
              ))}
              {v.searching && <div style={{ padding: '18px 12px', fontSize: '14px', color: '#8E8E93', textAlign: 'center' }}>Searching…</div>}
              {v.noResults && <div style={{ padding: '18px 12px', fontSize: '14px', color: '#8E8E93', textAlign: 'center' }}>No matches.</div>}
            </div>
          )}
        </div>

        {/* Draft list */}
        <div className="scroll-y" style={{ position: 'relative', flex: 1, minHeight: 0, marginTop: '12px', overflowY: 'auto', padding: '2px 2px 8px' }}>
          {v.noSongs && (
            <div className="a-fade" style={{ height: '100%', minHeight: '180px', boxSizing: 'border-box', border: '1.5px dashed #2C2C2E', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#8E8E93', textAlign: 'center' }}>Search to add songs. The first one sets the front cover.</div>
          )}
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, position: 'relative' }}>
            {v.draftRows.map((r) => (
              <li key={r.id} className="a-rowin" style={{ position: 'relative', height: '56px', marginBottom: '6px', boxSizing: 'border-box', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 4px', background: r.bg, boxShadow: r.shadow, transform: r.transform, transition: r.transition, zIndex: r.z }}>
                <button className="btn" onPointerDown={r.startDrag} aria-label={r.dragAria} style={{ width: '36px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#636366', cursor: 'grab', touchAction: 'none' }}>
                  <svg className="icf" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
                </button>
                <span style={{ width: '22px', flexShrink: 0, fontSize: '12px', fontWeight: 500, color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{r.num}</span>
                <span aria-hidden="true" style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '2px', overflow: 'hidden', flexShrink: 0, ...coverBg(r.song) }}>
                  {!(r.song && r.song.cover) && <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />}
                </span>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px', paddingLeft: '4px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</span>
                    {r.isCover && <span className="a-pop" style={{ flexShrink: 0, fontSize: '9px', fontWeight: 700, letterSpacing: '.08em', padding: '4px 6px', borderRadius: '4px', background: v.coverBadgeBg, color: v.coverBadgeInk }}>COVER</span>}
                  </span>
                  <span style={{ fontSize: '12px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.artist}</span>
                </span>
                <span style={{ fontSize: '12px', color: '#8E8E93', padding: '0 4px', fontVariantNumeric: 'tabular-nums' }}>{r.dur}</span>
                <button className="btn press" onClick={r.up} disabled={r.upDisabled} aria-label={r.upAria} style={{ width: '36px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: r.upColor }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg></button>
                <button className="btn press" onClick={r.down} disabled={r.downDisabled} aria-label={r.downAria} style={{ width: '36px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: r.downColor }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
                <button className="btn press" onClick={r.remove} aria-label={r.removeAria} style={{ width: '40px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8E8E93' }}><svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2 }}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
              </li>
            ))}
          </ol>
        </div>

        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn press" onClick={v.resetDraft} style={{ height: '48px', padding: '0 22px', borderRadius: '24px', fontSize: '14px', fontWeight: 500, color: '#F2F2F2', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)' }}>Reset</button>
          <button className={`btn ${v.saveCls}`} onClick={v.save} disabled={v.saveDisabled} style={{ height: '48px', padding: '0 24px', borderRadius: '24px', fontSize: '15px', fontWeight: 600, background: v.saveBg, color: v.saveInk, boxShadow: v.saveShadow, transition: 'background .4s, color .4s, box-shadow .4s' }}>Add to Archives</button>
        </div>
      </div>
    </section>
  );
}
