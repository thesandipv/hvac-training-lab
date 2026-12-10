export type HvacMode = 'cooling' | 'heating'
export type TxvState = 'normal' | 'clogged' | 'stuck_open'
export type FilterState = 'clean' | 'dirty'
export type SystemStatus = 'normal' | 'warning' | 'fault' | 'idle'

export type ComponentId =
  | 'compressor'
  | 'condenser'
  | 'condenserFan'
  | 'txv'
  | 'evaporator'
  | 'evaporatorBlower'
  | 'airFilter'
  | 'reversingValve'

export interface SimulationInputs {
  mode: HvacMode
  outdoorTempF: number
  indoorTempF: number
  indoorHumidityPct: number
  compressorOn: boolean
  condenserFanOn: boolean
  evaporatorBlowerOn: boolean
  txvState: TxvState
  filterState: FilterState
}

export interface PhPoint {
  id: '1' | '2' | '3' | '4'
  label: string
  enthalpyKjKg: number
  pressurePsi: number
  tempF: number
  phase: string
}

export interface ChainStep {
  step: number
  title: string
  detail: string
  severity: 'info' | 'warning' | 'critical'
}

export interface SimulationOutputs {
  systemStatus: SystemStatus
  statusHeadline: string
  suctionPressurePsi: number
  dischargePressurePsi: number
  evapSatTempF: number
  condSatTempF: number
  suctionLineTempF: number
  dischargeLineTempF: number
  liquidLineTempF: number
  superheatF: number
  subcoolingF: number
  indoorAirflowPct: number
  indoorAirflowCfm: number
  outdoorAirflowPct: number
  supplyAirTempF: number
  airDeltaTF: number
  coilFrostLevel: number // 0 to 1
  highPressureTrip: boolean
  liquidFloodbackRisk: boolean
  massFlowPct: number
  powerKw: number
  capacityBtuHr: number
  cop: number
  eer: number
  phPoints: PhPoint[]
  activeFaults: string[]
  chainReaction: ChainStep[]
}

export const DEFAULT_SIMULATION_INPUTS: SimulationInputs = {
  mode: 'cooling',
  outdoorTempF: 95,
  indoorTempF: 75,
  indoorHumidityPct: 50,
  compressorOn: true,
  condenserFanOn: true,
  evaporatorBlowerOn: true,
  txvState: 'normal',
  filterState: 'clean',
}

/**
 * Simplified R-410A saturation pressure (PSI gauge) from temperature (°F).
 * Tuned for realistic HVAC training ranges (-10°F to 150°F).
 */
