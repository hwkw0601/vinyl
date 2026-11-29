// Passcode-gated "delete playlist" confirmation. Rendered above whichever layout
// is active (fixed, full-window). The passcode is a client-side confirmation gate.
export default function DeleteModal({ v }) {
  if (!v.deleteOpen) return null;
  const onKey = (e) => {
    if (e.key === 'Enter' && v.deleteValid) v.confirmDelete();
    if (e.key === 'Escape') v.closeDelete();
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Delete playlist" onKeyDown={onKey}
      style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif" }}>
      <div className="a-pop" style={{ width: '100%', maxWidth: '380px', boxSizing: 'border-box', padding: '26px 24px', borderRadius: '18px', background: '#141416', boxShadow: '0 30px 70px -20px rgba(0,0,0,.9), inset 0 0 0 1px rgba(255,255,255,.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#FF453A' }}>
          <svg className="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 2 }}><path d="M12 9v4" /><path d="M12 17h.01" /><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
          <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase' }}>This can’t be undone</span>
        </div>
        <h2 style={{ margin: '14px 0 0', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.01em', color: '#F2F2F2' }}>Delete this playlist?</h2>
        <p style={{ margin: '8px 0 0', fontSize: '14px', lineHeight: '1.5', color: '#8E8E93' }}>
          Deleting <span style={{ color: '#F2F2F2', fontWeight: 600 }}>{v.deleteTitle}</span> removes it permanently for everyone. Enter the 6-digit passcode to confirm.
        </p>

        <label style={{ display: 'block', marginTop: '20px' }}>
          <span className="sr">6-digit passcode</span>
          <input
            autoFocus
            className="field"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={v.deleteCode}
            onChange={v.onDeleteCode}
            placeholder="______"
            aria-invalid={v.deleteError ? 'true' : 'false'}
            style={{ width: '100%', height: '56px', boxSizing: 'border-box', textAlign: 'center', border: 0, borderRadius: '12px', background: '#1C1C1E', boxShadow: v.deleteError ? 'inset 0 0 0 1.5px #FF453A' : 'inset 0 0 0 1px rgba(255,255,255,.08)', color: v.acc, fontSize: '28px', fontWeight: 700, letterSpacing: '.5em', fontVariantNumeric: 'tabular-nums', paddingLeft: '.5em', fontFamily: "'Space Mono', ui-monospace, monospace" }}
          />
        </label>
        {v.deleteError && <div className="a-pop" style={{ marginTop: '8px', fontSize: '12px', fontWeight: 500, color: '#FF453A', textAlign: 'center' }}>Incorrect passcode. Try again.</div>}

        <div style={{ marginTop: '22px', display: 'flex', gap: '10px' }}>
          <button className="btn press" onClick={v.closeDelete} style={{ flex: 1, height: '50px', borderRadius: '25px', fontSize: '15px', fontWeight: 600, color: '#F2F2F2', background: '#1C1C1E', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.08)' }}>Cancel</button>
          <button className="btn press" onClick={v.confirmDelete} disabled={!v.deleteValid} aria-label="Delete playlist" style={{ flex: 1, height: '50px', borderRadius: '25px', fontSize: '15px', fontWeight: 700, color: v.deleteValid ? '#FFFFFF' : '#636366', background: v.deleteValid ? '#FF453A' : '#1C1C1E', boxShadow: v.deleteValid ? '0 12px 30px -10px rgba(255,69,58,.6)' : 'inset 0 0 0 1px rgba(255,255,255,.06)', transition: 'background .3s, color .3s, box-shadow .3s' }}>Delete</button>
        </div>
      </div>
    </div>
  );
}
