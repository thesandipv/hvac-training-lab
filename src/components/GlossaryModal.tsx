import { BookOpen, X } from 'lucide-react'
import { useHvac } from '../context/HvacContext'
import { GLOSSARY_ITEMS } from '../engine/educationalContent'

export function GlossaryModal() {
  const { glossaryOpen, setGlossaryOpen } = useHvac()
  if (!glossaryOpen) return null

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="HVAC Beginner Glossary"
      onClick={() => setGlossaryOpen(false)}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={20} color="#38bdf8" />
            HVAC Beginner Glossary
          </h2>
          <button
            type="button"
            className="btn"
            onClick={() => setGlossaryOpen(false)}
            aria-label="Close glossary"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {GLOSSARY_ITEMS.map((item) => (
            <div
              key={item.term}
              style={{
                padding: '0.75rem',
                borderRadius: '9px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontWeight: 700, color: '#38bdf8', marginBottom: '0.2rem' }}>
                {item.term}
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {item.definition}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
