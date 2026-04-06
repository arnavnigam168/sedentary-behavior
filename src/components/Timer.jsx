function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatHMS(ms) {
  const totalSeconds = Math.floor(ms / 1000)
  const hh = Math.floor(totalSeconds / 3600)
  const mm = Math.floor((totalSeconds % 3600) / 60)
  const ss = totalSeconds % 60
  return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`
}

export default function Timer({ running, timeMs, onStart, onPause, onReset, onShowIdeas }) {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="timerBox" role="group" aria-label="Study timer">
        <p className="timeValue" aria-live="polite">
          {formatHMS(timeMs)}
        </p>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="subtle">
            Break reminder: every <strong>45:00</strong>
          </div>
          <div className="subtle">
            Inactivity: <strong>60s</strong> without input
          </div>
        </div>
      </div>

      <div className="row">
        {running ? (
          <button className="btnPrimary" type="button" onClick={onPause}>
            <span className="icon" aria-hidden="true">
              ❚❚
            </span>
            Pause
          </button>
        ) : (
          <button className="btnPrimary" type="button" onClick={onStart}>
            <span className="icon" aria-hidden="true">
              ▶
            </span>
            Start
          </button>
        )}

        <button className="btnDanger" type="button" onClick={onReset} title="Resets the current session timer only">
          <span className="icon" aria-hidden="true">
            ↺
          </span>
          Reset
        </button>

        <button type="button" onClick={onShowIdeas}>
          <span className="icon" aria-hidden="true">
            ⤴
          </span>
          Move ideas
        </button>
      </div>
    </div>
  )
}