export function r410aSatTempToPsi(tempF: number): number {
  const clamped = Math.max(-20, Math.min(155, tempF))
  // Smooth quadratic-exponential fit for R-410A psig:
  // ~78 psig @ 20°F, ~118 psig @ 40°F, ~275 psig @ 90°F, ~418 psig @ 120°F
  const t = clamped
  return Math.max(15, 48 + 1.12 * t + 0.0165 * t * t)
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

/**
 * Runs a quasi-steady-state thermodynamic & fault simulation for a
 * residential Split AC / Heat Pump (nominal 3-ton / 36,000 BTU/hr, 1200 CFM).
 */
export function simulateHvacCycle(inputs: SimulationInputs): SimulationOutputs {
  const nominalCfm = 1200
  const activeFaults: string[] = []
  const chainReaction: ChainStep[] = []

  // Determine which coil is indoor vs outdoor
  const isCooling = inputs.mode === 'cooling'

  // Equalized standby state when compressor is OFF
  if (!inputs.compressorOn) {
    const eqTempF = (inputs.indoorTempF + inputs.outdoorTempF) / 2
    const eqPsi = r410aSatTempToPsi(eqTempF)
    const airflowPct = inputs.evaporatorBlowerOn
      ? inputs.filterState === 'dirty'
        ? 55
        : 100
      : 0

    activeFaults.push('Compressor OFF')
    if (!inputs.condenserFanOn) activeFaults.push('Condenser Fan OFF')
    if (!inputs.evaporatorBlowerOn) activeFaults.push('Indoor Blower OFF')
    if (inputs.filterState === 'dirty') activeFaults.push('Dirty Air Filter')

    chainReaction.push(
      {
        step: 1,
        title: 'Compressor Motor Stopped',
        detail:
          'Without the compressor pumping refrigerant, mass flow drops to 0%. High-side and low-side pressures equalize to ambient saturation pressure.',
        severity: 'warning',
      },
      {
        step: 2,
        title: 'Heat Transfer Halts',
        detail:
          'No evaporation or condensation occurs. The indoor coil warms up to room temperature.',
        severity: 'info',
      },
      {
        step: 3,
        title: 'Zero Cooling / Heating Delivered',
        detail:
          inputs.evaporatorBlowerOn
            ? 'The indoor blower only circulates unconditioned room air (supply temp equals return temp).'
            : 'Both compressor and blower are off — the system is completely idle.',
        severity: 'info',
      },
    )

    const phPoints: PhPoint[] = [
      { id: '1', label: 'Evap Out', enthalpyKjKg: 420, pressurePsi: eqPsi, tempF: eqTempF, phase: 'Equalized Vapor' },
      { id: '2', label: 'Comp Out', enthalpyKjKg: 420, pressurePsi: eqPsi, tempF: eqTempF, phase: 'Equalized Vapor' },
      { id: '3', label: 'Cond Out', enthalpyKjKg: 420, pressurePsi: eqPsi, tempF: eqTempF, phase: 'Equalized Vapor' },
      { id: '4', label: 'TXV Out', enthalpyKjKg: 420, pressurePsi: eqPsi, tempF: eqTempF, phase: 'Equalized Vapor' },
    ]

    return {
      systemStatus: 'idle',
      statusHeadline: 'Compressor OFF — Pressures Equalized, No Conditioning',
      suctionPressurePsi: eqPsi,
      dischargePressurePsi: eqPsi,
      evapSatTempF: eqTempF,
      condSatTempF: eqTempF,
      suctionLineTempF: eqTempF,
      dischargeLineTempF: eqTempF,
      liquidLineTempF: eqTempF,
      superheatF: 0,
      subcoolingF: 0,
      indoorAirflowPct: airflowPct,
      indoorAirflowCfm: (nominalCfm * airflowPct) / 100,
      outdoorAirflowPct: inputs.condenserFanOn ? 100 : 0,
      supplyAirTempF: inputs.indoorTempF,
      airDeltaTF: 0,
      coilFrostLevel: 0,
      highPressureTrip: false,
      liquidFloodbackRisk: false,
      massFlowPct: 0,
      powerKw: inputs.evaporatorBlowerOn ? 0.35 : 0,
      capacityBtuHr: 0,
      cop: 0,
      eer: 0,
      phPoints,
      activeFaults,
      chainReaction,
    }
  }

  // Airflow calculations
  const indoorAirflowPct = !inputs.evaporatorBlowerOn
    ? 0
    : inputs.filterState === 'dirty'
      ? 55
      : 100
  const outdoorAirflowPct = inputs.condenserFanOn ? 100 : 8 // slight natural convection only

  // Base evaporator and condenser saturation temperatures
  // In cooling: evaporator is indoor, condenser is outdoor.
  // In heating (heat pump): evaporator is outdoor, condenser is indoor.
  const evapAmbientF = isCooling ? inputs.indoorTempF : inputs.outdoorTempF
  const condAmbientF = isCooling ? inputs.outdoorTempF : inputs.indoorTempF
  const evapAirflow = isCooling ? indoorAirflowPct : outdoorAirflowPct
  const condAirflow = isCooling ? outdoorAirflowPct : indoorAirflowPct

  // Nominal approach:
  // Cooling: indoor evap ~33°F below indoor air (42°F in 75°F room), outdoor cond ~20°F above outdoor air (115°F in 95°F)
  // Heating (Heat Pump): outdoor evap ~14°F below outdoor air, indoor cond ~38°F above indoor air
  let evapSatTempF = isCooling ? evapAmbientF - 33 : evapAmbientF - 14
  let condSatTempF = isCooling ? condAmbientF + 20 : condAmbientF + 38
  let superheatF = 12
  let subcoolingF = 10
  let massFlowPct = 100

  // Apply Evaporator-side airflow effects
  if (evapAirflow === 0) {
    evapSatTempF -= 22 // drops well below freezing (~20°F)
    superheatF = 3 // low superheat -> liquid floodback risk
    massFlowPct *= 0.72
  } else if (evapAirflow < 70) {
    evapSatTempF -= 11 // dirty filter lowers suction pressure & coil temp
    superheatF = 7
    massFlowPct *= 0.85
  }

  // Apply Condenser-side airflow effects
  if (condAirflow < 20) {
    // Condenser fan off (in cooling) or indoor blower off (in heating)
    condSatTempF += 42 // head pressure skyrockets!
    subcoolingF = 2 // poor condensation
    evapSatTempF += 6
    massFlowPct *= 0.82
  } else if (condAirflow < 70) {
    condSatTempF += 22
    subcoolingF = 5
  }

  // Apply TXV faults
  if (inputs.txvState === 'clogged') {
    evapSatTempF -= 16
    superheatF = 28 // starved evaporator -> high superheat
    subcoolingF += 6 // refrigerant backs up in condenser
    massFlowPct *= 0.48
  } else if (inputs.txvState === 'stuck_open') {
    evapSatTempF += 10
    superheatF = 1.5 // flooded evaporator -> dangerous liquid slugging risk
    subcoolingF = 2
    massFlowPct *= 1.12
  }

  const suctionPressurePsi = r410aSatTempToPsi(evapSatTempF)
  const dischargePressurePsi = r410aSatTempToPsi(condSatTempF)

  const suctionLineTempF = evapSatTempF + superheatF
  const liquidLineTempF = condSatTempF - subcoolingF

  // Compression work & discharge temperature
  const pressureRatio = dischargePressurePsi / Math.max(20, suctionPressurePsi)
  const dischargeLineTempF = clamp(
    condSatTempF + 38 + (pressureRatio - 2.5) * 14 + (superheatF > 20 ? 15 : 0),
    115,
    265,
  )

  const highPressureTrip = dischargePressurePsi > 460
  const liquidFloodbackRisk = superheatF < 4
  const coilFrostLevel = isCooling
    ? clamp((32 - evapSatTempF) / 16, 0, 1)
    : clamp((25 - evapSatTempF) / 18, 0, 1)

  // Power & Capacity
  const basePowerKw = 2.85
  const powerKw = clamp(
    basePowerKw * (0.55 + 0.18 * pressureRatio) * (massFlowPct / 100) +
      (inputs.evaporatorBlowerOn ? 0.35 : 0) +
      (inputs.condenserFanOn ? 0.22 : 0),
    0.8,
    5.6,
  )

  // Nominal 36,000 BTU/hr scaled by mass flow, airflow, and temperature lift
  const indoorCoilFlowFactor =
    indoorAirflowPct === 0 ? 0.05 : indoorAirflowPct < 70 ? 0.68 : 1.0
  const condPenalty = condAirflow < 20 ? 0.45 : condAirflow < 70 ? 0.78 : 1.0
  const txvPenalty =
    inputs.txvState === 'clogged'
      ? 0.42
      : inputs.txvState === 'stuck_open'
        ? 0.62
        : 1.0

  const rawCapacity = 36000 * indoorCoilFlowFactor * condPenalty * txvPenalty
  const capacityBtuHr = highPressureTrip ? 0 : Math.round(rawCapacity)

  // Air-side supply temperature: Q = 1.08 * CFM * deltaT
  const indoorAirflowCfm = (nominalCfm * indoorAirflowPct) / 100
  const airDeltaTF =
    indoorAirflowCfm > 0 ? clamp(capacityBtuHr / (1.08 * indoorAirflowCfm), 0, 32) : 0
  const supplyAirTempF = isCooling
    ? inputs.indoorTempF - airDeltaTF
    : inputs.indoorTempF + airDeltaTF

  const cop = powerKw > 0 ? capacityBtuHr / 3412.142 / powerKw : 0
  const eer = powerKw > 0 ? capacityBtuHr / (powerKw * 1000) : 0

  // Build fault list & cause-effect chain
  if (!inputs.condenserFanOn) {
    activeFaults.push('Condenser Fan OFF')
    chainReaction.push(
      {
        step: 1,
        title: 'Outdoor Condenser Airflow Lost',
        detail: isCooling
          ? 'With the condenser fan off, hot refrigerant cannot dump heat into the outdoor air.'
          : 'With the outdoor fan off in Heat Pump mode, the outdoor evaporator cannot absorb ambient heat.',
        severity: 'warning',
      },
      {
        step: 2,
        title: isCooling ? 'Head Pressure & Temp Skyrocket' : 'Outdoor Coil Freezes Rapidly',
        detail: isCooling
          ? `Discharge pressure surges to ${Math.round(dischargePressurePsi)} PSI (${Math.round(condSatTempF)}°F). Subcooling collapses.`
          : 'Outdoor coil temperature drops sharply, causing heavy frost buildup and starved suction.',
        severity: 'critical',
      },
      {
        step: 3,
        title: highPressureTrip
          ? 'High-Pressure Cutout (HPC) Safety Trip!'
          : 'Compressor Overheating & Efficiency Collapse',
        detail: highPressureTrip
          ? 'Safety switch trips to prevent compressor burnout or burst lines.'
          : 'Compressor draws high amps while cooling capacity drops by more than half.',
        severity: 'critical',
      },
    )
  }

  if (!inputs.evaporatorBlowerOn) {
    activeFaults.push('Indoor Blower OFF')
    chainReaction.push(
      {
        step: 1,
        title: 'Indoor Airflow Drops to 0 CFM',
        detail:
          'No warm room air passes over the indoor coil to transfer heat into the refrigerant.',
        severity: 'warning',
      },
      {
        step: 2,
        title: isCooling ? 'Evaporator Freezes Solid' : 'Indoor Condenser Overheats',
        detail: isCooling
          ? `Coil saturation drops to ${Math.round(evapSatTempF)}°F (below freezing). Moisture freezes into an ice block on the fins.`
          : 'Without indoor air removing heat, head pressure spikes dangerously high.',
        severity: 'critical',
      },
      {
        step: 3,
        title: isCooling ? 'Liquid Floodback Risk to Compressor' : 'High-Limit / High-Pressure Trip',
        detail: isCooling
          ? 'Unboiled liquid refrigerant can travel back to the compressor ("liquid slugging"), damaging valves.'
          : 'No heated air reaches the room and the outdoor unit trips on high pressure.',
        severity: 'critical',
      },
    )
  }

  if (inputs.txvState === 'clogged') {
    activeFaults.push('TXV Clogged / Restricted')
    chainReaction.push(
      {
        step: 1,
        title: 'Expansion Valve Blocks Refrigerant Flow',
        detail:
          'A clogged orifice or lost sensing bulb charge starves the evaporator of liquid refrigerant.',
        severity: 'warning',
      },
      {
        step: 2,
        title: 'Low Suction Pressure & High Superheat',
        detail: `Suction drops to ${Math.round(suctionPressurePsi)} PSI while superheat climbs to ${Math.round(superheatF)}°F — refrigerant boils off too early.`,
        severity: 'critical',
      },
      {
        step: 3,
        title: 'Weak Cooling & Compressor Runs Hot',
        detail:
          'Cool suction gas normally cools the compressor motor; high superheat causes motor overheating.',
        severity: 'warning',
      },
    )
  } else if (inputs.txvState === 'stuck_open') {
    activeFaults.push('TXV Stuck Open')
    chainReaction.push(
      {
        step: 1,
        title: 'Metering Valve Fails Wide Open',
        detail:
          'Too much liquid refrigerant floods into the evaporator without an adequate pressure drop.',
        severity: 'warning',
      },
      {
        step: 2,
        title: 'Near-Zero Superheat',
        detail: `Superheat drops to ${superheatF.toFixed(1)}°F — liquid refrigerant fails to fully boil into vapor.`,
        severity: 'critical',
      },
      {
        step: 3,
        title: 'Compressor Liquid Slugging Hazard',
        detail:
          'Liquids are incompressible! Liquid entering the compressor can destroy pistons, scrolls, and bearings.',
        severity: 'critical',
      },
    )
  }

  if (inputs.filterState === 'dirty' && inputs.evaporatorBlowerOn) {
    activeFaults.push('Dirty Air Filter')
    chainReaction.push(
      {
        step: 1,
        title: 'Dust-Clogged Filter Restricts Airflow (~45% Loss)',
        detail:
          'Airflow drops from 1,200 CFM to ~660 CFM across the indoor coil.',
        severity: 'warning',
      },
      {
        step: 2,
        title: isCooling ? 'Coil Temperature Drops Toward Freezing' : 'Supply Air Gets Too Hot',
        detail: isCooling
          ? `Less warm air hits the coil, dropping evap temp to ${Math.round(evapSatTempF)}°F and risking frost.`
          : 'Reduced airflow raises condensing pressure and stresses the compressor.',
        severity: 'warning',
      },
      {
        step: 3,
        title: 'Higher Energy Bill & Longer Runtime',
        detail:
          'Total cooling/heating capacity falls by ~32% while the blower & compressor work harder.',
        severity: 'info',
      },
    )
  }

  if (activeFaults.length === 0) {
    chainReaction.push(
      {
        step: 1,
        title: isCooling
          ? 'Evaporator Absorbs Indoor Heat (Low Pressure)'
          : 'Outdoor Coil Absorbs Ambient Heat (Heat Pump)',
        detail: `Cold refrigerant at ${Math.round(evapSatTempF)}°F boils into vapor, absorbing heat and ${Math.round(superheatF)}°F of superheat.`,
        severity: 'info',
      },
      {
        step: 2,
        title: 'Compressor Raises Pressure & Temperature',
        detail: `Vapor is compressed from ${Math.round(suctionPressurePsi)} PSI to ${Math.round(dischargePressurePsi)} PSI, reaching ${Math.round(dischargeLineTempF)}°F.`,
        severity: 'info',
      },
      {
        step: 3,
        title: isCooling
          ? 'Condenser Rejects Heat Outdoors & TXV Resets Pressure'
          : 'Indoor Coil Releases Heat Indoors & TXV Resets Pressure',
        detail: `Hot gas condenses into subcooled liquid (${Math.round(subcoolingF)}°F subcooling), then flashes across the TXV to repeat the cycle.`,
        severity: 'info',
      },
    )
  }

  const systemStatus: SystemStatus =
    highPressureTrip ||
    liquidFloodbackRisk ||
    (isCooling && coilFrostLevel > 0.6) ||
    (!isCooling && !inputs.condenserFanOn) ||
    inputs.txvState !== 'normal'
      ? 'fault'
      : activeFaults.length > 0
        ? 'warning'
        : 'normal'

  const statusHeadline =
    systemStatus === 'normal'
      ? isCooling
        ? 'Normal Cooling Cycle — Balanced Pressures & Airflow'
        : 'Normal Heat Pump Heating — Reversing Valve Active'
      : highPressureTrip
        ? 'CRITICAL: High-Pressure Cutout Trip!'
        : `${activeFaults.join(' + ')} — Abnormal Cycle`

  // P-h coordinates (kJ/kg enthalpy, PSI pressure)
  const h1 = clamp(422 + (superheatF - 10) * 0.6, 395, 445)
  const h2 = clamp(h1 + 28 + (pressureRatio - 2.2) * 8, 440, 495)
  const h3 = clamp(258 - (subcoolingF - 10) * 0.9, 235, 290)
  const h4 = h3 // Isenthalpic expansion across TXV

  const phPoints: PhPoint[] = [
    {
      id: '1',
      label: '1. Evap Out / Comp In',
      enthalpyKjKg: h1,
      pressurePsi: suctionPressurePsi,
      tempF: suctionLineTempF,
      phase: superheatF < 3 ? 'Wet Vapor (Flooding!)' : 'Superheated Vapor',
    },
    {
      id: '2',
      label: '2. Comp Out / Cond In',
      enthalpyKjKg: h2,
      pressurePsi: dischargePressurePsi,
      tempF: dischargeLineTempF,
      phase: 'Hot Superheated Gas',
    },
    {
      id: '3',
      label: '3. Cond Out / TXV In',
      enthalpyKjKg: h3,
      pressurePsi: dischargePressurePsi,
      tempF: liquidLineTempF,
      phase: subcoolingF > 4 ? 'Subcooled Liquid' : 'Saturated Liquid',
    },
    {
      id: '4',
      label: '4. TXV Out / Evap In',
      enthalpyKjKg: h4,
      pressurePsi: suctionPressurePsi,
      tempF: evapSatTempF,
      phase: 'Cold Liquid + Flash Gas',
    },
  ]

  return {
    systemStatus,
    statusHeadline,
    suctionPressurePsi,
    dischargePressurePsi,
    evapSatTempF,
    condSatTempF,
    suctionLineTempF,
    dischargeLineTempF,
    liquidLineTempF,
    superheatF,
    subcoolingF,
    indoorAirflowPct,
    indoorAirflowCfm,
    outdoorAirflowPct,
    supplyAirTempF,
    airDeltaTF,
    coilFrostLevel,
    highPressureTrip,
    liquidFloodbackRisk,
    massFlowPct,
    powerKw,
    capacityBtuHr,
    cop,
    eer,
    phPoints,
    activeFaults,
    chainReaction,
  }
}
