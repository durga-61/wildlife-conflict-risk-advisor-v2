import RiskGauge from './RiskGauge'

export default function RiskResult({ result }) {
  if (!result) return null

  return (
    <div className="panel result-panel">
      <RiskGauge level={result.risk_level} />
      <div>
        <p className="result-reason">
          <strong>{result.species_display_name}</strong> ({result.scientific_name}) — {result.season_label}.
          {' '}{result.reason}
        </p>

        <div className="result-block">
          <h4>Warning signs to watch for</h4>
          <ul>
            {result.warning_signs.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>

        <div className="result-block">
          <h4>Recommended actions</h4>
          <ol>
            {result.recommended_actions.map((a, i) => <li key={i}>{a}</li>)}
          </ol>
        </div>

        <div className="result-block">
          <h4>General response steps</h4>
          <ul>
            {result.response_steps.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}
