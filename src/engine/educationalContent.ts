import type { ComponentId, SimulationInputs } from './hvacSimulation'
import type { HeatLoadInputs } from './heatLoadCalculator'

export interface ComponentInfo {
  id: ComponentId
  name: string
  location: 'Indoor Unit' | 'Outdoor Unit' | 'Refrigerant Line'
  analogy: string
  summary: string
  enteringState: string
  leavingState: string
  whenTurnedOff: string
}

export const COMPONENT_ENCYCLOPEDIA: Record<ComponentId, ComponentInfo> = {
  compressor: {
    id: 'compressor',
    name: 'Compressor',
    location: 'Outdoor Unit',
    analogy: 'The "Heart" of the HVAC system — pumps refrigerant through the entire loop.',
    summary:
      'Squeezes low-pressure cool vapor from the evaporator into high-pressure, high-temperature gas so it can release heat outdoors.',
    enteringState: 'Low-pressure, cool superheated vapor',
    leavingState: 'High-pressure, hot superheated gas',
    whenTurnedOff:
      'Refrigerant flow stops completely. High and low pressures equalize, and zero cooling or heating occurs.',
  },
  condenser: {
    id: 'condenser',
    name: 'Condenser Coil',
    location: 'Outdoor Unit',
    analogy: 'Like a car radiator — dumps absorbed indoor heat into the outside air.',
    summary:
      'High-pressure hot gas enters the coil and cools down as outdoor air blows across the fins, condensing into a warm high-pressure liquid.',
    enteringState: 'High-pressure hot vapor',
    leavingState: 'High-pressure warm subcooled liquid',
    whenTurnedOff:
      'If blocked or without airflow, heat cannot escape, causing head pressure to spike until the compressor trips.',
  },
  condenserFan: {
    id: 'condenserFan',
    name: 'Condenser Fan',
    location: 'Outdoor Unit',
    analogy: 'Blowing on hot soup — speeds up heat transfer to the outside air.',
    summary:
      'Pulls outdoor air across the condenser fins to carry away heat (in cooling mode) or bring in outdoor heat (in heat pump mode).',
    enteringState: 'Ambient outdoor air',
    leavingState: 'Heated exhaust air (cooling) / Chilled exhaust (heating)',
    whenTurnedOff:
      'Head pressure and temperature skyrocket within minutes, collapsing efficiency and triggering a High-Pressure Cutout trip.',
  },
  txv: {
    id: 'txv',
    name: 'Expansion Valve (TXV)',
    location: 'Indoor Unit',
    analogy: 'Like a spray nozzle on a garden hose — creates a sudden pressure drop.',
    summary:
      'Meters high-pressure warm liquid through a tiny orifice into the low-pressure evaporator, flashing part of it into freezing-cold mist.',
    enteringState: 'High-pressure warm liquid',
    leavingState: 'Low-pressure freezing liquid + flash vapor mist',
    whenTurnedOff:
      'If clogged, the evaporator starves (low suction, high superheat). If stuck open, liquid floods back and risks destroying the compressor.',
  },
  evaporator: {
    id: 'evaporator',
    name: 'Evaporator Coil',
    location: 'Indoor Unit',
    analogy: 'Like rubbing alcohol evaporating on your skin — boiling refrigerant pulls heat out of the room.',
    summary:
      'Cold liquid refrigerant boils into gas inside the copper tubes, absorbing both sensible heat (temperature) and latent heat (humidity) from indoor air.',
    enteringState: 'Low-pressure freezing liquid/vapor mix',
    leavingState: 'Low-pressure cool superheated vapor',
    whenTurnedOff:
      'Without warm room air passing over it, the coil drops below 32°F (0°C) and freezes into a solid block of ice.',
  },
  evaporatorBlower: {
    id: 'evaporatorBlower',
    name: 'Indoor Blower Fan',
    location: 'Indoor Unit',
    analogy: 'The "Lungs" — circulates indoor air over the coil and through the ducts.',
    summary:
      'Pulls warm, humid return air through the filter, pushes it across the evaporator coil, and delivers conditioned supply air to the room.',
    enteringState: 'Warm return air from room',
    leavingState: 'Cool, dehumidified supply air (cooling mode)',
    whenTurnedOff:
      'Airflow drops to 0 CFM. The evaporator coil freezes solid and unboiled liquid refrigerant threatens to flood the compressor.',
  },
  airFilter: {
    id: 'airFilter',
    name: 'Air Filter',
    location: 'Indoor Unit',
    analogy: 'A face mask for the AC — keeps dust off the delicate evaporator fins.',
    summary:
      'Traps dust, pollen, and pet hair before air reaches the blower and indoor coil.',
    enteringState: 'Dusty return air',
    leavingState: 'Clean air to evaporator',
    whenTurnedOff:
      'When clogged with dirt, airflow drops ~45%, starving the coil of heat, lowering efficiency, and risking coil icing.',
  },
  reversingValve: {
    id: 'reversingValve',
    name: '4-Way Reversing Valve',
    location: 'Outdoor Unit',
    analogy: 'A railroad track switch — flips which direction refrigerant flows.',
    summary:
      'Allows a Heat Pump to switch between Cooling (heat pumped outdoors) and Heating (heat pumped indoors from outside air).',
    enteringState: 'Compressor discharge & suction lines',
    leavingState: 'Routes hot gas to Outdoor (Cool) or Indoor (Heat)',
    whenTurnedOff:
      'If stuck in one position, the system stays locked in either cooling or heating regardless of thermostat setting.',
  },
}

