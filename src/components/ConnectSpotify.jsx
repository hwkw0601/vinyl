// Spotify connection banner/overlay. Shown until the user links their Spotify
// Premium account (needed for search, album art and full-track playback).
export default function ConnectSpotify({ v }) {
  // Hide once connected with a device available and no premium issue.
  if (v.authed && !v.premiumError && !v.noDevice) return null;

  const spotifyGreen = '#1DB954';
  const logo = (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="12" fill="#000" />
      <path d="M17.6 10.9c-2.9-1.7-7.6-1.9-10.3-1.1a.8.8 0 1 1-.5-1.6c3.2-1 8.4-.8 11.7 1.2a.8.8 0 1 1-.9 1.5zm-.1 2.6a.7.7 0 0 1-1 .2c-2.4-1.5-6.1-1.9-9-1a.7.7 0 1 1-.4-1.3c3.3-1 7.4-.5 10.2 1.2a.7.7 0 0 1 .2.9zm-1.2 2.5a.6.6 0 0 1-.8.2c-2.1-1.3-4.8-1.6-7.9-.9a.6.6 0 1 1-.3-1.1c3.4-.8 6.4-.4 8.8 1a.6.6 0 0 1 .2.8z" fill={spotifyGreen} />
    </svg>
  );

  if (!v.spotifyConfigured) {
    return (
      <div style={wrap}>
        <div style={card}>
          {logo}
          <span style={{ fontSize: '13px', color: '#F2F2F2' }}>Add a Spotify Client ID to <code style={code}>.env</code> to enable playback.</span>
        </div>
      </div>
    );
  }

  if (v.premiumError) {
    return (
      <div style={wrap}>
        <div style={card}>
          {logo}
          <span style={{ fontSize: '13px', color: '#F2F2F2' }}>Spotify <strong>Premium</strong> is required for playback.</span>
          <button className="btn press" onClick={v.spotifyLogout} style={pill('#2A2A2E', '#F2F2F2')}>Disconnect</button>
        </div>
      </div>
    );
  }

  if (v.authed && v.noDevice) {
    return (
      <div style={wrap}>
        <div style={card}>
          {logo}
          <span style={{ fontSize: '13px', color: '#F2F2F2' }}>Open the <strong>Spotify app</strong> and play anything once, then tap Retry.</span>
          <button className="btn press" onClick={v.spotifyRetryDevices} style={pill(spotifyGreen, '#000')}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div style={wrap}>
      <button className="btn press" onClick={v.spotifyLogin} aria-label="Connect Spotify" style={pill(spotifyGreen, '#000')}>
        {logo}
        <span style={{ fontSize: '14px', fontWeight: 700 }}>Connect Spotify</span>
      </button>
    </div>
  );
}

const wrap = { position: 'fixed', left: 0, right: 0, top: 0, zIndex: 150, display: 'flex', justifyContent: 'flex-end', padding: 'calc(env(safe-area-inset-top) + 12px) 16px 0', pointerEvents: 'none' };
const card = { pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', borderRadius: '999px', background: '#141416', boxShadow: '0 16px 40px -14px rgba(0,0,0,.8), inset 0 0 0 1px rgba(255,255,255,.08)' };
const code = { fontFamily: "'Space Mono', ui-monospace, monospace", fontSize: '12px', color: '#AEAEB2', background: '#000', padding: '1px 5px', borderRadius: '4px' };
function pill(bg, color) { return { pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 22px', borderRadius: '999px', background: bg, color, boxShadow: '0 16px 40px -14px rgba(0,0,0,.8)' }; }
