import { coverBg } from '../../lib/art.js';
import MobileTracklist from './MobileTracklist.jsx';
import MobileArchives from './MobileArchives.jsx';
import MobileNewPlaylist from './MobileNewPlaylist.jsx';

function Tab({ label, active, acc, onClick, children }) {
  return (
    <button className="btn m-tab" onClick={onClick} aria-current={active ? 'page' : 'false'} style={{ color: active ? acc : '#8E8E93' }}>
      {children}
      <span>{label}</span>
    </button>
  );
}

function MiniPlayer({ v }) {
  if (!v.curSong) return null;
  return (
    <button className="btn" onClick={v.goTracklist} aria-label="Open now playing" style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', height: '58px', padding: '0 14px', boxSizing: 'border-box', position: 'relative' }}>
      <span aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, height: '2px', width: (v.progressFrac * 100).toFixed(2) + '%', background: v.acc, transition: 'width .4s linear' }} />
      <span aria-hidden="true" style={{ width: '42px', height: '42px', flexShrink: 0, borderRadius: '3px', overflow: 'hidden', boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)', ...coverBg(v.curSong) }} />
      <span style={{ flex: 1, minWidth: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#EDEDED', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.curTitle}</span>
        <span style={{ fontSize: '11px', color: '#8E8E93', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.curArtist}</span>
      </span>
      <span role="button" aria-label={v.playAria} onClick={(e) => { e.stopPropagation(); v.togglePlay(); }} style={{ width: '40px', height: '40px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.acc }}>
        {v.isPlaying
          ? <svg className="icf" width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2" /><rect x="14" y="4" width="4.5" height="16" rx="1.2" /></svg>
          : <svg className="icf" width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.7v14.6a1 1 0 0 0 1.53.85l11.5-7.3a1 1 0 0 0 0-1.7L8.53 3.85A1 1 0 0 0 7 4.7z" /></svg>}
      </span>
    </button>
  );
}

export default function MobileShell({ v }) {
  return (
    <div className="m-root" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif", WebkitFontSmoothing: 'antialiased' }}>
      <div className="m-scroll" key={v.isTracklist ? 't' : v.isArchives ? 'a' : 'n'}>
        {v.isTracklist && <MobileTracklist v={v} />}
        {v.isArchives && <MobileArchives v={v} />}
        {v.isNew && <MobileNewPlaylist v={v} />}
      </div>
      <div className="m-dock">
        {!v.isTracklist && <MiniPlayer v={v} />}
        <nav className="m-tabs" aria-label="Sections">
          <Tab label="Archives" active={v.isArchives} acc={v.acc} onClick={v.goArchives}>
            <svg className="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="4" height="16" rx="1" /><rect x="10" y="4" width="4" height="16" rx="1" /><path d="M18 5.5 21 18l-3.8 1-3-12.5z" /></svg>
          </Tab>
          <Tab label="Tracklist" active={v.isTracklist} acc={v.acc} onClick={v.goTracklist}>
            <svg className="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /></svg>
          </Tab>
          <Tab label="New" active={v.isNew} acc={v.acc} onClick={v.goNew}>
            <svg className="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
          </Tab>
        </nav>
      </div>
    </div>
  );
}
