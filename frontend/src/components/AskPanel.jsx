import { useState } from 'react'
import { askQuestion } from '../api'

const SUGGESTIONS = [
  'What should I do if a leopard is sighted near my village at dusk?',
  'How can I protect my crops from wild boar during sowing season?',
  'What are the warning signs of elephant presence near farmland?',
]

export default function AskPanel() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)
  const [source, setSource] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function submit(q) {
    const query = (q ?? question).trim()
    if (!query) return
    setLoading(true)
    setError(null)
    try {
      const res = await askQuestion(query)
      setAnswer(res.answer)
      setSource(res.source)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel">
      <div className="suggestions">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="suggestion-chip" onClick={() => { setQuestion(s); submit(s) }}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="ask-form"
        onSubmit={(e) => { e.preventDefault(); submit() }}
      >
        <input
          type="text"
          placeholder="Ask about a species, season, or situation…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Asking…' : 'Ask'}
        </button>
      </form>

      {error && <p className="error-note">{error}</p>}

      {answer && (
        <div>
          <span className="source-tag">
            {source === 'granite' ? 'IBM watsonx / Granite' : 'Local knowledge base'}
          </span>
          <div className="answer-box">{answer}</div>
        </div>
      )}
    </div>
  )
}
