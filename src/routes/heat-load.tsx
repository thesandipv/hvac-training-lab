import { createFileRoute } from '@tanstack/react-router'
import { HeatLoadCalculator } from '../components/HeatLoadCalculator'

export const Route = createFileRoute('/heat-load')({
  component: HeatLoadPage,
})

function HeatLoadPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Beginner Heat Load Calculator</h1>
          <p className="page-subtitle">
            Learn how room size, insulation, sunlight, people, and appliances add up to determine the right AC capacity (BTU/hr &amp; Tons).
          </p>
        </div>
      </div>

      <HeatLoadCalculator />
    </div>
  )
}
