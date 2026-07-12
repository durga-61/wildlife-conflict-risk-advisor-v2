import SpeciesIcon from './SpeciesIcon'

export default function IncidentList({ incidents }) {
  if (!incidents || incidents.length === 0) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '32px', color: 'var(--parchment-dim)' }}>
        No recent incidents reported in the last 90 days.
      </div>
    )
  }

  return (
    <div className="incident-feed">
      {incidents.map((incident) => (
        <div key={incident.id} className="panel incident-card" style={{ marginBottom: '16px', display: 'flex', gap: '20px' }}>
          <div className="incident-left" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '18px' }}>
                {incident.species_display_name} Sighting
              </h3>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span className="source-tag" style={{ margin: 0 }}>
                  {incident.verified ? '✓ Verified' : 'Pending Verification'}
                </span>
                <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--mist)' }}>
                  {incident.date_reported}
                </span>
              </div>
            </div>

            <p style={{ margin: '8px 0 0', fontSize: '14px', fontFamily: 'var(--font-mono)', color: 'var(--mist)' }}>
              Location: <strong>{incident.region_name || `GPS (${incident.latitude}, ${incident.longitude})`}</strong>
            </p>

            {incident.description && (
              <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--parchment-dim)' }}>
                {incident.description}
              </p>
            )}

            {incident.photo_url && (
              <div style={{ marginTop: '12px' }}>
                <img
                  src={incident.photo_url}
                  alt={`${incident.species_display_name} incident`}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '200px',
                    borderRadius: '4px',
                    border: '1px solid var(--line)',
                    objectFit: 'cover'
                  }}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
