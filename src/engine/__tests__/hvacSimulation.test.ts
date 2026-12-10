import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SIMULATION_INPUTS,
  simulateHvacCycle,
} from '../hvacSimulation'

describe('simulateHvacCycle', () => {
  it('produces healthy cooling telemetry under default conditions', () => {
    const out = simulateHvacCycle(DEFAULT_SIMULATION_INPUTS)
    expect(out.systemStatus).toBe('normal')
    expect(out.capacityBtuHr).toBeGreaterThan(30000)
    expect(out.supplyAirTempF).toBeLessThan(DEFAULT_SIMULATION_INPUTS.indoorTempF)
    expect(out.superheatF).toBeGreaterThan(5)
    expect(out.subcoolingF).toBeGreaterThan(4)
    expect(out.dischargePressurePsi).toBeGreaterThan(out.suctionPressurePsi)
    expect(out.phPoints).toHaveLength(4)
  })

  it('reverses heat flow in Heat Pump heating mode', () => {
    const out = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      mode: 'heating',
      outdoorTempF: 42,
      indoorTempF: 68,
    })
    expect(out.systemStatus).toBe('normal')
    expect(out.supplyAirTempF).toBeGreaterThan(68)
    expect(out.airDeltaTF).toBeGreaterThan(10)
  })

  it('equalizes pressures and drops capacity to zero when compressor is OFF', () => {
    const out = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      compressorOn: false,
    })
    expect(out.systemStatus).toBe('idle')
    expect(out.capacityBtuHr).toBe(0)
    expect(out.massFlowPct).toBe(0)
    expect(out.suctionPressurePsi).toBeCloseTo(out.dischargePressurePsi, 5)
    expect(out.supplyAirTempF).toBe(DEFAULT_SIMULATION_INPUTS.indoorTempF)
  })

  it('spikes head pressure and triggers high-pressure trip when condenser fan is OFF', () => {
    const normal = simulateHvacCycle(DEFAULT_SIMULATION_INPUTS)
    const fanOff = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      condenserFanOn: false,
    })
    expect(fanOff.dischargePressurePsi).toBeGreaterThan(normal.dischargePressurePsi + 100)
    expect(fanOff.highPressureTrip).toBe(true)
    expect(fanOff.systemStatus).toBe('fault')
    expect(fanOff.capacityBtuHr).toBe(0)
  })

  it('drops evaporator below freezing and builds frost when indoor blower is OFF', () => {
    const blowerOff = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      evaporatorBlowerOn: false,
    })
    expect(blowerOff.indoorAirflowCfm).toBe(0)
    expect(blowerOff.evapSatTempF).toBeLessThan(32)
    expect(blowerOff.coilFrostLevel).toBeGreaterThan(0.5)
    expect(blowerOff.liquidFloodbackRisk).toBe(true)
  })

  it('starves evaporator on clogged TXV and floods on stuck-open TXV', () => {
    const normal = simulateHvacCycle(DEFAULT_SIMULATION_INPUTS)
    const clogged = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      txvState: 'clogged',
    })
    const stuckOpen = simulateHvacCycle({
      ...DEFAULT_SIMULATION_INPUTS,
      txvState: 'stuck_open',
    })

    expect(clogged.suctionPressurePsi).toBeLessThan(normal.suctionPressurePsi)
    expect(clogged.superheatF).toBeGreaterThan(20)

    expect(stuckOpen.superheatF).toBeLessThan(3)
    expect(stuckOpen.liquidFloodbackRisk).toBe(true)
  })
})