export interface CycleStageInfo {
  stage: 1 | 2 | 3 | 4
  title: string
  processName: string
  component: string
  whatHappens: string
  thermoRule: string
  fromPoint: '1' | '2' | '3' | '4'
  toPoint: '1' | '2' | '3' | '4'
}

export const CYCLE_STAGES: CycleStageInfo[] = [
  {
    stage: 1,
    title: '1 → 2: Compression',
    processName: 'Work Added (W)',
    component: 'Compressor',
    whatHappens:
      'Cool, low-pressure vapor is squeezed into a smaller volume. Pressure and temperature jump dramatically so the refrigerant becomes hotter than the outdoor air.',
    thermoRule: 'Why? Heat only flows from hot to cold. Making the gas hotter than outdoors lets it dump heat outside!',
    fromPoint: '1',
    toPoint: '2',
  },
  {
    stage: 2,
    title: '2 → 3: Condensation',
    processName: 'Heat Rejected (Q_H)',
    component: 'Condenser Coil + Fan',
    whatHappens:
      'Hot gas releases heat to the cooler outside air and condenses from vapor into a high-pressure warm liquid (with a few degrees of subcooling).',
    thermoRule: 'Phase change (Gas → Liquid) releases huge amounts of latent heat at constant pressure.',
    fromPoint: '2',
    toPoint: '3',
  },
  {
    stage: 3,
    title: '3 → 4: Expansion',
    processName: 'Pressure Drop (Isenthalpic)',
    component: 'Expansion Valve (TXV)',
    whatHappens:
      'High-pressure liquid squeezes through a tiny nozzle into the low-pressure side. Pressure plummets and part of the liquid flashes into cold mist.',
    thermoRule: 'No heat is added or removed (constant enthalpy), yet temperature drops sharply below room temperature.',
    fromPoint: '3',
    toPoint: '4',
  },
  {
    stage: 4,
    title: '4 → 1: Evaporation',
    processName: 'Heat Absorbed (Q_L)',
    component: 'Evaporator Coil + Blower',
    whatHappens:
      'Cold liquid-vapor mix absorbs heat from warm indoor air, boiling completely into vapor plus a safety margin of superheat.',
    thermoRule: 'Phase change (Liquid → Gas) absorbs indoor sensible heat and condenses room humidity on the cold fins.',
    fromPoint: '4',
    toPoint: '1',
  },
]

export interface FaultPreset {
  id: string
  label: string
  badge: string
  description: string
  patch: Partial<SimulationInputs>
}

