export type ClimateZone = 'mild' | 'temperate' | 'hot_humid' | 'extreme_hot'
export type InsulationQuality = 'poor' | 'average' | 'good'
export type SunExposure = 'shaded' | 'moderate' | 'west_unshaded'
export type AirTightness = 'leaky' | 'average' | 'tight'

export interface HeatLoadInputs {
  areaSqFt: number
  ceilingHeightFt: number
  climateZone: ClimateZone
  insulation: InsulationQuality
  windowAreaSqFt: number
  sunExposure: SunExposure
  occupants: number
  applianceWatts: number
  airTightness: AirTightness
}

export interface HeatLoadBreakdownItem {
  id: string
  label: string
  btuHr: number
  pct: number
  color: string
  type: 'sensible' | 'latent' | 'mixed'
  explanation: string
}

export interface HeatLoadResult {
  envelopeBtu: number
  solarBtu: number
  occupantsSensibleBtu: number
  occupantsLatentBtu: number
  appliancesBtu: number
  infiltrationBtu: number
  totalSensibleBtu: number
  totalLatentBtu: number
  totalBtuHr: number
  tons: number
  sensibleHeatRatio: number
  recommendedNominalTons: number
  sizingAdvice: string
  breakdown: HeatLoadBreakdownItem[]
}

export const DEFAULT_HEAT_LOAD_INPUTS: HeatLoadInputs = {
  areaSqFt: 450,
  ceilingHeightFt: 9,
  climateZone: 'temperate',
  insulation: 'average',
  windowAreaSqFt: 60,
  sunExposure: 'moderate',
  occupants: 2,
  applianceWatts: 400,
  airTightness: 'average',
}

const CLIMATE_DELTA_T: Record<ClimateZone, number> = {
  mild: 12,
  temperate: 20,
  hot_humid: 24,
  extreme_hot: 32,
}

const CLIMATE_LATENT_MULT: Record<ClimateZone, number> = {
  mild: 0.9,
  temperate: 1.0,
  hot_humid: 1.45,
  extreme_hot: 0.85,
}

const INSULATION_U_FACTOR: Record<InsulationQuality, number> = {
  poor: 1.45,
  average: 0.95,
  good: 0.62,
}

const SUN_SHGC_BTU_PER_SQFT: Record<SunExposure, number> = {
  shaded: 28,
  moderate: 65,
  west_unshaded: 125,
}

const INFILTRATION_ACH: Record<AirTightness, number> = {
  leaky: 0.85,
  average: 0.45,
  tight: 0.22,
}

const NOMINAL_TON_SIZES = [0.75, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0]

