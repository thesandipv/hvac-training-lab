import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ComponentInspector } from '../components/ComponentInspector'
import { HvacSystemDiagram } from '../components/HvacSystemDiagram'
import { useHvac } from '../context/HvacContext'

export const Route = createFileRoute('/')({
  component: SystemOverviewPage,
})

function SystemOverviewPage() {
  const { simOutputs } = useHvac()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">HVAC System &amp; Components Explorer</h1>
          <p className="page-subtitle">
            Click any component in the diagram to learn what it does, its everyday analogy, and what happens if it turns off.
          </p>
        </div>
        <Link to="/faults" className="btn btn-primary">
          Open Fault Simulator <ArrowRight size={15} />
        </Link>
      </div>

      <div className={`status-banner status-${simOutputs.systemStatus}`}>
        <span>{simOutputs.statusHeadline}</span>
        <span>
          Mode: {simOutputs.activeFaults.length === 0 ? 'Healthy' : simOutputs.activeFaults.join(' • ')}
        </span>
      </div>

      <div className="grid-2">
        <HvacSystemDiagram />
        <ComponentInspector />
      </div>
    </div>
  )
}