export const FAULT_PRESETS: FaultPreset[] = [
  {
    id: 'normal-cool',
    label: 'Normal Cooling',
    badge: 'Healthy',
    description: 'All components running normally on a 95°F (35°C) summer day.',
    patch: {
      mode: 'cooling',
      outdoorTempF: 95,
      indoorTempF: 75,
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: true,
      txvState: 'normal',
      filterState: 'clean',
    },
  },
  {
    id: 'heat-pump',
    label: 'Heat Pump Mode',
    badge: 'Heating',
    description: 'Reversing valve flips flow: extracts heat from 42°F outdoor air to warm the room.',
    patch: {
      mode: 'heating',
      outdoorTempF: 42,
      indoorTempF: 68,
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: true,
      txvState: 'normal',
      filterState: 'clean',
    },
  },
  {
    id: 'compressor-off',
    label: 'Compressor OFF',
    badge: 'Idle / Fault',
    description: 'Pressures equalize, refrigerant stops moving, zero cooling.',
    patch: {
      mode: 'cooling',
      compressorOn: false,
      condenserFanOn: false,
      evaporatorBlowerOn: true,
      txvState: 'normal',
      filterState: 'clean',
    },
  },
  {
    id: 'condenser-fan-off',
    label: 'Condenser Fan OFF',
    badge: 'High Pressure',
    description: 'Outdoor heat cannot escape → discharge pressure spikes & trips HPC.',
    patch: {
      mode: 'cooling',
      outdoorTempF: 95,
      indoorTempF: 75,
      compressorOn: true,
      condenserFanOn: false,
      evaporatorBlowerOn: true,
      txvState: 'normal',
      filterState: 'clean',
    },
  },
  {
    id: 'blower-off',
    label: 'Indoor Blower OFF',
    badge: 'Coil Freeze',
    description: 'Zero indoor airflow → evaporator drops below freezing & builds ice.',
    patch: {
      mode: 'cooling',
      outdoorTempF: 95,
      indoorTempF: 75,
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: false,
      txvState: 'normal',
      filterState: 'clean',
    },
  },
  {
    id: 'txv-clogged',
    label: 'Clogged TXV',
    badge: 'Starved Coil',
    description: 'Blocked metering valve → very low suction pressure & high superheat.',
    patch: {
      mode: 'cooling',
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: true,
      txvState: 'clogged',
      filterState: 'clean',
    },
  },
  {
    id: 'txv-stuck-open',
    label: 'TXV Stuck Open',
    badge: 'Floodback',
    description: 'Flooded evaporator → near-zero superheat & liquid slugging risk.',
    patch: {
      mode: 'cooling',
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: true,
      txvState: 'stuck_open',
      filterState: 'clean',
    },
  },
  {
    id: 'dirty-filter',
    label: 'Dirty Air Filter',
    badge: 'Low Airflow',
    description: 'Restricted airflow drops capacity ~32% and chills the coil toward frost.',
    patch: {
      mode: 'cooling',
      compressorOn: true,
      condenserFanOn: true,
      evaporatorBlowerOn: true,
      txvState: 'normal',
      filterState: 'dirty',
    },
  },
]

export interface RoomPreset {
  id: string
  label: string
  inputs: HeatLoadInputs
}

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'bedroom',
    label: 'Small Bedroom',
    inputs: {
      areaSqFt: 180,
      ceilingHeightFt: 8,
      climateZone: 'temperate',
      insulation: 'good',
      windowAreaSqFt: 24,
      sunExposure: 'shaded',
      occupants: 1,
      applianceWatts: 120,
      airTightness: 'tight',
    },
  },
  {
    id: 'living-room',
    label: 'Sunny Living Room',
    inputs: {
      areaSqFt: 520,
      ceilingHeightFt: 10,
      climateZone: 'hot_humid',
      insulation: 'average',
      windowAreaSqFt: 110,
      sunExposure: 'west_unshaded',
      occupants: 4,
      applianceWatts: 650,
      airTightness: 'average',
    },
  },
  {
    id: 'home-office',
    label: 'Home Office (PCs)',
    inputs: {
      areaSqFt: 240,
      ceilingHeightFt: 9,
      climateZone: 'temperate',
      insulation: 'average',
      windowAreaSqFt: 35,
      sunExposure: 'moderate',
      occupants: 1,
      applianceWatts: 950,
      airTightness: 'average',
    },
  },
  {
    id: 'attic-loft',
    label: 'Poorly Insulated Loft',
    inputs: {
      areaSqFt: 650,
      ceilingHeightFt: 9,
      climateZone: 'extreme_hot',
      insulation: 'poor',
      windowAreaSqFt: 95,
      sunExposure: 'west_unshaded',
      occupants: 3,
      applianceWatts: 400,
      airTightness: 'leaky',
    },
  },
]

