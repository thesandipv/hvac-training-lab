import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HEAT_LOAD_INPUTS,
  calculateHeatLoad,
} from '../heatLoadCalculator'
import { cToF, fToC, mToFt, ftToM, sqMToSqFt, sqFtToSqM } from '../units'

describe('calculateHeatLoad', () => {
  it('sums sensible and latent loads into totalBtuHr and tons accurately', () => {
    const res = calculateHeatLoad(DEFAULT_HEAT_LOAD_INPUTS)
    expect(res.totalBtuHr).toBe(res.totalSensibleBtu + res.totalLatentBtu)
    expect(res.tons).toBeCloseTo(res.totalBtuHr / 12000, 6)
    expect(res.sensibleHeatRatio).toBeGreaterThan(0.5)
    expect(res.sensibleHeatRatio).toBeLessThanOrEqual(1)
    expect(res.breakdown).toHaveLength(5)
  })

  it('increases heat load with larger area, west sun exposure, and poor insulation', () => {
    const base = calculateHeatLoad(DEFAULT_HEAT_LOAD_INPUTS)
    const bigger = calculateHeatLoad({ ...DEFAULT_HEAT_LOAD_INPUTS, areaSqFt: 900 })
    const sunny = calculateHeatLoad({
      ...DEFAULT_HEAT_LOAD_INPUTS,
      sunExposure: 'west_unshaded',
    })
    const leaky = calculateHeatLoad({
      ...DEFAULT_HEAT_LOAD_INPUTS,
      insulation: 'poor',
      airTightness: 'leaky',
    })

    expect(bigger.totalBtuHr).toBeGreaterThan(base.totalBtuHr)
    expect(sunny.solarBtu).toBeGreaterThan(base.solarBtu)
    expect(leaky.totalBtuHr).toBeGreaterThan(base.totalBtuHr)
  })

  it('converts Imperial and Metric units cleanly in round-trip', () => {
    expect(cToF(fToC(75))).toBeCloseTo(75, 5)
    expect(mToFt(ftToM(10))).toBeCloseTo(10, 5)
    expect(sqMToSqFt(sqFtToSqM(450))).toBeCloseTo(450, 5)
  })
})
