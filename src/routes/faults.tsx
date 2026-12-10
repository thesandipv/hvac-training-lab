import { createFileRoute } from '@tanstack/react-router'
import { FaultSimulator } from '../components/FaultSimulator'
import { useHvac } from '../context/HvacContext'

export const Route = createFileRoute('/faults')({
  component: FaultsPage,
})

function FaultsPage() {
  const { simOutputs } = useHvac()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Component Failure &amp; "Turn-Off" Simulator</h1>
          <p className="page-subtitle">
            Toggle individual HVAC components off or trigger valve/filter faults to see the live thermodynamic domino effect.
          </p>
        </div>
      </div>

      <div className={`status-banner status-${simOutputs.systemStatus}`}>
        <span>{simOutputs.statusHeadline}</span>
        <span>
          {simOutputs.highPressureTrip
            ? 'SAFETY TRIP: HIGH PRESSURE'
            : simOutputs.liquidFloodbackRisk
              ? 'WARNING: LIQUID FLOODBACK RISK'
              : simOutputs.coilFrostLevel > 0.45
                ? 'WARNING: COIL ICING'
                : 'Pressures Normal'}
        </span>
      </div>

      <FaultSimulator />
    </div>
  )
}
