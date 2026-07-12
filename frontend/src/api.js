const BASE = import.meta.env.VITE_API_BASE || '/api'

function getAuthHeaders(headers = {}) {
  const token = localStorage.getItem('token')
  if (token) {
    return {
      ...headers,
      'Authorization': `Bearer ${token}`
    }
  }
  return headers
}

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed (${res.status})`)
  }
  return res.json()
}

export async function checkHealth() {
  const res = await fetch(`${BASE}/health`)
  return handle(res)
}

export async function fetchSpecies() {
  const res = await fetch(`${BASE}/species`)
  return handle(res)
}

export async function assessRisk(payload) {
  const res = await fetch(`${BASE}/assess`, {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })
  return handle(res)
}

export async function askQuestion(question) {
  const res = await fetch(`${BASE}/ask`, {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ question }),
  })
  return handle(res)
}

export async function submitIncident(formData) {
  const res = await fetch(`${BASE}/incidents`, {
    method: 'POST',
    headers: getAuthHeaders(), // browser sets boundary for multipart
    body: formData,
  })
  return handle(res)
}

export async function fetchIncidents(params = {}) {
  const query = new URLSearchParams()
  if (params.species) query.append('species', params.species)
  if (params.days) query.append('days', params.days)
  if (params.verified_only) query.append('verified_only', params.verified_only)
  if (params.limit) query.append('limit', params.limit)
  
  const res = await fetch(`${BASE}/incidents?${query.toString()}`, {
    headers: getAuthHeaders()
  })
  return handle(res)
}

// ── Auth API Calls ────────────────────────────────────────────────

export async function loginUser(email, password) {
  const params = new URLSearchParams()
  params.append('username', email)
  params.append('password', password)

  const res = await fetch(`${BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })
  return handle(res)
}

export async function registerUser(name, email, password, region) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, region }),
  })
  return handle(res)
}

// ── Admin API Calls ───────────────────────────────────────────────

export async function fetchUsers() {
  const res = await fetch(`${BASE}/admin/users`, {
    headers: getAuthHeaders()
  })
  return handle(res)
}

export async function updateUserRole(userId, role) {
  const res = await fetch(`${BASE}/admin/users/${userId}/role?role=${encodeURIComponent(role)}`, {
    method: 'PATCH',
    headers: getAuthHeaders()
  })
  return handle(res)
}

export async function fetchAnalytics() {
  const res = await fetch(`${BASE}/admin/analytics`, {
    headers: getAuthHeaders()
  })
  return handle(res)
}

// ── Incident Management ──────────────────────────────────────────

export async function verifyIncident(incidentId) {
  const res = await fetch(`${BASE}/incidents/${incidentId}/verify`, {
    method: 'PATCH',
    headers: getAuthHeaders()
  })
  return handle(res)
}
