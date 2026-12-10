import { createFileRoute } from '@tanstack/react-router'
import { ThermoCycleLab } from '../components/ThermoCycleLab'
import { useHvac } from '../context/HvacContext'

export const Route = createFileRoute('/thermodynamics')({
  component: ThermodynamicsPage,
})

function ThermodynamicsPage() {
  const { simOutputs } = useHvac()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Thermodynamics Cycle Lab</h1>
          <p className="page-subtitle">
            Explore how refrigerant absorbs indoor heat and rejects it outdoors through pressure and phase changes on a Pressure–Enthalpy (P–h) diagram.
          </p>
        </div>
      </div>

      <div className={`status-banner status-${simOutputs.systemStatus}`}>
        <span>{simOutputs.statusHeadline}</span>
        <span>COP: {simOutputs.cop.toFixed(2)}</span>
      </div>

      <ThermoCycleLab />
    </div>
  )
}
