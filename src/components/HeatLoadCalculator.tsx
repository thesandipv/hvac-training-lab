import { useMemo, useState } from 'react'
import { Calculator, Info, Sun } from 'lucide-react'
import { useHvac } from '../context/HvacContext'
import { ROOM_PRESETS } from '../engine/educationalContent'
import {
  DEFAULT_HEAT_LOAD_INPUTS,
  calculateHeatLoad,
  type AirTightness,
  type ClimateZone,
  type HeatLoadInputs,
  type InsulationQuality,
  type SunExposure,
} from '../engine/heatLoadCalculator'
import { formatArea, formatCapacity, formatLength } from '../engine/units'

export function HeatLoadCalculator() {
  const { unitSystem } = useHvac()
  const [inputs, setInputs] = useState<HeatLoadInputs>(DEFAULT_HEAT_LOAD_INPUTS)
  const [activePreset, setActivePreset] = useState<string>('')

  const result = useMemo(() => calculateHeatLoad(inputs), [inputs])

  const update = (patch: Partial<HeatLoadInputs>) => {
    setActivePreset('')
    setInputs((prev) => ({ ...prev, ...patch }))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      {/* Room Presets */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.65rem',
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>
            <Calculator size={18} color="#38bdf8" />
            Try a Sample Room or Customize Below
          </h3>
          <span className="badge">1 Ton = 12,000 BTU/hr (3.52 kW)</span>
        </div>
        <div className="preset-row" style={{ marginBottom: 0 }}>
          {ROOM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-btn ${activePreset === preset.id ? 'active' : ''}`}
              onClick={() => {
                setInputs(preset.inputs)
                setActivePreset(preset.id)
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2-equal">
        {/* Left: Beginner Input Sliders */}
        <div className="card">
          <h3 className="card-title">Room & Environment Inputs</h3>

          <div className="control-group">
            <div className="control-label">
              <span>Floor Area</span>
              <span>{formatArea(inputs.areaSqFt, unitSystem)}</span>
            </div>
            <input
              type="range"
              min={100}
              max={1500}
              step={20}
              value={inputs.areaSqFt}
              onChange={(e) => update({ areaSqFt: Number(e.target.value) })}
            />
            <span className="control-hint">
              Larger rooms have more wall/roof area conducting outdoor heat inside.
            </span>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>Ceiling Height</span>
              <span>{formatLength(inputs.ceilingHeightFt, unitSystem)}</span>
            </div>
            <input
              type="range"
              min={7}
              max={14}
              step={0.5}
              value={inputs.ceilingHeightFt}
              onChange={(e) => update({ ceilingHeightFt: Number(e.target.value) })}
            />
            <span className="control-hint">
              Higher ceilings mean more air volume and taller exterior walls.
            </span>
          </div>

          <div className="grid-2-equal" style={{ gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div className="control-group" style={{ marginBottom: 0 }}>
              <label className="control-label" htmlFor="climate-zone">
                Climate Zone
              </label>
              <select
                id="climate-zone"
                className="select-input"
                value={inputs.climateZone}
                onChange={(e) => update({ climateZone: e.target.value as ClimateZone })}
              >
                <option value="mild">Mild (Coastal)</option>
                <option value="temperate">Temperate (Average)</option>
                <option value="hot_humid">Hot & Humid (High Latent)</option>
                <option value="extreme_hot">Extreme Hot (Desert)</option>
              </select>
            </div>

            <div className="control-group" style={{ marginBottom: 0 }}>
              <label className="control-label" htmlFor="insulation-quality">
                Insulation Quality
              </label>
              <select
                id="insulation-quality"
                className="select-input"
                value={inputs.insulation}
                onChange={(e) => update({ insulation: e.target.value as InsulationQuality })}
              >
                <option value="poor">Poor (Old / Uninsulated)</option>
                <option value="average">Average (Standard)</option>
                <option value="good">Good (Modern / High-R)</option>
              </select>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label">
              <span>Window Area</span>
              <span>{formatArea(inputs.windowAreaSqFt, unitSystem)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={220}
              step={5}
              value={inputs.windowAreaSqFt}
              onChange={(e) => update({ windowAreaSqFt: Number(e.target.value) })}
            />
          </div>

          <div className="grid-2-equal" style={{ gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div className="control-group" style={{ marginBottom: 0 }}>
              <label className="control-label" htmlFor="sun-exposure">
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Sun size={14} color="#f59e0b" /> Window Sun Exposure
                </span>
              </label>
              <select
                id="sun-exposure"
                className="select-input"
                value={inputs.sunExposure}
                onChange={(e) => update({ sunExposure: e.target.value as SunExposure })}
              >
                <option value="shaded">Shaded / North-Facing</option>
                <option value="moderate">Moderate / Blinds</option>
                <option value="west_unshaded">West / Afternoon Sun (High!)</option>
              </select>
            </div>

            <div className="control-group" style={{ marginBottom: 0 }}>
              <label className="control-label" htmlFor="air-tightness">
                Air Tightness (Leaks)
              </label>
              <select
                id="air-tightness"
                className="select-input"
                value={inputs.airTightness}
                onChange={(e) => update({ airTightness: e.target.value as AirTightness })}
              >
                <option value="leaky">Leaky (Drafty Doors)</option>
                <option value="average">Average</option>
                <option value="tight">Tight (Weatherstripped)</option>
              </select>
            </div>
          </div>

          <div className="grid-2-equal" style={{ gap: '0.75rem' }}>
            <div className="control-group" style={{ marginBottom: 0 }}>
              <div className="control-label">
                <span>Occupants</span>
                <span>{inputs.occupants} people</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                value={inputs.occupants}
                onChange={(e) => update({ occupants: Number(e.target.value) })}
              />
            </div>

            <div className="control-group" style={{ marginBottom: 0 }}>
              <div className="control-label">
                <span>Appliances & PCs</span>
                <span>{inputs.applianceWatts} W</span>
              </div>
              <input
                type="range"
                min={0}
                max={2000}
                step={50}
                value={inputs.applianceWatts}
                onChange={(e) => update({ applianceWatts: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* Right: Results, Breakdown & Sizing Advice */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3 className="card-title">Total Cooling Load & Recommended AC Size</h3>
            <div className="metrics-grid" style={{ marginBottom: '0.9rem' }}>
              <div className="metric-box">
                <span className="metric-label">Total Cooling Load</span>
                <span className="metric-value" style={{ color: '#38bdf8', fontSize: '1.25rem' }}>
                  {formatCapacity(result.totalBtuHr, unitSystem)}
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Calculated Tonnage</span>
                <span className="metric-value">{result.tons.toFixed(2)} Tons</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Recommended Unit</span>
                <span className="metric-value" style={{ color: '#10b981' }}>
                  {result.recommendedNominalTons.toFixed(1)} Ton
                </span>
              </div>
            </div>

            {/* Stacked Heat Source Bar */}
            <div style={{ marginBottom: '0.9rem' }}>
              <div
                style={{
                  display: 'flex',
                  height: '18px',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                }}
                aria-label="Heat load source breakdown bar"
              >
                {result.breakdown.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      width: `${Math.max(item.pct, 1)}%`,
                      background: item.color,
                      transition: 'width 0.2s ease',
                    }}
                    title={`${item.label}: ${item.pct}%`}
                  />
                ))}
              </div>
            </div>

            {/* Breakdown rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.9rem' }}>
              {result.breakdown.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '0.55rem 0.7rem',
                    borderRadius: '8px',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem', fontWeight: 600 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 3,
                          background: item.color,
                          display: 'inline-block',
                        }}
                      />
                      {item.label}
                    </span>
                    <span>
                      {formatCapacity(item.btuHr, unitSystem)} ({item.pct}%)
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {item.explanation}
                  </div>
                </div>
              ))}
            </div>

            {/* Sensible vs Latent */}
            <div className="metrics-grid" style={{ marginBottom: '0.85rem' }}>
              <div className="metric-box">
                <span className="metric-label">Sensible Heat (Temperature)</span>
                <span className="metric-value" style={{ fontSize: '0.96rem' }}>
                  {formatCapacity(result.totalSensibleBtu, unitSystem)}
                </span>
                <span className="control-hint">
                  {(result.sensibleHeatRatio * 100).toFixed(0)}% of total load
                </span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Latent Heat (Humidity)</span>
                <span className="metric-value" style={{ fontSize: '0.96rem', color: '#ec4899' }}>
                  {formatCapacity(result.totalLatentBtu, unitSystem)}
                </span>
                <span className="control-hint">
                  {((1 - result.sensibleHeatRatio) * 100).toFixed(0)}% moisture removal
                </span>
              </div>
            </div>

            {/* Sizing Advice */}
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '9px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                fontSize: '0.85rem',
                display: 'flex',
                gap: '0.55rem',
                alignItems: 'flex-start',
              }}
            >
              <Info size={18} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>{result.sizingAdvice}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
