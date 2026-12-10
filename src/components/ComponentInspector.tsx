import { AlertTriangle, Cpu, Power, Wrench } from 'lucide-react'
import { useHvac } from '../context/HvacContext'
import { COMPONENT_ENCYCLOPEDIA } from '../engine/educationalContent'
import type { ComponentId } from '../engine/hvacSimulation'
import { formatAirflow, formatDeltaTemp, formatPressure, formatTemp } from '../engine/units'

const COMPONENT_ORDER: ComponentId[] = [
  'compressor',
  'condenser',
  'condenserFan',
  'txv',
  'evaporator',
  'evaporatorBlower',
  'airFilter',
  'reversingValve',
]

export function ComponentInspector() {
  const {
    selectedComponent,
    setSelectedComponent,
    simInputs,
    simOutputs,
    updateSimInputs,
    unitSystem,
  } = useHvac()

  const info = COMPONENT_ENCYCLOPEDIA[selectedComponent]

  const renderQuickAction = () => {
    switch (selectedComponent) {
      case 'compressor':
        return (
          <button
            type="button"
            className={`btn ${simInputs.compressorOn ? 'btn-danger' : 'btn-success'}`}
            onClick={() => updateSimInputs({ compressorOn: !simInputs.compressorOn })}
          >
            <Power size={15} />
            {simInputs.compressorOn ? 'Turn Compressor OFF' : 'Turn Compressor ON'}
          </button>
        )
      case 'condenserFan':
        return (
          <button
            type="button"
            className={`btn ${simInputs.condenserFanOn ? 'btn-danger' : 'btn-success'}`}
            onClick={() => updateSimInputs({ condenserFanOn: !simInputs.condenserFanOn })}
          >
            <Power size={15} />
            {simInputs.condenserFanOn ? 'Turn Outdoor Fan OFF' : 'Turn Outdoor Fan ON'}
          </button>
        )
      case 'evaporatorBlower':
        return (
          <button
            type="button"
            className={`btn ${simInputs.evaporatorBlowerOn ? 'btn-danger' : 'btn-success'}`}
            onClick={() =>
              updateSimInputs({ evaporatorBlowerOn: !simInputs.evaporatorBlowerOn })
            }
          >
            <Power size={15} />
            {simInputs.evaporatorBlowerOn ? 'Turn Indoor Blower OFF' : 'Turn Indoor Blower ON'}
          </button>
        )
      case 'airFilter':
        return (
          <button
            type="button"
            className={`btn ${simInputs.filterState === 'clean' ? 'btn-danger' : 'btn-success'}`}
            onClick={() =>
              updateSimInputs({
                filterState: simInputs.filterState === 'clean' ? 'dirty' : 'clean',
              })
            }
          >
            <Wrench size={15} />
            {simInputs.filterState === 'clean' ? 'Simulate Dirty Filter' : 'Install Clean Filter'}
          </button>
        )
      case 'txv':
        return (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {(['normal', 'clogged', 'stuck_open'] as const).map((state) => (
              <button
                key={state}
                type="button"
                className={`preset-btn ${simInputs.txvState === state ? 'active' : ''}`}
                onClick={() => updateSimInputs({ txvState: state })}
              >
                {state === 'normal' ? 'Normal' : state === 'clogged' ? 'Clogged' : 'Stuck Open'}
              </button>
            ))}
          </div>
        )
      case 'reversingValve':
        return (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              updateSimInputs({
                mode: simInputs.mode === 'cooling' ? 'heating' : 'cooling',
                outdoorTempF: simInputs.mode === 'cooling' ? 42 : 95,
                indoorTempF: simInputs.mode === 'cooling' ? 68 : 75,
              })
            }
          >
            Switch to {simInputs.mode === 'cooling' ? 'Heat Pump (Heating)' : 'AC (Cooling)'}
          </button>
        )
      default:
        return null
    }
  }

  return (
    <div className="card">
      <div className="preset-row" style={{ marginBottom: '0.9rem' }}>
        {COMPONENT_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`preset-btn ${selectedComponent === id ? 'active' : ''}`}
            onClick={() => setSelectedComponent(id)}
          >
            {COMPONENT_ENCYCLOPEDIA[id].name}
          </button>
        ))}
      </div>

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
        <div>
          <span className="badge">{info.location}</span>
          <h3 style={{ margin: '0.35rem 0 0', fontSize: '1.2rem' }}>{info.name}</h3>
        </div>
        {renderQuickAction()}
      </div>

      <div
        style={{
          padding: '0.75rem',
          borderRadius: '9px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          marginBottom: '0.85rem',
          fontSize: '0.88rem',
        }}
      >
        <strong>Beginner Analogy:</strong> {info.analogy}
      </div>

      <p style={{ margin: '0 0 0.85rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        {info.summary}
      </p>

      <div className="metrics-grid" style={{ marginBottom: '0.85rem' }}>
        <div className="metric-box">
          <span className="metric-label">Entering State</span>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{info.enteringState}</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Leaving State</span>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{info.leavingState}</span>
        </div>
      </div>

      <div
        style={{
          padding: '0.75rem',
          borderRadius: '9px',
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          marginBottom: '0.9rem',
          fontSize: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#fcd34d', marginBottom: '0.2rem' }}>
          <AlertTriangle size={15} />
          What happens if it turns off / fails?
        </div>
        {info.whenTurnedOff}
      </div>

      <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <Cpu size={14} /> Live System Telemetry
      </h4>
      <div className="metrics-grid">
        <div className="metric-box">
          <span className="metric-label">Suction Pressure</span>
          <span className="metric-value" style={{ color: '#38bdf8' }}>
            {formatPressure(simOutputs.suctionPressurePsi, unitSystem)}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Discharge Pressure</span>
          <span className="metric-value" style={{ color: '#f87171' }}>
            {formatPressure(simOutputs.dischargePressurePsi, unitSystem)}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Superheat</span>
          <span className="metric-value">
            {formatDeltaTemp(simOutputs.superheatF, unitSystem)}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Supply Air</span>
          <span className="metric-value">
            {formatTemp(simOutputs.supplyAirTempF, unitSystem)}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Indoor Airflow</span>
          <span className="metric-value">
            {formatAirflow(simOutputs.indoorAirflowCfm, unitSystem)}
          </span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Efficiency (COP)</span>
          <span className="metric-value">{simOutputs.cop.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
