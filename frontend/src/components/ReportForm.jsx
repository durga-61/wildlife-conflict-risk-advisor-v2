import { useState } from 'react'
import { submitIncident } from '../api'

const SEVERITIES = [
  { key: 'low', label: 'Low Severity' },
  { key: 'medium', label: 'Medium Severity' },
  { key: 'high', label: 'High Severity' },
]

export default function ReportForm({ speciesList, onReportSuccess }) {
  const [species, setSpecies] = useState(speciesList[0]?.key || '')
  const [regionName, setRegionName] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [dateReported, setDateReported] = useState(new Date().toISOString().split('T')[0])
  const [severity, setSeverity] = useState('medium')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Use browser geolocation to fill in coordinates
  function handleUseGps() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }
    setGpsLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6))
        setLongitude(position.coords.longitude.toFixed(6))
        setGpsLoading(false)
      },
      (err) => {
        setError(`Failed to retrieve location: ${err.message}`)
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (file) {
      setPhoto(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result)
      }
      reader.readAsDataURL(file)
    } else {
      setPhoto(null)
      setPhotoPreview(null)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!regionName && (!latitude || !longitude)) {
      setError('Please provide either a region name or GPS coordinates')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const formData = new FormData()
      formData.append('species', species)
      if (regionName) formData.append('region_name', regionName)
      if (latitude) formData.append('latitude', parseFloat(latitude))
      if (longitude) formData.append('longitude', parseFloat(longitude))
      formData.append('date_reported', dateReported)
      formData.append('severity', severity)
      if (description) formData.append('description', description)
      if (photo) formData.append('photo', photo)

      const result = await submitIncident(formData)
      setSuccess(true)
      // Reset form fields
      setRegionName('')
      setLatitude('')
      setLongitude('')
      setDescription('')
      setPhoto(null)
      setPhotoPreview(null)
      if (onReportSuccess) onReportSuccess(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="panel report-form" onSubmit={handleSubmit}>
      {success && (
        <div className="success-note" style={{ color: 'var(--moss-bright)', marginBottom: '16px' }}>
          <strong>✓ Success:</strong> Sighting reported and queued for verification.
        </div>
      )}
      {error && <p className="error-note" style={{ marginBottom: '16px' }}>{error}</p>}

      <div className="field-row">
        <div className="field">
          <label htmlFor="report-species">Species Spotted</label>
          <select
            id="report-species"
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
          >
            {speciesList.map((s) => (
              <option key={s.key} value={s.key}>{s.display_name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="report-date">Date of Incident</label>
          <input
            id="report-date"
            type="date"
            value={dateReported}
            onChange={(e) => setDateReported(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="report-region">Region / Location Description</label>
          <input
            id="report-region"
            type="text"
            placeholder="e.g. Wayanad village boundaries"
            value={regionName}
            onChange={(e) => setRegionName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="report-severity">Severity / Threat Level</label>
          <select
            id="report-severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            {SEVERITIES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-row" style={{ alignItems: 'flex-end' }}>
        <div className="field">
          <label htmlFor="report-lat">Latitude (Optional)</label>
          <input
            id="report-lat"
            type="number"
            step="0.000001"
            placeholder="e.g. 11.6024"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="report-lng">Longitude (Optional)</label>
          <input
            id="report-lng"
            type="number"
            step="0.000001"
            placeholder="e.g. 76.0825"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="suggestion-chip gps-btn"
          onClick={handleUseGps}
          disabled={gpsLoading}
          style={{ height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {gpsLoading ? 'Locating...' : '📍 Use my GPS'}
        </button>
      </div>

      <div className="field" style={{ marginTop: '16px' }}>
        <label htmlFor="report-desc">Incident details / Behaviour description</label>
        <textarea
          id="report-desc"
          rows="3"
          placeholder="Describe animal behavior, group size, or damage caused..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            background: 'var(--canopy)',
            border: '1px solid var(--line)',
            borderRadius: '4px',
            color: 'var(--parchment)',
            padding: '10px 12px',
            fontSize: '14px',
            fontFamily: 'var(--font-body)',
            resize: 'vertical'
          }}
        />
      </div>

      <div className="field" style={{ marginTop: '16px' }}>
        <label htmlFor="report-photo">Attach photo (Optional)</label>
        <input
          id="report-photo"
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          style={{ display: 'none' }}
        />
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '4px' }}>
          <button
            type="button"
            className="suggestion-chip"
            onClick={() => document.getElementById('report-photo').click()}
          >
            Choose Image File
          </button>
          {photoPreview && (
            <div className="photo-preview-container">
              <img
                src={photoPreview}
                alt="Upload Preview"
                style={{ width: '60px', height: '60px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--line)' }}
              />
              <button
                type="button"
                onClick={() => { setPhoto(null); setPhotoPreview(null); }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ember)',
                  fontSize: '12px',
                  cursor: 'pointer',
                  marginLeft: '8px'
                }}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        style={{ marginTop: '24px', width: '100%' }}
      >
        {loading ? 'Submitting Sighting...' : 'Submit Incident Report'}
      </button>
    </form>
  )
}
