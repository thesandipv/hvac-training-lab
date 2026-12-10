# HVAC Training Lab

An interactive beginner-friendly web application built with **TanStack Start**, **React**, **TypeScript**, and **Vite** to teach HVAC fundamentals.

## Features

- **System & Components Explorer (`/`)**: Interactive animated SVG schematic of a Split AC / Heat Pump with click-to-inspect beginner cards, real-world analogies, and live sensor telemetry.
- **Thermodynamics Cycle Lab (`/thermodynamics`)**: Interactive Pressure–Enthalpy ($P$-$h$) saturation dome diagram, 4-stage cycle stepper (Compression, Condensation, Expansion, Evaporation), Superheat/Subcooling readouts, and Cooling vs. Heat Pump mode switching.
- **Fault Simulator (`/faults`)**: Toggle individual components off (Compressor, Condenser Fan, Indoor Blower, TXV, Air Filter) to observe pressure changes, coil icing, high-pressure trips, and step-by-step thermodynamic chain reactions.
- **Beginner Heat Load Calculator (`/heat-load`)**: Estimate room cooling load (BTU/hr, kW, Tons) with Sensible vs. Latent heat breakdown and sizing guidance.
- **Knowledge Check (`/quiz`) & Glossary**: Scenario-based quiz with instant explanations and a global HVAC glossary.
- **Imperial & Metric Units**: Global toggle between `°F / PSI / BTU/hr / CFM / ft²` and `°C / bar / kW / m³/h / m²`.

## Getting Started

```bash
pnpm install --allow-build=esbuild
pnpm dev
```

## Scripts

```bash
pnpm typecheck
pnpm test
pnpm build
```
