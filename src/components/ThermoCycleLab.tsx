import { useState } from 'react'
import { Flame, Snowflake, TrendingUp } from 'lucide-react'
import { useHvac } from '../context/HvacContext'
import { CYCLE_STAGES } from '../engine/educationalContent'
import { formatCapacity, formatDeltaTemp, formatPressure, formatTemp } from '../engine/units'

// Map Enthalpy (200..520 kJ/kg) and Pressure (20..620 PSI) into SVG coordinates
function mapPhToSvg(enthalpy: number, pressurePsi: number) {
  const x = 65 + ((enthalpy - 200) / 320) * 490
  const y = 325 - ((Math.min(620, Math.max(20, pressurePsi)) - 20) / 600) * 280
  return { x, y }
}

// Saturation dome path points (approximate R-410A envelope for educational P-h visualization)
const DOME_PATH = [
  [210, 40],
  [230, 110],
  [255, 220],
  [280, 360],
  [308, 490],
  [345, 565], // Critical point
  [382, 490],
  [405, 360],
  [418, 220],
  [422, 110],
  [420, 40],
]
  .map(([h, p], idx) => {
    const pt = mapPhToSvg(h, p)
    return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
  })
  .join(' ')

export function ThermoCycleLab() {
  const { simInputs, simOutputs, updateSimInputs, unitSystem } = useHvac()
  const [activeStage, setActiveStage] = useState<1 | 2 | 3 | 4>(1)

  const stageInfo = CYCLE_STAGES.find((s) => s.stage === activeStage) ?? CYCLE_STAGES[0]
  const pts = simOutputs.phPoints.map((p) => ({
    ...p,
    ...mapPhToSvg(p.enthalpyKjKg, p.pressurePsi),
  }))

  const stageFrom = pts.find((p) => p.id === stageInfo.fromPoint)
  const stageTo = pts.find((p) => p.id === stageInfo.toPoint)

  return (
    <div className="grid-2">
      {/* Left: Interactive P-h Diagram */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.75rem',
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>
            <TrendingUp size={18} color="#38bdf8" />
            Pressure–Enthalpy (P–h) Cycle Diagram
          </h3>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className={`preset-btn ${simInputs.mode === 'cooling' ? 'active' : ''}`}
              onClick={() =>
                updateSimInputs({
                  mode: 'cooling',
                  outdoorTempF: 95,
                  indoorTempF: 75,
                })
              }
            >
              <Snowflake size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
              Cooling Mode
            </button>
            <button
              type="button"
              className={`preset-btn ${simInputs.mode === 'heating' ? 'active' : ''}`}
              onClick={() =>
                updateSimInputs({
                  mode: 'heating',
                  outdoorTempF: 42,
                  indoorTempF: 68,
                })
              }
            >
              <Flame size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
              Heat Pump Mode
            </button>
          </div>
        </div>

        <svg
          viewBox="0 0 600 370"
          style={{
            width: '100%',
            height: 'auto',
            background: '#09101d',
            borderRadius: '10px',
            border: '1px solid #1e293b',
            display: 'block',
          }}
          role="img"
          aria-label="Pressure-Enthalpy refrigeration cycle diagram"
        >
          {/* Grid lines */}
          {[100, 200, 300, 400, 500].map((psi) => {
            const { y } = mapPhToSvg(200, psi)
            return (
              <g key={psi}>
                <line x1="65" y1={y} x2="555" y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                <text x="58" y={y + 4} fill="#64748b" fontSize="10" textAnchor="end">
                  {unitSystem === 'metric' ? `${(psi * 0.0689).toFixed(0)}b` : `${psi}`}
                </text>
              </g>
            )
          })}

          {/* Axes */}
          <line x1="65" y1="35" x2="65" y2="325" stroke="#475569" strokeWidth="1.5" />
          <line x1="65" y1="325" x2="555" y2="325" stroke="#475569" strokeWidth="1.5" />
          <text x="310" y="352" fill="#94a3b8" fontSize="11" textAnchor="middle" fontWeight="600">
            Enthalpy / Heat Energy (h, kJ/kg) →
          </text>
          <text
            x="18"
            y="185"
            fill="#94a3b8"
            fontSize="11"
            textAnchor="middle"
            fontWeight="600"
            transform="rotate(-90 18 185)"
          >
            Pressure ({unitSystem === 'metric' ? 'bar' : 'PSI'}) →
          </text>

          {/* Saturation Dome */}
          <path d={DOME_PATH} fill="rgba(56, 189, 248, 0.07)" stroke="#475569" strokeWidth="2" />
          <text x="150" y="130" fill="#38bdf8" fontSize="10" fontWeight="600">
            Subcooled
          </text>
          <text x="150" y="143" fill="#38bdf8" fontSize="10">
            Liquid
          </text>
          <text x="340" y="245" fill="#94a3b8" fontSize="10" textAnchor="middle">
            Two-Phase Mixture
          </text>
          <text x="340" y="258" fill="#64748b" fontSize="9" textAnchor="middle">
            (Liquid + Vapor Boiling/Condensing)
          </text>
          <text x="495" y="130" fill="#f59e0b" fontSize="10" fontWeight="600">
            Superheated
          </text>
          <text x="495" y="143" fill="#f59e0b" fontSize="10">
            Vapor
          </text>

          {/* Cycle Polygon */}
          {simInputs.compressorOn && (
            <>
              <polygon
                points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="rgba(14, 165, 233, 0.12)"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />
              {stageFrom && stageTo && (
                <line
                  x1={stageFrom.x}
                  y1={stageFrom.y}
                  x2={stageTo.x}
                  y2={stageTo.y}
                  stroke="#fbbf24"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              )}
            </>
          )}

          {/* Cycle State Nodes */}
          {pts.map((pt) => (
            <g key={pt.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="7"
                fill={pt.id === '2' ? '#ef4444' : pt.id === '3' ? '#f59e0b' : '#38bdf8'}
                stroke="#09101d"
                strokeWidth="2"
              />
              <text
                x={pt.x + (pt.id === '1' || pt.id === '2' ? 12 : -12)}
                y={pt.y - 8}
                fill="#f8fafc"
                fontSize="11"
                fontWeight="700"
                textAnchor={pt.id === '1' || pt.id === '2' ? 'start' : 'end'}
              >
                {pt.id} ({formatTemp(pt.tempF, unitSystem, 0)})
              </text>
            </g>
          ))}
        </svg>

        {/* Temperature Controls to see P-h cycle shift live */}
        <div className="grid-2-equal" style={{ marginTop: '1rem' }}>
          <div className="control-group" style={{ marginBottom: 0 }}>
            <div className="control-label">
              <span>Outdoor Temperature</span>
              <span>{formatTemp(simInputs.outdoorTempF, unitSystem, 0)}</span>
            </div>
            <input
              type="range"
              min={20}
              max={115}
              value={simInputs.outdoorTempF}
              onChange={(e) => updateSimInputs({ outdoorTempF: Number(e.target.value) })}
            />
            <span className="control-hint">
              Hotter outdoors increases compressor lift & reduces COP.
            </span>
          </div>

          <div className="control-group" style={{ marginBottom: 0 }}>
            <div className="control-label">
              <span>Indoor Return Temp</span>
              <span>{formatTemp(simInputs.indoorTempF, unitSystem, 0)}</span>
            </div>
            <input
              type="range"
              min={58}
              max={88}
              value={simInputs.indoorTempF}
              onChange={(e) => updateSimInputs({ indoorTempF: Number(e.target.value) })}
            />
            <span className="control-hint">
              Warmer return air raises suction pressure & heat absorption.
            </span>
          </div>
        </div>
      </div>

      {/* Right: 4-Stage Stepper + Energy Balance */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="card">
          <h3 className="card-title">4 Stages of the Vapor-Compression Cycle</h3>
          <div className="preset-row">
            {CYCLE_STAGES.map((stage) => (
              <button
                key={stage.stage}
                type="button"
                className={`preset-btn ${activeStage === stage.stage ? 'active' : ''}`}
                onClick={() => setActiveStage(stage.stage)}
              >
                {stage.title}
              </button>
            ))}
          </div>

          <div
            style={{
              padding: '0.9rem',
              borderRadius: '10px',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              marginBottom: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <strong style={{ color: '#fbbf24', fontSize: '1rem' }}>{stageInfo.title}</strong>
              <span className="badge">{stageInfo.component}</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#38bdf8', fontWeight: 600, marginBottom: '0.45rem' }}>
              {stageInfo.processName}
            </div>
            <p style={{ margin: '0 0 0.6rem', fontSize: '0.9rem' }}>{stageInfo.whatHappens}</p>
            <div
              style={{
                padding: '0.6rem',
                borderRadius: '7px',
                background: 'rgba(56, 189, 248, 0.08)',
                fontSize: '0.83rem',
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>Thermodynamic Rule:</strong>{' '}
              {stageInfo.thermoRule}
            </div>
          </div>

          {/* Superheat & Subcooling Explainers */}
          <div className="metrics-grid">
            <div className="metric-box">
              <span className="metric-label">Superheat (Safety Buffer)</span>
              <span className="metric-value" style={{ color: '#38bdf8' }}>
                {formatDeltaTemp(simOutputs.superheatF, unitSystem)}
              </span>
              <span className="control-hint">Vapor above boiling pt before compressor</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Subcooling (Liquid Seal)</span>
              <span className="metric-value" style={{ color: '#f59e0b' }}>
                {formatDeltaTemp(simOutputs.subcoolingF, unitSystem)}
              </span>
              <span className="control-hint">Liquid below condensing pt before TXV</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Low / High Pressure</span>
              <span className="metric-value" style={{ fontSize: '0.92rem' }}>
                {formatPressure(simOutputs.suctionPressurePsi, unitSystem)} /{' '}
                {formatPressure(simOutputs.dischargePressurePsi, unitSystem)}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Capacity & COP</span>
              <span className="metric-value" style={{ fontSize: '0.92rem', color: '#10b981' }}>
                {formatCapacity(simOutputs.capacityBtuHr, unitSystem)} · COP {simOutputs.cop.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
