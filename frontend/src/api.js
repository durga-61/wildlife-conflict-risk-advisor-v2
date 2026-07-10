const BASE = import.meta.env.VITE_API_BASE || '/api'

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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handle(res)
}

export async function askQuestion(question) {
  const res = await fetch(`${BASE}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })
  return handle(res)
}
