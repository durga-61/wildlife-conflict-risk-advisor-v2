import { useEffect, useState } from 'react'
import Header from './components/Header'
import SpeciesGrid from './components/SpeciesGrid'
import RiskForm from './components/RiskForm'
import RiskResult from './components/RiskResult'
import AskPanel from './components/AskPanel'
import { fetchSpecies, assessRisk, checkHealth } from './api'

const DEFAULT_FORM = {
  season: 'harvest',
  region: '',
  recent_sighting: false,
  repeated_incidents: false,
  preventive_measures_in_place: false,
}

export default function App() {
  const [species, setSpecies] = useState([])
  const [selectedSpecies, setSelectedSpecies] = useState(null)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [graniteConfigured, setGraniteConfigured] = useState(false)

  useEffect(() => {
    fetchSpecies()
      .then((data) => {
        setSpecies(data)
        if (data.length) setSelectedSpecies(data[0].key)
      })
      .catch((e) => setLoadError(e.message))

    checkHealth()
      .then((data) => setGraniteConfigured(!!data.granite_configured))
      .catch(() => setGraniteConfigured(false))
  }, [])

  async function handleSubmit() {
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
      <Header graniteConfigured={graniteConfigured} />
      <main className="app-shell">
        {loadError && (
          <div className="section">
            <p className="error-note">
              Could not reach the backend API ({loadError}). Make sure the FastAPI server is
              running — see README.md.
            </p>
          </div>
        )}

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
            onSubmit={handleSubmit}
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
          <p className="section-label">Advisory</p>
          <h2 className="section-title">Ask the knowledge base</h2>
          <AskPanel />
        </section>

        <footer className="site-footer">
          <span>Human-Wildlife Conflict Risk Advisor</span>
          <span>Built with IBM watsonx · FastAPI · React</span>
        </footer>
      </main>
    </>
  )
}
