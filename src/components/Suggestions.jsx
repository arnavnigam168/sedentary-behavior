const TIPS = [
  'Stand up',
  'Stretch',
  'Walk for 2 minutes',
  'Shoulder rolls',
  'Neck stretch',
  'Drink water',
]

export default function Suggestions() {
  return (
    <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
      <div className="cardHeader" style={{ margin: 0 }}>
        <h2 style={{ fontSize: 14, margin: 0 }}>Movement prompts</h2>
        <div className="subtle">Pick one when you need a reset.</div>
      </div>

      <div className="chips" aria-label="Movement suggestions">
        {TIPS.map((t) => (
          <div className="chip" key={t}>
            {t}
          </div>
        ))}
      </div>

      <div className="subtle">Your daily stats save automatically (stored locally in your browser).</div>
    </div>
  )
}

