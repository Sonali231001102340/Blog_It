export default function ConfirmDialog({ title, text, onConfirm, onCancel, busy }) {
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-icon">🗑️</div>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="actions center-actions">
          <button className="btn danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : 'Yes, delete'}
          </button>
          <button className="btn ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        </div>
      </div>
    </div>
  );
}