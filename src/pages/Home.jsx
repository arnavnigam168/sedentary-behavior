import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Timer from '../components/Timer.jsx'
import Dashboard from '../components/Dashboard.jsx'
import Suggestions from '../components/Suggestions.jsx'
import ActivityPopup from '../components/ActivityPopup.jsx'

// -----------------------------
// Config
// -----------------------------
const STORAGE_KEY = 'studyflow.daily.v1'
const BREAK_INTERVAL_MS = 45 * 60 * 1000 // 45 minutes
const INACTIVITY_MS = 60 * 1000 // 60 seconds (requirement)

// -----------------------------
// Utilities
// -----------------------------
function todayKey(d = new Date()) {
  const yyyy = String(d.getFullYear())
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function loadDaily() {
  const key = todayKey()
  const empty = { dateKey: key, totalStudyMs: 0, breaksTaken: 0, lastBreakIndex: 0 }

  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return empty

  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return empty
    if (parsed.dateKey !== key) return empty
    return {
      dateKey: key,
      totalStudyMs: Number(parsed.totalStudyMs) || 0,
      breaksTaken: Number(parsed.breaksTaken) || 0,
      lastBreakIndex: Number(parsed.lastBreakIndex) || 0,
    }
  } catch {
    return empty
  }
}

function saveDaily(model) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      dateKey: model.dateKey,
      totalStudyMs: Math.max(0, Math.floor(model.totalStudyMs)),
      breaksTaken: Math.max(0, Math.floor(model.breaksTaken)),
      lastBreakIndex: Math.max(0, Math.floor(model.lastBreakIndex)),
    }),
  )
}

function expectedBreaks(totalStudyMs) {
  return Math.floor(totalStudyMs / BREAK_INTERVAL_MS)
}

function productivityScorePercent({ totalStudyMs, breaksTaken }) {
  const expected = expectedBreaks(totalStudyMs)
  if (expected <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((breaksTaken / expected) * 100)))
}

const MESSAGES = [
  'Small steps. Big results.',
  'Focus now, thank yourself later.',
  'Deep work, then a real break.',
  'Consistency beats intensity.',
  'Your brain loves movement breaks.',
  'Breathe. Focus. Repeat.',
]

function pickMessage() {
  return MESSAGES[Math.floor(Math.random() * MESSAGES.length)]
}

