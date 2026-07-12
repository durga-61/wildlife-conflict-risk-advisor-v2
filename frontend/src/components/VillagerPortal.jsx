import { useState } from 'react'
import SpeciesGrid from './SpeciesGrid'
import RiskForm from './RiskForm'
import RiskResult from './RiskResult'
import ReportForm from './ReportForm'
import IncidentList from './IncidentList'
import { assessRisk } from '../api'

const DEFAULT_FORM = {
  season: 'harvest',
  region: '',
  recent_sighting: false,
  repeated_incidents: false,
  preventive_measures_in_place: false,
}

export default function VillagerPortal({ species, incidents, onReportSuccess }) {
  const [selectedSpecies, setSelectedSpecies] = useState(species[0]?.key || null)
  const [form, setForm] = useState({ ...DEFAULT_FORM, region: localStorage.getItem('userRegion') || '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleAssessSubmit() {
    if (!selectedSpecies) return
    setLoading(true)
    setError(null)
    try {
      const res = await assessRisk({ species: selectedSpecies, ...form })
      setResult(res)
    } catch (e) {
      setError(e.message)
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', margin: 0 }}>Villager Portal</h1>
        <p style={{ color: 'var(--parchment-dim)', margin: '4px 0 0 0' }}>Report sightings and assess local conflict risks in real-time.</p>
      </div>

      <section className="section">
        <p className="section-label">Step 1</p>
        <h2 className="section-title">Select a species</h2>
        <SpeciesGrid species={species} selected={selectedSpecies} onSelect={setSelectedSpecies} />
      </section>

      <section className="section">
        <p className="section-label">Step 2</p>
        <h2 className="section-title">Describe the situation</h2>
        <RiskForm
          form={form}
          onChange={setForm}
          onSubmit={handleAssessSubmit}
          loading={loading}
          disabled={!selectedSpecies}
          error={error}
        />
      </section>

      {result && (
        <section className="section">
          <p className="section-label">Result</p>
          <h2 className="section-title">Risk assessment</h2>
          <RiskResult result={result} />
        </section>
      )}

      <section className="section">
        <p className="section-label">Report Sighting</p>
        <h2 className="section-title">Report a Sighting</h2>
        <ReportForm speciesList={species} onReportSuccess={onReportSuccess} />
      </section>

      <section className="section">
        <p className="section-label">Local Sighting Feed</p>
        <h2 className="section-title">Recent Sightings</h2>
        <IncidentList incidents={incidents} />
      </section>
    </>
  )
}
