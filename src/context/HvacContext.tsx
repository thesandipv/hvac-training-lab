import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  DEFAULT_SIMULATION_INPUTS,
  simulateHvacCycle,
  type ComponentId,
  type SimulationInputs,
  type SimulationOutputs,
} from '../engine/hvacSimulation'
import type { UnitSystem } from '../engine/units'

interface HvacContextValue {
  unitSystem: UnitSystem
  setUnitSystem: (u: UnitSystem) => void
  toggleUnitSystem: () => void
  simInputs: SimulationInputs
  simOutputs: SimulationOutputs
  updateSimInputs: (patch: Partial<SimulationInputs>) => void
  resetSimulation: () => void
  selectedComponent: ComponentId
  setSelectedComponent: (id: ComponentId) => void
  glossaryOpen: boolean
  setGlossaryOpen: (open: boolean) => void
}

const HvacContext = createContext<HvacContextValue | null>(null)

export function HvacProvider({ children }: { children: ReactNode }) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('imperial')
  const [simInputs, setSimInputs] = useState<SimulationInputs>(DEFAULT_SIMULATION_INPUTS)
  const [selectedComponent, setSelectedComponent] = useState<ComponentId>('compressor')
  const [glossaryOpen, setGlossaryOpen] = useState(false)

  const simOutputs = useMemo(() => simulateHvacCycle(simInputs), [simInputs])

  const updateSimInputs = (patch: Partial<SimulationInputs>) => {
    setSimInputs((prev) => ({ ...prev, ...patch }))
  }

  const resetSimulation = () => {
    setSimInputs(DEFAULT_SIMULATION_INPUTS)
  }

  const toggleUnitSystem = () => {
    setUnitSystem((prev) => (prev === 'imperial' ? 'metric' : 'imperial'))
  }

  return (
    <HvacContext.Provider
      value={{
        unitSystem,
        setUnitSystem,
        toggleUnitSystem,
        simInputs,
        simOutputs,
        updateSimInputs,
        resetSimulation,
        selectedComponent,
        setSelectedComponent,
        glossaryOpen,
        setGlossaryOpen,
      }}
    >
      {children}
    </HvacContext.Provider>
  )
}

export function useHvac() {
  const ctx = useContext(HvacContext)
  if (!ctx) {
    throw new Error('useHvac must be used inside HvacProvider')
  }
  return ctx
}