export default function Home() {
  const [daily, setDaily] = useState(() => loadDaily())

  // Session timer (does not immediately commit every ms; we periodically persist)
  const [running, setRunning] = useState(false)
  const [sessionMs, setSessionMs] = useState(0)
  const [motivation, setMotivation] = useState(() => pickMessage())

  const startPerfRef = useRef(null) // performance.now() at start
  const pausedAccumRef = useRef(0) // accumulated while paused
  const tickRef = useRef(null)

  // Inactivity detection
  const lastActivityRef = useRef(Date.now())
  const inactivityTimerRef = useRef(null)
  const inactivityArmedRef = useRef(false)

  // Popup/modal state
  const [popup, setPopup] = useState(null)
  // popup shape: { kind: 'inactivity'|'break'|'ideas', title, message, tag }

  const totalTodayMs = daily.totalStudyMs + sessionMs
  const scorePct = useMemo(
    () => productivityScorePercent({ totalStudyMs: totalTodayMs, breaksTaken: daily.breaksTaken }),
    [totalTodayMs, daily.breaksTaken],
  )

  const persistDaily = useCallback(
    (next) => {
      setDaily(next)
      saveDaily(next)
    },
    [setDaily],
  )

  const stopTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  const startTick = useCallback(() => {
    stopTick()
    tickRef.current = setInterval(() => {
      if (!startPerfRef.current) return
      const nextMs = pausedAccumRef.current + (performance.now() - startPerfRef.current)
      setSessionMs(nextMs)
    }, 250)
  }, [stopTick])

  const armInactivity = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current)

    inactivityArmedRef.current = true
    inactivityTimerRef.current = setTimeout(() => {
      if (!running) return
      if (popup) return
      setPopup({
        kind: 'inactivity',
        title: 'Inactivity detected',
        message: "You've been inactive for 60 seconds. Move or stretch!",
        tag: 'Movement reminder',
      })
    }, INACTIVITY_MS)
  }, [running, popup])

  const bumpActivity = useCallback(() => {
    lastActivityRef.current = Date.now()
    if (running) armInactivity()
  }, [running, armInactivity])

  // Wire activity listeners
  useEffect(() => {
    const handler = () => bumpActivity()
    const opts = { passive: true }

    window.addEventListener('mousemove', handler, opts)
    window.addEventListener('keydown', handler)
    window.addEventListener('mousedown', handler)
    window.addEventListener('scroll', handler, opts)
    window.addEventListener('touchstart', handler, opts)

    return () => {
      window.removeEventListener('mousemove', handler, opts)
      window.removeEventListener('keydown', handler)
      window.removeEventListener('mousedown', handler)
      window.removeEventListener('scroll', handler, opts)
      window.removeEventListener('touchstart', handler, opts)
    }
  }, [bumpActivity])

  // Start / pause / reset handlers
  const onStart = useCallback(() => {
    if (running) return
    setMotivation(pickMessage())
    setRunning(true)
    startPerfRef.current = performance.now()
    startTick()
    bumpActivity()
  }, [running, startTick, bumpActivity])

  const onPause = useCallback(() => {
    if (!running) return
    // Lock in current session time
    const locked = pausedAccumRef.current + (performance.now() - startPerfRef.current)
    pausedAccumRef.current = locked
    startPerfRef.current = null
    setSessionMs(locked)
    setRunning(false)
    stopTick()

    // Persist the study time into daily totals
    const nextDaily = {
      ...daily,
      totalStudyMs: daily.totalStudyMs + locked,
    }
    persistDaily(nextDaily)

    // Reset the session accumulator so resuming starts fresh
    pausedAccumRef.current = 0
    setSessionMs(0)
  }, [running, stopTick, daily, persistDaily])

  const onResetSession = useCallback(() => {
    // Reset the session only (daily totals remain)
    setRunning(false)
    stopTick()
    startPerfRef.current = null
    pausedAccumRef.current = 0
    setSessionMs(0)
  }, [stopTick])

  // Persist while running (every ~5 seconds) so refreshes don’t lose much
  useEffect(() => {
    if (!running) return undefined
    const t = setInterval(() => {
      // Commit current session to storage as "in-progress"
      // (We do it by saving daily.totalStudyMs + sessionMs as totalStudyMs, without changing sessionMs.)
      const next = { ...daily, totalStudyMs: daily.totalStudyMs, breaksTaken: daily.breaksTaken, lastBreakIndex: daily.lastBreakIndex }
      // We store totalStudyMs + sessionMs as the persisted "totalStudyMs" while keeping UI source-of-truth split.
      saveDaily({ ...next, totalStudyMs: daily.totalStudyMs + sessionMs })
    }, 5000)
    return () => clearInterval(t)
  }, [running, daily, sessionMs])

  // Break reminder logic (trigger exactly when crossing each 45-min boundary)
  useEffect(() => {
    if (!running) return
    const total = daily.totalStudyMs + sessionMs
    const expected = expectedBreaks(total)

    if (expected > daily.lastBreakIndex && !popup) {
      persistDaily({ ...daily, lastBreakIndex: expected })
      setPopup({
        kind: 'break',
        title: 'Break time',
        message: 'Time to take a break and move!',
        tag: '45-minute reminder',
      })
    }
  }, [running, sessionMs, daily, popup, persistDaily])

  // Inactivity timer arming/disarming
  useEffect(() => {
    if (!running) {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current)
      inactivityTimerRef.current = null
      inactivityArmedRef.current = false
      return
    }
    armInactivity()
  }, [running, armInactivity])

  // Cleanup tick on unmount
  useEffect(() => () => stopTick(), [stopTick])

  const onMoved = useCallback(() => {
    persistDaily({ ...daily, breaksTaken: daily.breaksTaken + 1 })
    setPopup(null)
    bumpActivity()
  }, [daily, persistDaily, bumpActivity])

  const onDismissPopup = useCallback(() => {
    setPopup(null)
    bumpActivity()
  }, [bumpActivity])

  const onShowIdeas = useCallback(() => {
    if (popup) return
    setPopup({
      kind: 'ideas',
      title: 'Quick movement ideas',
      message: 'Pick something small—momentum matters.',
      tag: 'Reset prompt',
    })
  }, [popup])

  const onClearToday = useCallback(() => {
    const fresh = { dateKey: todayKey(), totalStudyMs: 0, breaksTaken: 0, lastBreakIndex: 0 }
    setRunning(false)
    stopTick()
    startPerfRef.current = null
    pausedAccumRef.current = 0
    setSessionMs(0)
    persistDaily(fresh)
    setPopup(null)
    setMotivation(pickMessage())
  }, [persistDaily, stopTick])

  return (
    <>
      <div className="grid">
        <section className="card">
          <div className="cardHeader">
            <h2>Study Timer</h2>
            <div className="subtle">{motivation}</div>
          </div>

          <Timer
            running={running}
            timeMs={sessionMs}
            onStart={onStart}
            onPause={onPause}
            onReset={onResetSession}
            onShowIdeas={onShowIdeas}
          />

          <Suggestions />
        </section>

        <aside className="card">
          <Dashboard
            totalStudyMs={totalTodayMs}
            breaksTaken={daily.breaksTaken}
            scorePct={scorePct}
            expectedBreaks={expectedBreaks(totalTodayMs)}
            onClearToday={onClearToday}
          />
        </aside>
      </div>

      {popup ? (
        <ActivityPopup
          kind={popup.kind}
          title={popup.title}
          message={popup.message}
          tag={popup.tag}
          onDismiss={onDismissPopup}
          onMoved={popup.kind === 'ideas' ? null : onMoved}
        />
      ) : null}
    </>
  )
}

