import { useState, useEffect } from 'react'
import { fetchUsers, updateUserRole, fetchAnalytics } from '../api'

export default function AdminPortal() {
  const [users, setUsers] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const usersData = await fetchUsers()
      setUsers(usersData)
      const analyticsData = await fetchAnalytics()
      setAnalytics(analyticsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleRoleChange(userId, newRole) {
    try {
      await updateUserRole(userId, newRole)
      // Update state locally
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)))
    } catch (err) {
      setError(`Failed to update role: ${err.message}`)
    }
  }

  return (
    <>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', margin: 0 }}>Administrator Portal</h1>
        <p style={{ color: 'var(--parchment-dim)', margin: '4px 0 0 0' }}>Manage system roles, monitor conflict statistics, and analyze hotspots.</p>
      </div>

      {error && <p className="error-note" style={{ marginBottom: '16px' }}>{error}</p>}
      {loading && <p style={{ color: 'var(--parchment-dim)' }}>Loading system dashboards...</p>}

      {!loading && analytics && (
        <section className="section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--parchment-dim)' }}>Total Incidents</h4>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontFamily: 'var(--font-display)', fontWeight: 'bold', color: 'var(--parchment)' }}>
              {analytics.total_incidents}
            </p>
          </div>
          <div className="panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--parchment-dim)' }}>Pending Verification</h4>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontFamily: 'var(--font-display)', fontWeight: 'bold', color: 'var(--ember)' }}>
              {analytics.unverified_incidents}
            </p>
          </div>
          <div className="panel" style={{ padding: '20px', textAlign: 'center' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--parchment-dim)' }}>Registered Users</h4>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontFamily: 'var(--font-display)', fontWeight: 'bold', color: 'var(--moss-bright)' }}>
              {users.length}
            </p>
          </div>
        </section>
      )}

      <section className="section">
        <h2 className="section-title">User Role Management</h2>
        <div className="panel" style={{ overflowX: 'auto', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--parchment-dim)' }}>
                <th style={{ padding: '12px' }}>Name</th>
                <th style={{ padding: '12px' }}>Email</th>
                <th style={{ padding: '12px' }}>Region</th>
                <th style={{ padding: '12px' }}>Current Role</th>
                <th style={{ padding: '12px' }}>Change Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid var(--line)', color: 'var(--parchment)' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{user.name}</td>
                  <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{user.email}</td>
                  <td style={{ padding: '12px' }}>{user.region || '—'}</td>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)',
                        background:
                          user.role === 'admin'
                            ? 'rgba(193, 68, 14, 0.15)'
                            : user.role === 'staff'
                            ? 'rgba(217, 142, 47, 0.15)'
                            : 'rgba(127, 160, 132, 0.15)',
                        color:
                          user.role === 'admin'
                            ? 'var(--ember)'
                            : user.role === 'staff'
                            ? 'var(--amber)'
                            : 'var(--moss-bright)',
                      }}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      style={{
                        background: 'var(--canopy)',
                        color: 'var(--parchment)',
                        border: '1px solid var(--line)',
                        borderRadius: '4px',
                        padding: '4px 8px',
                        fontSize: '13px'
                      }}
                    >
                      <option value="villager">Villager</option>
                      <option value="staff">Forest Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
