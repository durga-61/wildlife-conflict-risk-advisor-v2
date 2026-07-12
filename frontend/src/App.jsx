import { useEffect, useState } from 'react'
import Header from './components/Header'
import AskPanel from './components/AskPanel'
import Login from './components/Login'
import VillagerPortal from './components/VillagerPortal'
import StaffPortal from './components/StaffPortal'
import AdminPortal from './components/AdminPortal'
import SpeciesGrid from './components/SpeciesGrid'
import RiskForm from './components/RiskForm'
import RiskResult from './components/RiskResult'
import ReportForm from './components/ReportForm'
import IncidentList from './components/IncidentList'
import { fetchSpecies, checkHealth, fetchIncidents, assessRisk } from './api'

const DEFAULT_FORM = {
  season: 'harvest',
  region: '',
  recent_sighting: false,
  repeated_incidents: false,
  preventive_measures_in_place: false,
}

export default function App() {
  const [species, setSpecies] = useState([])
  const [incidents, setIncidents] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [graniteConfigured, setGraniteConfigured] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [currentTab, setCurrentTab] = useState('advisor') // 'advisor' | 'report' | 'staff' | 'admin'

  // Public Risk Advisor state
  const [selectedSpecies, setSelectedSpecies] = useState(null)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [result, setResult] = useState(null)
  const [assessLoading, setAssessLoading] = useState(false)
  const [assessError, setAssessError] = useState(null)

  function loadRecentIncidents() {
    fetchIncidents({ limit: 10 })
      .then((res) => setIncidents(res.incidents))
      .catch((err) => console.error('Failed to load incidents:', err))
  }

  // Check user session on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    const name = localStorage.getItem('userName')
    const email = localStorage.getItem('userEmail')
    const region = localStorage.getItem('userRegion')

    if (token && role && name) {
      setCurrentUser({ token, role, name, email, region })
    }

    fetchSpecies()
      .then((data) => {
        setSpecies(data)
        if (data.length) setSelectedSpecies(data[0].key)
      })
      .catch((e) => setLoadError(e.message))

    checkHealth()
      .then((data) => setGraniteConfigured(!!data.granite_configured))
      .catch(() => setGraniteConfigured(false))

    loadRecentIncidents()
  }, [])

  async function handleAssessSubmit() {
    if (!selectedSpecies) return
    setAssessLoading(true)
    setAssessError(null)
    try {
      const res = await assessRisk({ species: selectedSpecies, ...form })
      setResult(res)
    } catch (e) {
      setAssessError(e.message)
      setResult(null)
    } finally {
      setAssessLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userRegion')
    setCurrentUser(null)
    setCurrentTab('advisor')
  }

  return (
    <>
      {/* Top Session & Navigation Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          background: 'var(--canopy)',
          borderBottom: '1px solid var(--line)',
          fontSize: '14px',
          fontFamily: 'var(--font-mono)',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCurrentTab('advisor')}
            className={`suggestion-chip ${currentTab === 'advisor' ? 'active' : ''}`}
            style={{ margin: 0, padding: '6px 16px' }}
          >
            🛡️ Risk Advisor (Public)
          </button>
          <button
            onClick={() => setCurrentTab('report')}
            className={`suggestion-chip ${currentTab === 'report' ? 'active' : ''}`}
            style={{ margin: 0, padding: '6px 16px' }}
          >
            📢 Report Sighting
          </button>
          {currentUser && (currentUser.role === 'staff' || currentUser.role === 'admin') && (
            <button
              onClick={() => setCurrentTab('staff')}
              className={`suggestion-chip ${currentTab === 'staff' ? 'active' : ''}`}
              style={{ margin: 0, padding: '6px 16px' }}
            >
              🔍 Officer Portal
            </button>
          )}
          {currentUser && currentUser.role === 'admin' && (
            <button
              onClick={() => setCurrentTab('admin')}
              className={`suggestion-chip ${currentTab === 'admin' ? 'active' : ''}`}
              style={{ margin: 0, padding: '6px 16px' }}
            >
              ⚙️ Admin Panel
            </button>
          )}
        </div>

        <div>
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>
                Logged in as: <strong style={{ color: 'var(--parchment)' }}>{currentUser.name}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="suggestion-chip"
                style={{ margin: 0, padding: '4px 12px', fontSize: '13px' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setCurrentTab('report')}
              className="suggestion-chip"
              style={{ margin: 0, padding: '4px 16px', background: 'var(--moss-bright)', color: 'var(--canopy)', fontWeight: 'bold' }}
            >
              👤 Portal Sign In
            </button>
          )}
        </div>
      </div>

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

        {/* Dynamic Tab Switching */}
        {currentTab === 'advisor' && (
          <>
            <div className="section-header" style={{ marginBottom: '24px' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', margin: 0 }}>Conflict Risk Assessment</h1>
              <p style={{ color: 'var(--parchment-dim)', margin: '4px 0 0 0' }}>Evaluate regional threat levels based on local seasons, sightings, and active incidents.</p>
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
                loading={assessLoading}
                disabled={!selectedSpecies}
                error={assessError}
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
          </>
        )}

        {currentTab === 'report' && (
          <>
            {!currentUser ? (
              <Login onAuthSuccess={(user) => {
                setCurrentUser(user);
                setCurrentTab(user.role === 'admin' ? 'admin' : user.role === 'staff' ? 'staff' : 'report');
              }} />
            ) : (
              <VillagerPortal
                species={species}
                incidents={incidents}
                onReportSuccess={loadRecentIncidents}
              />
            )}
          </>
        )}

        {currentTab === 'staff' && currentUser && (currentUser.role === 'staff' || currentUser.role === 'admin') && (
          <StaffPortal />
        )}

        {currentTab === 'admin' && currentUser && currentUser.role === 'admin' && (
          <AdminPortal />
        )}

        <footer className="site-footer">
          <span>Human-Wildlife Conflict Risk Advisor</span>
          <span>Built with IBM watsonx · FastAPI · React</span>
        </footer>
      </main>
    </>
  )
}
