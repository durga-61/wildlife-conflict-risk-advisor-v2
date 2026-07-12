import { useState, useEffect } from 'react'
import { fetchIncidents, verifyIncident } from '../api'
import SpeciesIcon from './SpeciesIcon'

export default function StaffPortal() {
  const [incidents, setIncidents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function loadQueue() {
    setLoading(true)
    setError(null)
    try {
      // Fetch incidents reported in the last 90 days (verified and unverified)
      const data = await fetchIncidents({ days: 90 })
      // Keep only unverified reports for the action queue
      setIncidents(data.incidents.filter((i) => !i.verified))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadQueue()
  }, [])

  async function handleVerify(id) {
    try {
      await verifyIncident(id)
      // Reload queue
      loadQueue()
    } catch (err) {
      setError(`Failed to verify: ${err.message}`)
    }
  }

  return (
    <>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', margin: 0 }}>Forest Department Staff Portal</h1>
        <p style={{ color: 'var(--parchment-dim)', margin: '4px 0 0 0' }}>Review and verify public wildlife conflict reports to trigger safety advisory alerts.</p>
      </div>

      <section className="section">
        <h2 className="section-title">Incident Verification Queue ({incidents.length} Pending)</h2>
        
        {error && <p className="error-note" style={{ marginBottom: '16px' }}>{error}</p>}
        {loading && <p style={{ color: 'var(--parchment-dim)' }}>Loading verification queue...</p>}

        {!loading && incidents.length === 0 && (
          <div className="panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--parchment-dim)' }}>
            All reports have been reviewed. No pending incidents in queue.
          </div>
        )}

        <div className="incident-feed">
          {incidents.map((incident) => (
            <div key={incident.id} className="panel incident-card" style={{ marginBottom: '16px', display: 'flex', gap: '20px' }}>
              <div className="incident-left" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px' }}>
                <div
                  className={`species-icon-wrap ${incident.severity}`}
                  style={{
                    background: 'var(--canopy)',
                    border: `1px solid ${
                      incident.severity === 'high'
                        ? 'var(--ember)'
                        : incident.severity === 'medium'
                        ? 'var(--amber)'
                        : 'var(--moss)'
                    }`,
                    borderRadius: '50%',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '48px',
                    height: '48px',
                  }}
                >
                  <SpeciesIcon icon={incident.species_key} className="species-card-icon" style={{ margin: 0 }} />
                </div>
                <span
                  className={`severity-badge ${incident.severity}`}
                  style={{
                    marginTop: '8px',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    textTransform: 'uppercase',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontWeight: '600',
                    background:
                      incident.severity === 'high'
                        ? 'rgba(193, 68, 14, 0.18)'
                        : incident.severity === 'medium'
                        ? 'rgba(217, 142, 47, 0.18)'
                        : 'rgba(127, 160, 132, 0.18)',
                    color:
                      incident.severity === 'high'
                        ? 'var(--ember)'
                        : incident.severity === 'medium'
                        ? 'var(--amber)'
                        : 'var(--moss-bright)',
                    border: `1px solid ${
                      incident.severity === 'high'
                        ? 'rgba(193, 68, 14, 0.3)'
                        : incident.severity === 'medium'
                        ? 'rgba(217, 142, 47, 0.3)'
                        : 'rgba(127, 160, 132, 0.3)'
                    }`
                  }}
                >
                  {incident.severity}
                </span>
              </div>

              <div className="incident-content" style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '20px' }}>
                    {incident.species_display_name} Sighting
                  </h3>
                  <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--mist)' }}>
                    Reported on: {incident.date_reported}
                  </span>
                </div>

                <div style={{ margin: '8px 0', fontSize: '14px' }}>
                  <p style={{ margin: '4px 0', color: 'var(--mist)' }}>
                    Location: <strong>{incident.region_name || `GPS (${incident.latitude}, ${incident.longitude})`}</strong>
                  </p>
                  <p style={{ margin: '4px 0', color: 'var(--parchment-dim)' }}>
                    Reporter: <span style={{ fontFamily: 'var(--font-mono)' }}>{incident.reported_by || 'Anonymous'}</span>
                  </p>
                </div>

                {incident.description && (
                  <p style={{ margin: '12px 0 0 0', padding: '10px', background: 'var(--canopy)', borderRadius: '4px', borderLeft: '3px solid var(--line)', color: 'var(--parchment)' }}>
                    {incident.description}
                  </p>
                )}

                {incident.photo_url && (
                  <div style={{ marginTop: '12px' }}>
                    <img
                      src={incident.photo_url}
                      alt="Incident attachment"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '240px',
                        borderRadius: '4px',
                        border: '1px solid var(--line)',
                        objectFit: 'cover'
                      }}
                    />
                  </div>
                )}

                <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => handleVerify(incident.id)}
                    className="btn-primary"
                    style={{ padding: '8px 20px', fontSize: '14px' }}
                  >
                    Approve & Verify Sighting
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
