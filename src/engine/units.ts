export type UnitSystem = 'imperial' | 'metric'

export function fToC(tempF: number): number {
  return ((tempF - 32) * 5) / 9
}

export function cToF(tempC: number): number {
  return (tempC * 9) / 5 + 32
}

export function deltaFToC(deltaF: number): number {
  return (deltaF * 5) / 9
}

export function psiToBar(psi: number): number {
  return psi * 0.0689476
}

export function btuHrToKw(btuHr: number): number {
  return btuHr / 3412.142
}

export function cfmToM3h(cfm: number): number {
  return cfm * 1.69901
}

export function sqFtToSqM(sqFt: number): number {
  return sqFt * 0.092903
}

export function sqMToSqFt(sqM: number): number {
  return sqM / 0.092903
}

export function ftToM(ft: number): number {
  return ft * 0.3048
}

export function mToFt(m: number): number {
  return m / 0.3048
}

export function formatTemp(tempF: number, units: UnitSystem, decimals = 1): string {
  if (units === 'metric') {
    return `${fToC(tempF).toFixed(decimals)} °C`
  }
  return `${tempF.toFixed(decimals)} °F`
}

export function formatDeltaTemp(deltaF: number, units: UnitSystem, decimals = 1): string {
  if (units === 'metric') {
    return `${deltaFToC(deltaF).toFixed(decimals)} °C`
  }
  return `${deltaF.toFixed(decimals)} °F`
}

export function formatPressure(psi: number, units: UnitSystem): string {
  if (units === 'metric') {
    return `${psiToBar(psi).toFixed(1)} bar`
  }
  return `${Math.round(psi)} PSI`
}

export function formatCapacity(btuHr: number, units: UnitSystem): string {
  if (units === 'metric') {
    return `${btuHrToKw(btuHr).toFixed(2)} kW`
  }
  return `${Math.round(btuHr).toLocaleString('en-US')} BTU/hr`
}

export function formatAirflow(cfm: number, units: UnitSystem): string {
  if (units === 'metric') {
    return `${Math.round(cfmToM3h(cfm)).toLocaleString('en-US')} m³/h`
  }
  return `${Math.round(cfm).toLocaleString('en-US')} CFM`
}

export function formatArea(sqFt: number, units: UnitSystem): string {
  if (units === 'metric') {
    return `${sqFtToSqM(sqFt).toFixed(1)} m²`
  }
  return `${Math.round(sqFt)} ft²`
}

export function formatLength(ft: number, units: UnitSystem): string {
  if (units === 'metric') {
    return `${ftToM(ft).toFixed(2)} m`
  }
  return `${ft.toFixed(1)} ft`
}