export interface GlossaryItem {
  term: string
  definition: string
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'Superheat',
    definition:
      'Degrees that vapor is heated ABOVE its boiling point after leaving the evaporator. Ensures only dry gas (never liquid) enters the compressor.',
  },
  {
    term: 'Subcooling',
    definition:
      'Degrees that liquid refrigerant is cooled BELOW its condensing point before reaching the TXV. Ensures solid liquid enters the valve for maximum capacity.',
  },
  {
    term: 'Sensible Heat',
    definition:
      'Heat you can feel and measure with a thermometer (changing air temperature without changing moisture).',
  },
  {
    term: 'Latent Heat',
    definition:
      'Hidden heat absorbed or released during a phase change (e.g., boiling refrigerant or condensing indoor humidity into water droplets on the coil).',
  },
  {
    term: 'COP (Coefficient of Performance)',
    definition:
      'Efficiency ratio = Heating or Cooling output (kW) divided by Electrical input (kW). A COP of 3.5 means 1 kW of electricity moves 3.5 kW of heat!',
  },
  {
    term: 'Ton of Refrigeration',
    definition:
      '1 Ton = 12,000 BTU/hr (3.517 kW). Historically, the cooling power of melting 1 ton (2,000 lbs) of ice over 24 hours.',
  },
  {
    term: 'TXV (Thermostatic Expansion Valve)',
    definition:
      'A smart metering valve that drops refrigerant pressure and automatically adjusts flow to keep evaporator superheat steady.',
  },
  {
    term: '4-Way Reversing Valve',
    definition:
      'Found in Heat Pumps; reverses refrigerant flow so the indoor coil can cool in summer or heat in winter.',
  },
]

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question:
      'You inspect an AC unit and find the indoor evaporator coil covered in a solid block of ice. Which failure most commonly causes this?',
    options: [
      'The outdoor condenser fan is spinning too fast',
      'The indoor blower fan turned off (or air filter is severely clogged)',
      'The compressor is turned off',
      'Outdoor temperature is 105°F',
    ],
    correctIndex: 1,
    explanation:
      'Without warm indoor air flowing across the evaporator coil, the refrigerant cannot absorb heat and its temperature drops below 32°F (0°C), freezing moisture onto the fins.',
  },
  {
    id: 'q2',
    question:
      'What happens immediately if the outdoor condenser fan stops spinning during cooling mode?',
    options: [
      'Suction and discharge pressures equalize to zero',
      'Indoor supply air becomes freezing cold',
      'Discharge (head) pressure spikes dangerously high and trips safety cutouts',
      'Subcooling increases to 40°F',
    ],
    correctIndex: 2,
    explanation:
      'Without the condenser fan removing heat outdoors, hot refrigerant gas cannot condense properly, causing high-side pressure and temperature to spike.',
  },
  {
    id: 'q3',
    question:
      'Why does the compressor raise the refrigerant temperature higher than the outdoor summer air?',
    options: [
      'Because heat naturally flows from hotter to cooler — the refrigerant must be hotter than outside air to reject heat outdoors',
      'To melt any ice inside the outdoor fan motor',
      'To turn liquid refrigerant into solid ice',
      'Because the TXV requires high-temperature gas',
    ],
    correctIndex: 0,
    explanation:
      'By the Second Law of Thermodynamics, heat flows spontaneously from hot to cold. Compressing the vapor raises its temperature above ambient so heat flows out into the outdoor air.',
  },
  {
    id: 'q4',
    question:
      'What is the main danger of a TXV stuck wide open (near-zero superheat)?',
    options: [
      'The air filter gets dirty faster',
      'Liquid refrigerant can flood back into the compressor ("liquid slugging") and damage it',
      'The room gets too dry',
      'The reversing valve switches to heating mode',
    ],
    correctIndex: 1,
    explanation:
      'Compressors are designed to pump vapor, not incompressible liquid. Near-zero superheat means unboiled liquid can reach the compressor.',
  },
  {
    id: 'q5',
    question:
      '1 Ton of air conditioning cooling capacity equals how many BTU/hr?',
    options: ['1,000 BTU/hr', '3,412 BTU/hr', '12,000 BTU/hr', '24,000 BTU/hr'],
    correctIndex: 2,
    explanation:
      '1 Ton of refrigeration equals 12,000 BTU/hr (about 3.517 kW) — the heat absorbed by melting 1 ton of ice in 24 hours.',
  },
  {
    id: 'q6',
    question:
      'Why is buying a wildly oversized AC unit bad for a humid room?',
    options: [
      'It cools the air too fast and shuts off ("short-cycles") before removing enough humidity',
      'It uses a 4-way reversing valve in summer',
      'It turns sensible heat into solar gain',
      'It always lowers the outdoor temperature',
    ],
    correctIndex: 0,
    explanation:
      'An oversized unit satisfies the thermostat in just a few minutes, never running long enough for moisture to condense out of the air, leaving the room cold and clammy.',
  },
]
