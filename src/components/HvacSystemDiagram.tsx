import { useHvac } from '../context/HvacContext'
import type { ComponentId } from '../engine/hvacSimulation'
import { formatPressure, formatTemp } from '../engine/units'

export function HvacSystemDiagram() {
  const {
    simInputs,
    simOutputs,
    unitSystem,
    selectedComponent,
    setSelectedComponent,
  } = useHvac()

  const isCooling = simInputs.mode === 'cooling'
  const flowing = simInputs.compressorOn && !simOutputs.highPressureTrip

  const strokeHighlight = (id: ComponentId) =>
    selectedComponent === id ? '#38bdf8' : '#334155'

  const strokeWidthHighlight = (id: ComponentId) =>
    selectedComponent === id ? 3 : 1.5

  // Thermal colors
  const indoorCoilColor = isCooling ? '#38bdf8' : '#f97316'
  const outdoorCoilColor = isCooling ? '#ef4444' : '#38bdf8'
  const supplyAirColor = !simInputs.evaporatorBlowerOn
    ? '#64748b'
    : !simInputs.compressorOn
      ? '#94a3b8'
      : isCooling
        ? '#22d3ee'
        : '#fb923c'

  return (
    <div className="card" style={{ padding: '1rem' }}>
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
          Interactive Split {isCooling ? 'AC (Cooling)' : 'Heat Pump (Heating)'} Schematic
        </h3>
        <span className="badge">Click any component to inspect</span>
      </div>

      <svg
        viewBox="0 0 880 430"
        style={{
          width: '100%',
          height: 'auto',
          background: '#09101d',
          borderRadius: '10px',
          border: '1px solid #1e293b',
          display: 'block',
        }}
        role="img"
        aria-label="Interactive HVAC refrigeration and airflow schematic"
      >
        {/* Zone Labels */}
        <rect x="18" y="18" width="320" height="394" rx="12" fill="#0f172a" stroke="#1e293b" />
        <text x="34" y="42" fill="#94a3b8" fontSize="12" fontWeight="700">
          INDOOR UNIT (AIR HANDLER)
        </text>

        <rect x="520" y="18" width="342" height="394" rx="12" fill="#0f172a" stroke="#1e293b" />
        <text x="536" y="42" fill="#94a3b8" fontSize="12" fontWeight="700">
          OUTDOOR UNIT (CONDENSER)
        </text>

        {/* Refrigerant Copper Loop Pipes */}
        {/* Top line: Indoor Coil <-> Reversing Valve (Suction in cool / Hot gas in heat) */}
        <path
          d="M 275 130 L 580 130"
          fill="none"
          stroke={isCooling ? '#38bdf8' : '#ef4444'}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M 275 130 L 580 130"
          fill="none"
          stroke={isCooling ? '#38bdf8' : '#ef4444'}
          strokeWidth="3"
          className={flowing ? (isCooling ? 'svg-flow' : 'svg-flow-reverse') : ''}
        />
        <text x="415" y="118" fill="#cbd5e1" fontSize="11" textAnchor="middle">
          {isCooling ? 'Low-P Cool Vapor (Suction)' : 'High-P Hot Gas'}
        </text>

        {/* Bottom liquid line: Outdoor Coil <-> TXV <-> Indoor Coil */}
        <path
          d="M 595 270 L 420 270 L 275 270"
          fill="none"
          stroke={isCooling ? '#f59e0b' : '#38bdf8'}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M 595 270 L 420 270 L 275 270"
          fill="none"
          stroke={isCooling ? '#f59e0b' : '#38bdf8'}
          strokeWidth="3"
          className={flowing ? (isCooling ? 'svg-flow-reverse' : 'svg-flow') : ''}
        />
        <text x="425" y="294" fill="#cbd5e1" fontSize="11" textAnchor="middle">
          {isCooling
            ? `Liquid Line (${formatTemp(simOutputs.liquidLineTempF, unitSystem, 0)})`
            : 'Cold Two-Phase / Liquid'}
        </text>

        {/* Internal Outdoor Piping: Reversing Valve -> Compressor -> Outdoor Coil */}
        <path
          d="M 600 155 L 600 320 L 660 320"
          fill="none"
          stroke="#ef4444"
          strokeWidth="4"
          opacity="0.65"
        />
        <path
          d="M 625 130 L 680 130 L 680 165"
          fill="none"
          stroke={outdoorCoilColor}
          strokeWidth="4"
          opacity="0.65"
        />

        {/* Air Filter (Indoor) */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('airFilter')}
        >
          <rect
            x="40"
            y="105"
            width="28"
            height="190"
            rx="5"
            fill={simInputs.filterState === 'dirty' ? '#78350f' : '#1e293b'}
            stroke={strokeHighlight('airFilter')}
            strokeWidth={strokeWidthHighlight('airFilter')}
          />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line
              key={i}
              x1="44"
              y1={120 + i * 25}
              x2="64"
              y2={120 + i * 25}
              stroke={simInputs.filterState === 'dirty' ? '#f59e0b' : '#64748b'}
              strokeWidth="2"
            />
          ))}
          <text x="54" y="315" fill="#cbd5e1" fontSize="10" textAnchor="middle" fontWeight="600">
            Filter
          </text>
          {simInputs.filterState === 'dirty' && (
            <text x="54" y="97" fill="#fbbf24" fontSize="10" textAnchor="middle" fontWeight="700">
              DIRTY
            </text>
          )}
        </g>

        {/* Indoor Blower Fan */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('evaporatorBlower')}
        >
          <circle
            cx="122"
            cy="200"
            r="38"
            fill="#162033"
            stroke={strokeHighlight('evaporatorBlower')}
            strokeWidth={strokeWidthHighlight('evaporatorBlower')}
          />
          <g className={simInputs.evaporatorBlowerOn ? 'svg-fan-spin' : ''}>
            <path d="M122 200 L122 170 A12 12 0 0 1 134 182 Z" fill="#38bdf8" />
            <path d="M122 200 L152 200 A12 12 0 0 1 140 212 Z" fill="#38bdf8" />
            <path d="M122 200 L122 230 A12 12 0 0 1 110 218 Z" fill="#38bdf8" />
            <path d="M122 200 L92 200 A12 12 0 0 1 104 188 Z" fill="#38bdf8" />
            <circle cx="122" cy="200" r="6" fill="#e2e8f0" />
          </g>
          <text x="122" y="256" fill="#cbd5e1" fontSize="10" textAnchor="middle" fontWeight="600">
            Indoor Blower
          </text>
          {!simInputs.evaporatorBlowerOn && (
            <text x="122" y="154" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="700">
              OFF (0 CFM)
            </text>
          )}
        </g>

        {/* Indoor Coil (Evaporator in Cooling) */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('evaporator')}
        >
          <rect
            x="192"
            y="102"
            width="86"
            height="196"
            rx="10"
            fill="#111827"
            stroke={strokeHighlight('evaporator')}
            strokeWidth={strokeWidthHighlight('evaporator')}
          />
          {/* Serpentine coil tubes */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x="204"
              y={118 + i * 34}
              width="62"
              height="16"
              rx="8"
              fill={indoorCoilColor}
              opacity="0.75"
            />
          ))}
          {/* Frost overlay when coil freezes */}
          {simOutputs.coilFrostLevel > 0.2 && isCooling && (
            <rect
              x="194"
              y="104"
              width="82"
              height="192"
              rx="9"
              fill="#e0f2fe"
              opacity={0.25 + simOutputs.coilFrostLevel * 0.45}
              stroke="#7dd3fc"
              strokeDasharray="4 3"
            />
          )}
          <text x="235" y="316" fill="#cbd5e1" fontSize="11" textAnchor="middle" fontWeight="600">
            {isCooling ? 'Evaporator Coil' : 'Indoor Condenser'}
          </text>
          <text x="235" y="332" fill={indoorCoilColor} fontSize="10" textAnchor="middle" fontWeight="700">
            {formatTemp(isCooling ? simOutputs.evapSatTempF : simOutputs.condSatTempF, unitSystem, 0)}
          </text>
          {simOutputs.coilFrostLevel > 0.45 && isCooling && (
            <text x="235" y="92" fill="#7dd3fc" fontSize="11" textAnchor="middle" fontWeight="700">
              ICE BUILDUP!
            </text>
          )}
        </g>

        {/* Return & Supply Air Labels */}
        <text x="34" y="365" fill="#94a3b8" fontSize="11">
          Return Air: {formatTemp(simInputs.indoorTempF, unitSystem, 0)}
        </text>
        <text x="190" y="365" fill={supplyAirColor} fontSize="11" fontWeight="700">
          Supply Air: {formatTemp(simOutputs.supplyAirTempF, unitSystem, 1)}
        </text>
        <text x="34" y="388" fill="#64748b" fontSize="10">
          Airflow: {simOutputs.indoorAirflowPct}% ({Math.round(simOutputs.indoorAirflowCfm)} CFM)
        </text>

        {/* Expansion Valve (TXV) */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('txv')}
        >
          <polygon
            points="400,252 440,288 440,252 400,288"
            fill={
              simInputs.txvState === 'normal'
                ? '#0284c7'
                : simInputs.txvState === 'clogged'
                  ? '#ef4444'
                  : '#f59e0b'
            }
            stroke={strokeHighlight('txv')}
            strokeWidth={strokeWidthHighlight('txv')}
          />
          <text x="420" y="242" fill="#cbd5e1" fontSize="11" textAnchor="middle" fontWeight="700">
            TXV Valve
          </text>
          {simInputs.txvState !== 'normal' && (
            <text x="420" y="314" fill="#fca5a5" fontSize="10" textAnchor="middle" fontWeight="700">
              {simInputs.txvState === 'clogged' ? 'CLOGGED' : 'STUCK OPEN'}
            </text>
          )}
        </g>

        {/* 4-Way Reversing Valve */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('reversingValve')}
        >
          <rect
            x="570"
            y="108"
            width="60"
            height="46"
            rx="8"
            fill="#1e293b"
            stroke={strokeHighlight('reversingValve')}
            strokeWidth={strokeWidthHighlight('reversingValve')}
          />
          <text x="600" y="128" fill="#e2e8f0" fontSize="10" textAnchor="middle" fontWeight="700">
            4-Way
          </text>
          <text x="600" y="143" fill={isCooling ? '#38bdf8' : '#fb923c'} fontSize="10" textAnchor="middle" fontWeight="700">
            {isCooling ? 'COOL' : 'HEAT'}
          </text>
        </g>

        {/* Compressor */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('compressor')}
        >
          <g className={flowing ? 'svg-comp-pulse' : ''}>
            <circle
              cx="695"
              cy="320"
              r="42"
              fill={simOutputs.highPressureTrip ? '#450a0a' : '#162033'}
              stroke={
                simOutputs.highPressureTrip
                  ? '#ef4444'
                  : strokeHighlight('compressor')
              }
              strokeWidth={strokeWidthHighlight('compressor')}
            />
            <text x="695" y="316" fill="#f1f5f9" fontSize="11" textAnchor="middle" fontWeight="700">
              Compressor
            </text>
            <text
              x="695"
              y="334"
              fill={
                !simInputs.compressorOn
                  ? '#94a3b8'
                  : simOutputs.highPressureTrip
                    ? '#fca5a5'
                    : '#10b981'
              }
              fontSize="10"
              textAnchor="middle"
              fontWeight="700"
            >
              {!simInputs.compressorOn
                ? 'OFF'
                : simOutputs.highPressureTrip
                  ? 'HPC TRIP!'
                  : `${simOutputs.powerKw.toFixed(1)} kW`}
            </text>
          </g>
        </g>

        {/* Outdoor Coil (Condenser in Cooling) */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('condenser')}
        >
          <rect
            x="648"
            y="165"
            width="95"
            height="96"
            rx="10"
            fill="#111827"
            stroke={strokeHighlight('condenser')}
            strokeWidth={strokeWidthHighlight('condenser')}
          />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x="658"
              y={175 + i * 20}
              width="75"
              height="12"
              rx="6"
              fill={outdoorCoilColor}
              opacity="0.75"
            />
          ))}
          <text x="695" y="155" fill="#cbd5e1" fontSize="11" textAnchor="middle" fontWeight="600">
            {isCooling ? 'Condenser Coil' : 'Outdoor Evap'}
          </text>
        </g>

        {/* Condenser Fan */}
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => setSelectedComponent('condenserFan')}
        >
          <circle
            cx="804"
            cy="213"
            r="38"
            fill="#162033"
            stroke={strokeHighlight('condenserFan')}
            strokeWidth={strokeWidthHighlight('condenserFan')}
          />
          <g className={simInputs.condenserFanOn ? 'svg-fan-spin' : ''}>
            <path d="M804 213 L804 183 A12 12 0 0 1 816 195 Z" fill="#f59e0b" />
            <path d="M804 213 L834 213 A12 12 0 0 1 822 225 Z" fill="#f59e0b" />
            <path d="M804 213 L804 243 A12 12 0 0 1 792 231 Z" fill="#f59e0b" />
            <path d="M804 213 L774 213 A12 12 0 0 1 786 201 Z" fill="#f59e0b" />
            <circle cx="804" cy="213" r="6" fill="#e2e8f0" />
          </g>
          <text x="804" y="268" fill="#cbd5e1" fontSize="10" textAnchor="middle" fontWeight="600">
            Outdoor Fan
          </text>
          {!simInputs.condenserFanOn && (
            <text x="804" y="167" fill="#ef4444" fontSize="11" textAnchor="middle" fontWeight="700">
              OFF
            </text>
          )}
        </g>

        {/* Pressure Readout Pills */}
        <text x="536" y="385" fill="#38bdf8" fontSize="11" fontWeight="600">
          Low (Suction): {formatPressure(simOutputs.suctionPressurePsi, unitSystem)}
        </text>
        <text x="700" y="385" fill="#f87171" fontSize="11" fontWeight="600">
          High (Head): {formatPressure(simOutputs.dischargePressurePsi, unitSystem)}
        </text>
      </svg>
    </div>
  )
}
