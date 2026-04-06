function formatMinutesCompact(ms) {
  const totalMinutes = Math.floor(ms / 60000)
  if (totalMinutes <= 0) return '0m'
  if (totalMinutes < 60) return `${totalMinutes}m`
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export default function Dashboard({ totalStudyMs, breaksTaken, scorePct, expectedBreaks, onClearToday }) {
  const detail =
    expectedBreaks <= 0
      ? 'Start a session to build momentum.'
      : `Expected breaks: ${expectedBreaks} · Taken: ${breaksTaken}`

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="cardHeader">
        <h2>Dashboard</h2>
        <div className="subtle">Today</div>
      </div>

      <div className="miniCards">
        <div className="stat">
          <div className="k">Total study time</div>
          <div className="v">{formatMinutesCompact(totalStudyMs)}</div>
        </div>
        <div className="stat">
          <div className="k">Breaks taken</div>
          <div className="v">{breaksTaken}</div>
        </div>
        <div className="stat">
          <div className="k">Productivity score</div>
          <div className="v">{scorePct}%</div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <div className="subtle">
          Score is based on how many breaks you’ve taken versus the number of <em>expected</em> breaks
          (<code>floor(study / 45m)</code>).
        </div>
        <div className="barOuter" aria-hidden="true">
          <div className="barInner" style={{ width: `${scorePct}%` }} />
        </div>
        <div className="subtle">{detail}</div>
      </div>

      <div className="subtle">
        Tip: Keep the timer running only while you’re actually studying.{' '}
        <a className="linklike" href="#" onClick={(e) => (e.preventDefault(), onClearToday())} title="Clears today's saved stats">
          Clear today
        </a>
      </div>
    </div>
  )
}