export function calculateHeatLoad(inputs: HeatLoadInputs): HeatLoadResult {
  const deltaT = CLIMATE_DELTA_T[inputs.climateZone]
  const uMult = INSULATION_U_FACTOR[inputs.insulation]
  const heightRatio = inputs.ceilingHeightFt / 8

  // 1. Envelope conduction (walls, ceiling, floor)
  const envelopeBtu = Math.round(inputs.areaSqFt * uMult * deltaT * 0.85 * heightRatio)

  // 2. Solar heat gain through windows
  const clampedWindowArea = Math.min(inputs.windowAreaSqFt, inputs.areaSqFt * 0.7)
  const solarBtu = Math.round(clampedWindowArea * SUN_SHGC_BTU_PER_SQFT[inputs.sunExposure])

  // 3. Occupants: ~250 BTU/hr sensible + ~200 BTU/hr latent (sweat/breath) per person
  const occupantsSensibleBtu = Math.round(inputs.occupants * 250)
  const occupantsLatentBtu = Math.round(inputs.occupants * 200)

  // 4. Appliances & electronics: 1 Watt = 3.412 BTU/hr
  const appliancesBtu = Math.round(inputs.applianceWatts * 3.412)

  // 5. Air infiltration (outdoor air leaking in):
  // Sensible = 1.08 * CFM * deltaT, Latent depends on climate humidity
  const volumeCuFt = inputs.areaSqFt * inputs.ceilingHeightFt
  const infiltrationCfm = (volumeCuFt * INFILTRATION_ACH[inputs.airTightness]) / 60
  const infiltrationSensibleBtu = 1.08 * infiltrationCfm * deltaT
  const infiltrationLatentBtu =
    infiltrationSensibleBtu * 0.38 * CLIMATE_LATENT_MULT[inputs.climateZone]
  const infiltrationBtu = Math.round(infiltrationSensibleBtu + infiltrationLatentBtu)

  const totalSensibleBtu = Math.round(
    envelopeBtu +
      solarBtu +
      occupantsSensibleBtu +
      appliancesBtu +
      infiltrationSensibleBtu,
  )
  const totalLatentBtu = Math.round(occupantsLatentBtu + infiltrationLatentBtu)
  const totalBtuHr = totalSensibleBtu + totalLatentBtu
  const tons = totalBtuHr / 12000
  const sensibleHeatRatio = totalBtuHr > 0 ? totalSensibleBtu / totalBtuHr : 1

  // Pick closest standard equipment size without gross oversizing
  const recommendedNominalTons =
    NOMINAL_TON_SIZES.find((size) => size >= tons * 0.92) ??
    Math.ceil(tons * 2) / 2

  const ratio = recommendedNominalTons / Math.max(0.1, tons)
  let sizingAdvice = `A ${recommendedNominalTons.toFixed(1)}-ton unit (${(recommendedNominalTons * 12000).toLocaleString('en-US')} BTU/hr) matches this room's ${Math.round(totalBtuHr).toLocaleString('en-US')} BTU/hr peak load.`
  if (ratio > 1.25) {
    sizingAdvice +=
      ' Watch out: oversizing makes the AC "short-cycle" (turn on and off too quickly), leaving the room clammy because it does not run long enough to remove humidity.'
  } else if (ratio < 0.9) {
    sizingAdvice +=
      ' Note: slightly undersized for extreme peak days — the unit will run continuously during afternoon peaks.'
  } else {
    sizingAdvice +=
      ' Well-balanced sizing allows steady runtime for both temperature control and humidity removal.'
  }

  const pct = (val: number) => (totalBtuHr > 0 ? Math.round((val / totalBtuHr) * 100) : 0)

  const breakdown: HeatLoadBreakdownItem[] = [
    {
      id: 'envelope',
      label: 'Walls, Roof & Insulation',
      btuHr: envelopeBtu,
      pct: pct(envelopeBtu),
      color: '#38bdf8',
      type: 'sensible',
      explanation: 'Heat conducting through walls, ceiling, and floor driven by outdoor-indoor ΔT.',
    },
    {
      id: 'solar',
      label: 'Windows & Sunlight',
      btuHr: solarBtu,
      pct: pct(solarBtu),
      color: '#f59e0b',
      type: 'sensible',
      explanation: 'Radiant solar energy streaming through glass — west-facing windows add huge afternoon peaks.',
    },
    {
      id: 'occupants',
      label: 'People (Body Heat + Moisture)',
      btuHr: occupantsSensibleBtu + occupantsLatentBtu,
      pct: pct(occupantsSensibleBtu + occupantsLatentBtu),
      color: '#ec4899',
      type: 'mixed',
      explanation: 'Each person emits ~250 BTU/hr sensible heat and ~200 BTU/hr moisture (latent heat).',
    },
    {
      id: 'appliances',
      label: 'Appliances & Electronics',
      btuHr: appliancesBtu,
      pct: pct(appliancesBtu),
      color: '#a855f7',
      type: 'sensible',
      explanation: 'Every Watt of electricity used by TVs, PCs, and lights turns into 3.41 BTU/hr of heat.',
    },
    {
      id: 'infiltration',
      label: 'Air Leaks & Humidity',
      btuHr: infiltrationBtu,
      pct: pct(infiltrationBtu),
      color: '#10b981',
      type: 'mixed',
      explanation: 'Warm, humid outdoor air sneaking through door/window gaps adds both sensible & latent load.',
    },
  ]

  return {
    envelopeBtu,
    solarBtu,
    occupantsSensibleBtu,
    occupantsLatentBtu,
    appliancesBtu,
    infiltrationBtu,
    totalSensibleBtu,
    totalLatentBtu,
    totalBtuHr,
    tons,
    sensibleHeatRatio,
    recommendedNominalTons,
    sizingAdvice,
    breakdown,
  }
}
