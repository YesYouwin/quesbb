import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Layout from './components/Layout'
import supabase from './supabase'
import './css/admin.css'

type SubjectOption = {
  id: string
  subject_short_name: string
  subject_full_name: string
}

type Status = { type: 'ok' | 'error'; text: string } | null

function AddQuestion() {
  const navigate = useNavigate()

  const [subjects, setSubjects] = useState<SubjectOption[]>([])
  const [subject, setSubject] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [xp, setXp] = useState('10')
  const [unit, setUnit] = useState('1')
  const [showPreview, setShowPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  useEffect(() => {
    supabase
      .from('subject')
      .select('id, subject_short_name, subject_full_name')
      .order('subject_short_name', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setStatus({ type: 'error', text: `Could not load subjects: ${error.message}` })
        } else {
          setSubjects(data ?? [])
        }
      })
  }, [])

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus(null)

    const xpNum = Number(xp)
    const unitNum = Number(unit)

    if (!subject) {
      setStatus({ type: 'error', text: 'Please choose a subject.' })
      return
    }
    if (!question.trim() || !answer.trim()) {
      setStatus({ type: 'error', text: 'The question and answer cannot be empty.' })
      return
    }
    if (!Number.isInteger(xpNum) || xpNum < 0 || !Number.isInteger(unitNum) || unitNum < 0) {
      setStatus({ type: 'error', text: 'XP and unit must be whole numbers, 0 or higher.' })
      return
    }

    setSaving(true)

    const { error } = await supabase.from('questions').insert({
      question: question.trim(),
      answer: answer.trim(),
      xp: xpNum,
      unit: unitNum,
      subject,
    })

    setSaving(false)

    if (error) {
      setStatus({ type: 'error', text: `Could not save: ${error.message}` })
      return
    }

    setStatus({ type: 'ok', text: 'Question saved. Add another below.' })
    setQuestion('')
    setAnswer('')
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <Layout>
      <div className="admin-page">
        <div className="admin-card">
          <h1 className="admin-title">Add a Question</h1>
          <p className="admin-subtitle">Questions are saved straight to the database.</p>

          {status && <p className={`admin-status ${status.type}`}>{status.text}</p>}

          <form className="admin-form" onSubmit={handleSave}>
            <label className="admin-field">
              Subject
              <select value={subject} onChange={(e) => setSubject(e.target.value)} required>
                <option value="">Select a subject...</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject_short_name} - {s.subject_full_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              Question
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                required
              />
            </label>

            <div className="admin-field">
              <div className="admin-label-row">
                <label htmlFor="answer">Answer</label>
                <button
                  type="button"
                  className="admin-button secondary small"
                  onClick={() => setShowPreview((p) => !p)}
                >
                  {showPreview ? 'Hide preview' : 'Show preview'}
                </button>
              </div>
              <textarea
                id="answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={8}
                required
              />
              <span className="admin-hint">Markdown is supported (lists, **bold**, tables, `code`).</span>

              {showPreview && (
                <div className="admin-preview">
                  {answer.trim() ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
                  ) : (
                    <p className="admin-hint">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>

            <div className="admin-row">
              <label className="admin-field">
                XP
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={xp}
                  onChange={(e) => setXp(e.target.value)}
                  required
                />
              </label>

              <label className="admin-field">
                Unit
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="admin-actions">
              <button type="button" className="admin-button secondary" onClick={handleSignOut}>
                Log out
              </button>
              <button type="submit" className="admin-button" disabled={saving}>
                {saving ? 'Saving...' : 'Save question'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default AddQuestion