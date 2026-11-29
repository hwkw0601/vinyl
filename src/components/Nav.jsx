export default function Nav({ v }) {
  return (
    <nav aria-label="Sections" style={{ position: 'absolute', left: '405px', top: '12px', width: '384px', height: '44px', display: 'flex', zIndex: 30 }}>
      <span aria-hidden="true" style={{ position: 'absolute', left: '55px', top: '38px', width: '18px', height: '2px', borderRadius: '1px', background: v.acc, transform: `translateX(${v.navX}px)`, transition: 'transform .6s cubic-bezier(.34,1.45,.5,1), background .6s' }} />
      <button className="btn" onClick={v.goArchives} aria-current={v.navCur.archives} style={{ width: '128px', height: '44px', textAlign: 'center', fontSize: '11px', letterSpacing: '.22em', fontWeight: v.navW.archives, color: v.navC.archives, transition: 'color .3s' }}>ARCHIVES</button>
      <button className="btn" onClick={v.goTracklist} aria-current={v.navCur.tracklist} style={{ width: '128px', height: '44px', textAlign: 'center', fontSize: '11px', letterSpacing: '.22em', fontWeight: v.navW.tracklist, color: v.navC.tracklist, transition: 'color .3s' }}>TRACKLIST</button>
      <button className="btn" onClick={v.goNew} aria-current={v.navCur.new} style={{ width: '128px', height: '44px', textAlign: 'center', fontSize: '11px', letterSpacing: '.22em', fontWeight: v.navW.new, color: v.navC.new, transition: 'color .3s' }}>NEW PLAYLIST</button>
    </nav>
  );
}
