import { coverBg } from '../lib/art.js';

export default function ArchivesScreen({ v }) {
  return (
    <section className="a-screen" aria-label="Archives" style={{ position: 'absolute', left: 0, top: 0, width: '1194px', height: '834px' }}>

      {/* Mini preview turntable */}
      <div className="a-pop" aria-hidden="true" style={{ position: 'absolute', left: '517px', top: '82px', width: '160px', height: '160px', borderRadius: '24px', background: 'linear-gradient(160deg, #1E1E20, #131315)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.07), inset 0 1px 0 rgba(255,255,255,.08)' }}>
        <div style={{ position: 'absolute', left: '16px', top: '16px', width: '6px', height: '6px', borderRadius: '50%', background: v.ledBg, boxShadow: v.ledGlow, transition: 'background .4s, box-shadow .4s' }} />
        <div style={{ position: 'absolute', left: '22px', top: '24px', width: '112px', height: '112px', borderRadius: '50%', background: 'repeating-radial-gradient(circle, #38383B 0 2px, #313134 2.5px 4px)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.05)' }}>
          <div style={{ position: 'absolute', left: '49px', top: '49px', width: '14px', height: '14px', borderRadius: '50%', background: '#5A5A5E' }} />
        </div>
        <div style={{ position: 'absolute', left: '22px', top: '24px', width: '112px', height: '112px', borderRadius: '50%', opacity: v.pvOp, transform: `scale(${v.pvScale})`, transition: 'opacity .5s ease, transform .75s cubic-bezier(.34,1.5,.5,1)' }}>
          <div className="spin vinyl-tex" style={{ position: 'absolute', left: 0, top: 0, width: '112px', height: '112px', borderRadius: '50%' }}>
            <div style={{ position: 'absolute', left: '34px', top: '34px', width: '44px', height: '44px', borderRadius: '50%', ...coverBg(v.pvSong) }} />
            <div style={{ position: 'absolute', left: '53px', top: '53px', width: '6px', height: '6px', borderRadius: '50%', background: '#0A0A0A' }} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, width: '112px', height: '112px', borderRadius: '50%', background: 'conic-gradient(from 210deg, transparent, rgba(255,255,255,.16) 28deg, transparent 64deg, transparent 180deg, rgba(255,255,255,.12) 210deg, transparent 246deg)' }} />
        </div>
        <div style={{ position: 'absolute', left: '131px', top: '17px', width: '18px', height: '18px', borderRadius: '50%', background: '#2C2C2E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)' }} />
        <div style={{ position: 'absolute', left: '140px', top: '26px', width: 0, height: 0, transform: `rotate(${v.miniArm}deg)`, transition: 'transform 1s cubic-bezier(.45,.05,.2,1)' }}>
          <div style={{ position: 'absolute', left: '-1.5px', top: '-2px', width: '3px', height: '64px', borderRadius: '2px', background: '#AEAEB2' }} />
          <div style={{ position: 'absolute', left: '-4px', top: '58px', width: '8px', height: '12px', borderRadius: '2px', background: '#E5E5EA' }} />
          <div style={{ position: 'absolute', left: '-4px', top: '-4px', width: '8px', height: '8px', borderRadius: '50%', background: '#D1D1D6' }} />
        </div>
      </div>

      <div className="a-up" style={{ position: 'absolute', left: 0, top: '266px', width: '1194px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px', animationDelay: '.1s' }}>
        <span aria-hidden="true" style={{ width: '56px', height: '1px', background: '#48484A' }} />
        <span style={{ fontSize: '13px', fontWeight: 500, letterSpacing: '.12em', color: '#F2F2F2' }}>CHOOSE A DISC</span>
        <span aria-hidden="true" style={{ width: '56px', height: '1px', background: '#48484A' }} />
      </div>

      {/* Shelf carousel (edge fade via overlays, not a CSS mask, to avoid 3D repaint ghosting) */}
      <div style={{ position: 'absolute', left: 0, top: '302px', width: '1194px', height: '340px', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: '321px', width: '1194px', height: '1px', background: '#2C2C2E' }} />
        <div className="noselect" role="group" aria-label="Archived playlists" onPointerDown={v.shelfDown} onWheel={v.onShelfWheel} style={{ position: 'absolute', left: 0, top: 0, width: '1194px', height: '340px', touchAction: 'pan-y', cursor: v.shelfCursor }}>
          <div style={{ position: 'absolute', left: 0, top: '20px', width: v.trackW + 'px', height: '300px', transform: `translateX(${v.trackX}px)`, transition: v.trackTransition }}>
            {v.shelf.map((it, i) => (
              <div key={i} style={{ position: 'absolute', left: it.left + 'px', top: 0, width: it.w + 'px', height: '300px', perspective: '1400px', transform: `translateX(${it.push}px)`, transition: 'transform .85s cubic-bezier(.2,.85,.25,1)' }}>
                <div className="a-rise" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transformStyle: 'preserve-3d', animationDelay: it.delay }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: it.boxT, transition: 'transform 1s cubic-bezier(.2,.85,.25,1)' }}>
                    {/* Spine */}
                    <button className="btn face" onClick={it.tap} aria-label={it.aria} style={{ position: 'absolute', left: 0, top: 0, width: it.w + 'px', height: '300px', boxSizing: 'border-box', padding: '18px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden', background: it.hex, color: it.ink, boxShadow: it.edge, transform: 'translateZ(150px)' }}>
                      <span className="grain" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
                      <span style={{ position: 'relative', writingMode: 'vertical-rl', maxHeight: '236px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', lineHeight: '1.05', fontFamily: it.fontCss, fontWeight: it.fontW, fontSize: it.fs + 'px', letterSpacing: it.track, textTransform: it.tcase }}>{it.title}</span>
                      <svg className="ic" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" style={{ position: 'absolute', left: '50%', bottom: '16px', marginLeft: '-6px', opacity: .7, strokeWidth: 2.4 }}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /></svg>
                    </button>
                    {/* Cover face (rotated) */}
                    <button className="btn face" onClick={it.tap} aria-label={it.openAria} style={{ position: 'absolute', left: it.coverL + 'px', top: 0, width: '300px', height: '300px', transform: `rotateY(90deg) translateZ(${it.half}px)` }}>
                      <span aria-hidden="true" className="vinyl-tex" style={{ position: 'absolute', left: '10px', top: '10px', width: '280px', height: '280px', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(255,255,255,.14)', transform: `translateX(${it.vinylX}px) rotate(${it.vinylR}deg)`, transition: `transform 1s cubic-bezier(.2,.85,.25,1) ${it.vinylDelay}` }}>
                        <span style={{ position: 'absolute', left: '96px', top: '96px', width: '88px', height: '88px', borderRadius: '50%', ...coverBg(it.firstSong) }} />
                        <span style={{ position: 'absolute', left: '136px', top: '136px', width: '8px', height: '8px', borderRadius: '50%', background: '#000000' }} />
                      </span>
                      <span aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '300px', height: '300px', overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)', ...coverBg(it.firstSong) }}>
                        {!(it.firstSong && it.firstSong.cover) && <>
                          <span className="grain" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />
                          <span style={{ position: 'absolute', left: '16px', top: '15px', fontSize: '10px', fontWeight: 700, letterSpacing: '.09em', textTransform: 'uppercase', color: it.coverInk }}>{it.coverArtist}</span>
                        </>}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '150px', height: '100%', background: 'linear-gradient(90deg, #000 0, rgba(0,0,0,0) 100%)', pointerEvents: 'none', zIndex: 3 }} />
        <div aria-hidden="true" style={{ position: 'absolute', right: 0, top: 0, width: '150px', height: '100%', background: 'linear-gradient(270deg, #000 0, rgba(0,0,0,0) 100%)', pointerEvents: 'none', zIndex: 3 }} />
      </div>

      {/* Position dots */}
      <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: '634px', width: '1194px', height: '4px', display: 'flex', justifyContent: 'center', gap: '6px' }}>
        {v.dots.map((dt, i) => (
          <span key={i} style={{ width: dt.w + 'px', height: '4px', borderRadius: '2px', background: dt.bg, transition: 'width .4s cubic-bezier(.34,1.4,.5,1), background .4s' }} />
        ))}
      </div>

      {/* Selected title + description */}
      <div style={{ position: 'absolute', left: 0, top: '656px', width: '1194px', height: '62px', textAlign: 'center' }}>
        {v.hasSel && (
          <div className="a-up">
            <div style={{ fontFamily: v.selFont, fontWeight: v.selWeight, fontSize: '22px', lineHeight: '1.15', letterSpacing: v.selTrack, textTransform: v.selCase, color: '#F2F2F2' }}>{v.selTitle}</div>
            {v.selCreator && <div style={{ margin: '6px auto 0', fontSize: '13px', color: '#8E8E93' }}>By {v.selCreator}</div>}
          </div>
        )}
      </div>

      <button className="btn press" onClick={v.shelfPrev} aria-label="Previous disc" style={{ position: 'absolute', left: '429px', top: '744px', width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)', color: '#F2F2F2' }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2 }}><path d="m15 6-6 6 6 6" /></svg></button>
      <button className="btn press" onClick={v.shelfNext} aria-label="Next disc" style={{ position: 'absolute', left: '721px', top: '744px', width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)', color: '#F2F2F2' }}><svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2 }}><path d="m9 6 6 6-6 6" /></svg></button>
      <button className={`btn ${v.nextCls}`} onClick={v.openSelected} disabled={v.nextDisabled} style={{ position: 'absolute', left: '497px', top: '740px', width: '200px', height: '52px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '15px', fontWeight: 600, letterSpacing: '.02em', background: v.nextBg, color: v.nextInk, boxShadow: v.nextShadow, transition: 'background .45s, color .45s, box-shadow .45s' }}>Next<svg className="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2.2, transform: `translateX(${v.nextArrowX}px)`, transition: 'transform .45s cubic-bezier(.34,1.5,.5,1)' }}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg></button>
    </section>
  );
}
