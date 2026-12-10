import { AlertOctagon, CheckCircle2, RotateCcw, Zap } from 'lucide-react'
import { useHvac } from '../context/HvacContext'
import { FAULT_PRESETS } from '../engine/educationalContent'
import {
  formatAirflow,
  formatCapacity,
  formatDeltaTemp,
  formatPressure,
  formatTemp,
} from '../engine/units'
import { HvacSystemDiagram } from './HvacSystemDiagram'

export function FaultSimulator() {
  const { simInputs, simOutputs, updateSimInputs, resetSimulation, unitSystem } = useHvac()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Scenario Presets */}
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
            <Zap size={18} color="#f59e0b" />
            Fault Scenarios: "What Happens If a Component Turns Off?"
          </h3>
          <button type="button" className="btn" onClick={resetSimulation}>
            <RotateCcw size={14} /> Reset Normal
          </button>
        </div>

        <div className="preset-row" style={{ marginBottom: 0 }}>
          {FAULT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-btn"
              onClick={() => updateSimInputs(preset.patch)}
              title={preset.description}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Schematic + Controls & Chain Reaction */}
      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <HvacSystemDiagram />

          {/* Live Diagnostic Gauges */}
          <div className="card">
            <h3 className="card-title">Live Diagnostic Readings</h3>
            <div className="metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Suction Pressure</span>
                <span className="metric-value" style={{ color: '#38bdf8' }}>
                  {formatPressure(simOutputs.suctionPressurePsi, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Discharge (Head)</span>
                <span
                  className="metric-value"
                  style={{ color: simOutputs.highPressureTrip ? '#ef4444' : '#f87171' }}
                >
                  {formatPressure(simOutputs.dischargePressurePsi, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Supply Air Temp</span>
                <span className="metric-value">
                  {formatTemp(simOutputs.supplyAirTempF, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Air ΔT</span>
                <span className="metric-value">
                  {formatDeltaTemp(simOutputs.airDeltaTF, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Superheat</span>
                <span
                  className="metric-value"
                  style={{ color: simOutputs.liquidFloodbackRisk ? '#ef4444' : 'var(--text)' }}
                >
                  {formatDeltaTemp(simOutputs.superheatF, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Indoor Airflow</span>
                <span className="metric-value">
                  {formatAirflow(simOutputs.indoorAirflowCfm, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Cooling/Heat Output</span>
                <span className="metric-value" style={{ color: '#10b981' }}>
                  {formatCapacity(simOutputs.capacityBtuHr, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">COP / Power</span>
                <span className="metric-value">
                  {simOutputs.cop.toFixed(2)} · {simOutputs.powerKw.toFixed(2)} kW
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Component Toggles + Cause-and-Effect Chain */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3 className="card-title">Component Power & Fault Controls</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div className="toggle-row">
                <div>
                  <strong>Compressor</strong>
                  <div className="control-hint">Pumps refrigerant through the loop</div>
                </div>
                <button
                  type="button"
                  className={`btn ${simInputs.compressorOn ? 'btn-success' : 'btn-danger'}`}
                  onClick={() => updateSimInputs({ compressorOn: !simInputs.compressorOn })}
                >
                  {simInputs.compressorOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="toggle-row">
                <div>
                  <strong>Outdoor Condenser Fan</strong>
                  <div className="control-hint">Rejects heat to outdoor air</div>
                </div>
                <button
                  type="button"
                  className={`btn ${simInputs.condenserFanOn ? 'btn-success' : 'btn-danger'}`}
                  onClick={() => updateSimInputs({ condenserFanOn: !simInputs.condenserFanOn })}
                >
                  {simInputs.condenserFanOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="toggle-row">
                <div>
                  <strong>Indoor Blower Fan</strong>
                  <div className="control-hint">Moves room air over evaporator</div>
                </div>
                <button
                  type="button"
                  className={`btn ${simInputs.evaporatorBlowerOn ? 'btn-success' : 'btn-danger'}`}
                  onClick={() =>
                    updateSimInputs({ evaporatorBlowerOn: !simInputs.evaporatorBlowerOn })
                  }
                >
                  {simInputs.evaporatorBlowerOn ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="toggle-row">
                <div>
                  <strong>Air Filter Condition</strong>
                  <div className="control-hint">Dirty filter cuts airflow by ~45%</div>
                </div>
                <button
                  type="button"
                  className={`btn ${simInputs.filterState === 'clean' ? 'btn-success' : 'btn-danger'}`}
                  onClick={() =>
                    updateSimInputs({
                      filterState: simInputs.filterState === 'clean' ? 'dirty' : 'clean',
                    })
                  }
                >
                  {simInputs.filterState === 'clean' ? 'Clean' : 'Dirty'}
                </button>
              </div>

              <div className="toggle-row">
                <div>
                  <strong>Expansion Valve (TXV)</strong>
                  <div className="control-hint">Meters liquid into evaporator</div>
                </div>
                <select
                  className="select-input"
                  style={{ width: 'auto' }}
                  value={simInputs.txvState}
                  onChange={(e) =>
                    updateSimInputs({
                      txvState: e.target.value as typeof simInputs.txvState,
                    })
                  }
                >
                  <option value="normal">Normal</option>
                  <option value="clogged">Clogged (Starved)</option>
                  <option value="stuck_open">Stuck Open (Flooded)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Chain Reaction Explanation */}
          <div className="card">
            <h3 className="card-title">
              {simOutputs.systemStatus === 'normal' ? (
                <CheckCircle2 size={18} color="#10b981" />
              ) : (
                <AlertOctagon size={18} color="#ef4444" />
              )}
              Step-by-Step Thermodynamic Chain Reaction
            </h3>

            <div className="chain-list">
              {simOutputs.chainReaction.map((item) => (
                <div key={`${item.step}-${item.title}`} className={`chain-item ${item.severity}`}>
                  <div className="chain-num">{item.step}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.15rem' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {item.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
