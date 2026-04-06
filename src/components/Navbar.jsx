import { useEffect, useState } from 'react'

function formatDateLabel(d = new Date()) {
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function Navbar() {
  const [todayLabel, setTodayLabel] = useState(formatDateLabel())

  useEffect(() => {
    const t = setInterval(() => setTodayLabel(formatDateLabel()), 60_000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="nav">
      <div className="navInner">
        <div className="brand">
          <div className="logo" aria-hidden="true" />
          <div>
            <h1>StudyFlow</h1>
            <p>Study smarter. Move often.</p>
          </div>
        </div>

        <nav className="navLinks" aria-label="Navigation">
          <div className="pill" title="Today">
            <span className="subtle">{todayLabel}</span>
          </div>
        </nav>
      </div>
    </header>
  )
}

