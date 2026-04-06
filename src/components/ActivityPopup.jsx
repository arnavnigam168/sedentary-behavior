import { useEffect } from 'react'

const DEFAULT_CHIPS = ['Stand up', 'Stretch', 'Walk for 2 minutes']

export default function ActivityPopup({ kind, title, message, tag, onDismiss, onMoved }) {
  const showMoved = typeof onMoved === 'function' && kind !== 'ideas'

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDismiss])

  return (
    <div className="overlay" role="presentation" onMouseDown={onDismiss}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sf-modal-title" aria-describedby="sf-modal-msg" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalTop">
          <div className="modalTitleRow">
            <h3 className="modalTitle" id="sf-modal-title">
              {title}
            </h3>
            <span className="subtle">{tag}</span>
          </div>
        </div>

        <div className="modalBody">
          <p className="modalMsg" id="sf-modal-msg">
            {message}
          </p>

          <div style={{ display: 'grid', gap: 10 }}>
            <div className="subtle">Try one of these:</div>
            <div className="chips" aria-label="Movement suggestions in popup">
              {DEFAULT_CHIPS.map((c) => (
                <div className="chip" key={c}>
                  {c}
                </div>
              ))}
            </div>
          </div>

          <div className="modalActions">
            <button type="button" onClick={onDismiss}>
              <span className="icon" aria-hidden="true">
                ✕
              </span>
              Dismiss
            </button>
            {showMoved ? (
              <button className="btnGreen" type="button" onClick={onMoved} title="Counts as a break taken">
                <span className="icon" aria-hidden="true">
                  ✓
                </span>
                I moved
              </button>
            ) : null}
          </div>

          <div className="subtle">Tip: Press Escape to close.</div>
        </div>
      </div>
    </div>
  )
}

