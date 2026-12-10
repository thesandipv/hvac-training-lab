import { useState } from 'react'
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { QUIZ_QUESTIONS } from '../engine/educationalContent'

export function KnowledgeQuiz() {
  const [answers, setAnswers] = useState<Record<string, number>>({})

  const answeredCount = Object.keys(answers).length
  const score = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0)
  }, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 880, margin: '0 auto' }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Award size={22} color="#38bdf8" />
          <div>
            <div style={{ fontWeight: 700 }}>HVAC Fundamentals Knowledge Check</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Score: {score} / {QUIZ_QUESTIONS.length} ({answeredCount} answered)
            </div>
          </div>
        </div>
        <button type="button" className="btn" onClick={() => setAnswers({})}>
          <RotateCcw size={14} /> Reset Quiz
        </button>
      </div>

      {QUIZ_QUESTIONS.map((q, idx) => {
        const chosen = answers[q.id]
        const isAnswered = chosen !== undefined

        return (
          <div key={q.id} className="card">
            <div style={{ fontWeight: 700, marginBottom: '0.75rem', fontSize: '0.98rem' }}>
              {idx + 1}. {q.question}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {q.options.map((opt, optIdx) => {
                const isSelected = chosen === optIdx
                const isCorrect = optIdx === q.correctIndex

                let bg = 'var(--bg-elevated)'
                let border = 'var(--border)'
                if (isAnswered) {
                  if (isCorrect) {
                    bg = 'rgba(16, 185, 129, 0.14)'
                    border = 'rgba(16, 185, 129, 0.55)'
                  } else if (isSelected) {
                    bg = 'rgba(239, 68, 68, 0.14)'
                    border = 'rgba(239, 68, 68, 0.55)'
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    style={{
                      textAlign: 'left',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      background: bg,
                      border: `1px solid ${border}`,
                      color: 'var(--text)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      fontSize: '0.88rem',
                    }}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2 size={16} color="#10b981" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle size={16} color="#ef4444" />}
                  </button>
                )
              })}
            </div>

            {isAnswered && (
              <div
                style={{
                  marginTop: '0.75rem',
                  padding: '0.65rem 0.8rem',
                  borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.08)',
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                }}
              >
                <strong style={{ color: 'var(--text)' }}>Explanation:</strong> {q.explanation}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
