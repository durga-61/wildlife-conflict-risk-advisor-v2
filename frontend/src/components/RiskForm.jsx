const SEASONS = [
  { key: 'harvest', label: 'Harvest season' },
  { key: 'dry', label: 'Dry / summer season' },
  { key: 'monsoon', label: 'Monsoon season' },
  { key: 'sowing', label: 'Sowing season' },
  { key: 'post_monsoon', label: 'Post-monsoon season' },
  { key: 'fruit_ripening', label: 'Fruit-ripening season' },
]

export default function RiskForm({ form, onChange, onSubmit, loading, disabled, error }) {
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <div className="field-row">
        <div className="field">
          <label htmlFor="season">Season</label>
          <select
            id="season"
            value={form.season}
            onChange={(e) => onChange({ ...form, season: e.target.value })}
          >
            {SEASONS.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="region">Region / location (optional)</label>
          <input
            id="region"
            type="text"
            placeholder="e.g. Wayanad forest fringe"
            value={form.region}
            onChange={(e) => onChange({ ...form, region: e.target.value })}
          />
        </div>
      </div>

      <div className="checkbox-group">
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.recent_sighting}
            onChange={(e) => onChange({ ...form, recent_sighting: e.target.checked })}
          />
          <span><strong>Recent sighting</strong> — a sighting or incident has been reported in the last 1–2 weeks</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.repeated_incidents}
            onChange={(e) => onChange({ ...form, repeated_incidents: e.target.checked })}
          />
          <span><strong>Repeated incidents</strong> — this isn't an isolated report; it's happened more than once nearby</span>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.preventive_measures_in_place}
            onChange={(e) => onChange({ ...form, preventive_measures_in_place: e.target.checked })}
          />
          <span><strong>Preventive measures active</strong> — fencing, secured waste, enclosed livestock, etc. are already in place</span>
        </label>
      </div>

      <button type="submit" className="btn-primary" disabled={disabled || loading}>
        {loading ? 'Assessing…' : 'Assess risk'}
      </button>
      {error && <p className="error-note">{error}</p>}
    </form>
  )
}
