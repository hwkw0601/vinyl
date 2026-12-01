import { coverBg } from '../../lib/art.js';

export default function MobileNewPlaylist({ v }) {
  const first = v.npFirstSong;
  const coverSquare = first ? coverBg(first) : { background: '#0E0E0F' };
  return (
    <div className="a-screen">
      <h1 style={{ margin: '4px 0 0', fontSize: '26px', fontWeight: 700, letterSpacing: '-0.02em', textTransform: 'uppercase', color: '#EDEDED' }}>New Playlist</h1>

      {/* Preview */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '10px', margin: '18px 0 6px' }}>
        <div style={{ position: 'relative', flexShrink: 0, width: Math.round(v.npSpineW * 0.78) + 'px', height: '150px', boxSizing: 'border-box', padding: '10px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', background: v.npHex, color: v.npInk, boxShadow: v.npEdge, transition: 'width .4s, background .5s, color .5s' }}>
          <span className="grain" style={{ position: 'absolute', inset: 0 }} />
          <span style={{ position: 'relative', writingMode: 'vertical-rl', maxHeight: '120px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', lineHeight: '1.05', fontFamily: v.npFont, fontWeight: v.npFontW, fontSize: Math.round(v.npFs * 0.8) + 'px', letterSpacing: v.npTrack, textTransform: v.npCase }}>{v.npTitle}</span>
        </div>
        <div style={{ position: 'relative', flexShrink: 0, width: '150px', height: '150px' }}>
          <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)', ...coverSquare }}>
            {v.hasSongs && !(first && first.cover) && <>
              <span className="grain" style={{ position: 'absolute', inset: 0 }} />
              <span style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '8px', fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: v.npCoverInk }}>{v.npCoverArtist}</span>
            </>}
          </span>
          {v.noSongs && (
            <span style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: '1.5px dashed #3A3A3C', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#636366' }}>
              <svg className="ic" width="26" height="26" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
            </span>
          )}
        </div>
      </div>

      {/* Title / Creator / Description */}
      <label style={{ display: 'block', marginTop: '16px' }}>
        <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE</span>
        <input className="field field-line" type="text" value={v.draftTitle} onChange={v.onTitle} placeholder="Untitled playlist" autoComplete="off" style={{ marginTop: '6px', width: '100%', height: '48px', boxSizing: 'border-box', border: 0, borderBottom: '1px solid #2C2C2E', background: 'transparent', padding: 0, fontFamily: v.draftFontCss, fontWeight: v.draftFontW, fontSize: '26px', letterSpacing: v.draftTrack, textTransform: v.draftCase, color: '#F2F2F2' }} />
      </label>
      <label style={{ display: 'block', marginTop: '14px' }}>
        <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>CREATOR</span>
        <input className="field field-line" type="text" value={v.draftCreator} onChange={v.onCreator} placeholder="Your name" autoComplete="off" style={{ marginTop: '6px', width: '100%', height: '40px', boxSizing: 'border-box', border: 0, borderBottom: '1px solid #2C2C2E', background: 'transparent', padding: 0, fontFamily: 'inherit', fontWeight: 500, fontSize: '16px', color: '#F2F2F2' }} />
      </label>
      <label style={{ display: 'block', marginTop: '14px' }}>
        <span style={{ display: 'block', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>DESCRIPTION</span>
        <textarea className="field field-box" rows="2" value={v.draftDesc} onChange={v.onDesc} placeholder="What is this playlist about?" style={{ marginTop: '8px', width: '100%', height: '60px', boxSizing: 'border-box', border: 0, borderRadius: '10px', background: '#1C1C1E', padding: '12px 14px', fontFamily: 'inherit', fontSize: '15px', lineHeight: '1.4', color: '#F2F2F2', resize: 'none' }} />
      </label>

      {/* Side color */}
      <div style={{ marginTop: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}><span>SIDE COLOR</span><span style={{ color: '#F2F2F2' }}>{v.npColorName}</span></div>
        <div style={{ marginTop: '10px', display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)' }}>
          {v.swatches.map((sw, i) => (
            <button key={i} className="btn" onClick={sw.pick} aria-label={sw.name} aria-pressed={sw.pressed} style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: sw.hex, color: sw.ink, boxShadow: sw.ring, transform: `scale(${sw.scale})`, transition: 'transform .35s cubic-bezier(.34,1.6,.5,1)' }}>
                {sw.on && <svg className="ic" width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 3 }}><path d="m5 12.5 4.5 4.5L19 7" /></svg>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Font */}
      <div style={{ marginTop: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE FONT</div>
        <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
          {v.fontChips.map((fc, i) => (
            <button key={i} className="btn press" onClick={fc.pick} aria-pressed={fc.pressed} style={{ height: '46px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 10px', background: fc.bg, color: fc.color, boxShadow: fc.ring }}>
              <span aria-hidden="true" style={{ fontFamily: fc.css, fontWeight: fc.weight, fontSize: '19px', lineHeight: 1 }}>Aa</span>
              <span style={{ fontSize: '10px', fontWeight: 500 }}>{fc.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Size + thickness */}
      <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>TITLE SIZE</div>
          <div style={{ position: 'relative', marginTop: '8px', height: '44px', borderRadius: '11px', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05)', padding: '3px', boxSizing: 'border-box', display: 'flex' }}>
            <span aria-hidden="true" style={{ position: 'absolute', left: '3px', top: '3px', width: 'calc((100% - 6px) / 3)', height: '38px', borderRadius: '8px', background: '#3A3A3C', transform: `translateX(${v.sizeX})`, transition: 'transform .45s cubic-bezier(.34,1.4,.5,1)' }} />
            {v.sizeOpts.map((so, i) => (
              <button key={i} className="btn" onClick={so.pick} aria-pressed={so.pressed} aria-label={so.aria} style={{ position: 'relative', flex: 1, height: '38px', textAlign: 'center', fontSize: '13px', fontWeight: so.weight, color: '#F2F2F2' }}>{so.label}</button>
            ))}
          </div>
        </div>
        <label style={{ display: 'block' }}>
          <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}><span>THICKNESS</span><span style={{ color: '#F2F2F2', fontVariantNumeric: 'tabular-nums' }}>{v.draftThick}</span></span>
          <input className="range" type="range" min="36" max="110" step="2" value={v.draftThick} onChange={v.onThick} style={{ marginTop: '26px', width: '100%', background: v.thickTrack }} />
        </label>
      </div>

      {/* Songs */}
      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93' }}>SONGS</span>
        <span style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '.06em', color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{v.draftMeta}</span>
      </div>
      <div style={{ position: 'relative', marginTop: '10px' }}>
        <div style={{ height: '46px', borderRadius: '10px', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05)', display: 'flex', alignItems: 'center', padding: '0 5px 0 0' }}>
          <label style={{ flex: 1, minWidth: 0, height: '46px', display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '14px', color: '#8E8E93' }}>
            <svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="sr">Search songs</span>
            <input className="field" type="text" value={v.query} onChange={v.onQuery} placeholder="Search Spotify" autoComplete="off" style={{ flex: 1, minWidth: 0, height: '44px', border: 0, background: 'transparent', padding: 0, fontFamily: 'inherit', fontSize: '15px', color: '#F2F2F2' }} />
          </label>
          {v.hasQuery && (
            <button className="btn press" onClick={v.clearQuery} aria-label="Clear search" style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8E8E93' }}><svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2 }}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
          )}
        </div>
        {v.hasQuery && (
          <div className="a-popover" style={{ marginTop: '8px', boxSizing: 'border-box', padding: '6px', borderRadius: '14px', background: '#1C1C1E', boxShadow: '0 20px 44px -10px rgba(0,0,0,.85), 0 0 0 1px #2C2C2E' }}>
            {v.results.map((res) => (
              <button key={res.id} className="btn hov" onClick={res.add} aria-label={res.aria} style={{ width: '100%', height: '54px', display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px', boxSizing: 'border-box', borderRadius: '8px' }}>
                <span aria-hidden="true" style={{ position: 'relative', width: '38px', height: '38px', borderRadius: '3px', overflow: 'hidden', flexShrink: 0, ...coverBg(res.song) }}>
                  {!(res.song && res.song.cover) && <span className="grain" style={{ position: 'absolute', inset: 0 }} />}
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 500, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{res.title}</span>
                  <span style={{ fontSize: '12px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{res.artist}</span>
                </span>
                <span aria-hidden="true" style={{ width: '30px', height: '30px', flexShrink: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: res.iconBg, color: res.iconInk }}>
                  {res.added
                    ? <svg className="ic" width="15" height="15" viewBox="0 0 24 24" style={{ strokeWidth: 2.6 }}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
                    : <svg className="ic" width="15" height="15" viewBox="0 0 24 24" style={{ strokeWidth: 2.4 }}><path d="M12 5v14" /><path d="M5 12h14" /></svg>}
                </span>
              </button>
            ))}
            {v.searching && <div style={{ padding: '16px 12px', fontSize: '14px', color: '#8E8E93', textAlign: 'center' }}>Searching…</div>}
            {v.noResults && <div style={{ padding: '16px 12px', fontSize: '14px', color: '#8E8E93', textAlign: 'center' }}>No matches.</div>}
          </div>
        )}
      </div>

      {/* Draft list */}
      {v.noSongs && (
        <div style={{ marginTop: '12px', minHeight: '120px', boxSizing: 'border-box', border: '1.5px dashed #2C2C2E', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#8E8E93', textAlign: 'center', padding: '16px' }}>Search to add songs. The first one sets the front cover.</div>
      )}
      <ol style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
        {v.draftRows.map((r) => (
          <li key={r.id} style={{ position: 'relative', height: '56px', marginBottom: '6px', boxSizing: 'border-box', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 6px', background: '#131315', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.04)' }}>
            <span style={{ width: '20px', flexShrink: 0, fontSize: '12px', fontWeight: 500, color: '#8E8E93', fontVariantNumeric: 'tabular-nums' }}>{r.num}</span>
            <span aria-hidden="true" style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '3px', overflow: 'hidden', flexShrink: 0, ...coverBg(r.song) }}>
              {!(r.song && r.song.cover) && <span className="grain" style={{ position: 'absolute', inset: 0 }} />}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                <span style={{ fontSize: '14px', fontWeight: 500, color: '#F2F2F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.title}</span>
                {r.isCover && <span style={{ flexShrink: 0, fontSize: '8px', fontWeight: 700, letterSpacing: '.08em', padding: '3px 5px', borderRadius: '4px', background: v.coverBadgeBg, color: v.coverBadgeInk }}>COVER</span>}
              </span>
              <span style={{ fontSize: '12px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.artist}</span>
            </span>
            <button className="btn press" onClick={r.up} disabled={r.upDisabled} aria-label={r.upAria} style={{ width: '34px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: r.upColor }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg></button>
            <button className="btn press" onClick={r.down} disabled={r.downDisabled} aria-label={r.downAria} style={{ width: '34px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: r.downColor }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
            <button className="btn press" onClick={r.remove} aria-label={r.removeAria} style={{ width: '36px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8E8E93' }}><svg className="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2 }}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
          </li>
        ))}
      </ol>

      {/* Passcode (required to delete this playlist later) */}
      <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '10px', fontWeight: 500, letterSpacing: '.09em', color: '#8E8E93', flexShrink: 0 }}>PASSCODE</span>
        <input className="field" type="text" inputMode="numeric" value={v.draftPasscode} onChange={v.onPasscode} placeholder="000000" autoComplete="off" style={{ width: '90px', flexShrink: 0, height: '34px', boxSizing: 'border-box', border: 0, borderRadius: '8px', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)', padding: '0 10px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 600, fontSize: '14px', letterSpacing: '.2em', color: '#F2F2F2' }} />
        <span style={{ fontSize: '11px', color: '#636366' }}>required for deleting the playlist</span>
      </div>

      {/* Actions */}
      <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
        <button className="btn press" onClick={v.resetDraft} style={{ flex: '0 0 auto', height: '50px', padding: '0 22px', borderRadius: '25px', fontSize: '14px', fontWeight: 500, color: '#F2F2F2', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)' }}>Reset</button>
        <button className="btn" onClick={v.save} disabled={v.saveDisabled} style={{ flex: 1, height: '50px', borderRadius: '25px', fontSize: '15px', fontWeight: 600, background: v.saveBg, color: v.saveInk, boxShadow: v.saveShadow }}>Add to Archives</button>
      </div>
    </div>
  );
}
