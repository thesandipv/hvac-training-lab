import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calculator,
  Cpu,
  Flame,
  Gauge,
  Snowflake,
  TrendingUp,
} from 'lucide-react'
import { GlossaryModal } from '../components/GlossaryModal'
import { HvacProvider, useHvac } from '../context/HvacContext'
import appCss from '../styles/index.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'HVAC Training Lab — Interactive Thermodynamics & System Simulator' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  component: RootDocument,
})

function HeaderBar() {
  const {
    unitSystem,
    toggleUnitSystem,
    setGlossaryOpen,
    simInputs,
    simOutputs,
    updateSimInputs,
  } = useHvac()

  return (
    <header className="top-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Snowflake size={18} />
          </span>
          <span>
            HVAC Training Lab
            <span className="brand-sub">Interactive Thermodynamics &amp; Diagnostics</span>
          </span>
        </Link>

        <nav className="nav-tabs" aria-label="Training modules">
          <Link
            to="/"
            className="nav-tab"
            activeProps={{ className: 'nav-tab active' }}
            activeOptions={{ exact: true }}
          >
            <Cpu size={15} /> System &amp; Parts
          </Link>
          <Link
            to="/thermodynamics"
            className="nav-tab"
            activeProps={{ className: 'nav-tab active' }}
          >
            <TrendingUp size={15} /> Thermo Cycle
          </Link>
          <Link
            to="/faults"
            className="nav-tab"
            activeProps={{ className: 'nav-tab active' }}
          >
            <AlertTriangle size={15} /> Fault Lab
            {simOutputs.activeFaults.length > 0 && (
              <span className="badge badge-danger" style={{ padding: '0.05rem 0.4rem' }}>
                {simOutputs.activeFaults.length}
              </span>
            )}
          </Link>
          <Link
            to="/heat-load"
            className="nav-tab"
            activeProps={{ className: 'nav-tab active' }}
          >
            <Calculator size={15} /> Heat Load
          </Link>
          <Link
            to="/quiz"
            className="nav-tab"
            activeProps={{ className: 'nav-tab active' }}
          >
            <Award size={15} /> Quiz
          </Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn"
            onClick={() =>
              updateSimInputs({
                mode: simInputs.mode === 'cooling' ? 'heating' : 'cooling',
                outdoorTempF: simInputs.mode === 'cooling' ? 42 : 95,
                indoorTempF: simInputs.mode === 'cooling' ? 68 : 75,
              })
            }
            title="Switch between Split AC Cooling and Heat Pump Heating"
          >
            {simInputs.mode === 'cooling' ? (
              <>
                <Snowflake size={14} color="#38bdf8" /> Cool
              </>
            ) : (
              <>
                <Flame size={14} color="#fb923c" /> Heat
              </>
            )}
          </button>

          <button
            type="button"
            className="btn"
            onClick={toggleUnitSystem}
            title="Toggle Imperial (°F, PSI, BTU/hr) vs Metric (°C, bar, kW)"
          >
            <Gauge size={14} />
            {unitSystem === 'imperial' ? '°F / PSI / BTU' : '°C / bar / kW'}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setGlossaryOpen(true)}
          >
            <BookOpen size={14} /> Glossary
          </button>
        </div>
      </div>
    </header>
  )
}

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <HvacProvider>
          <div className="app-shell">
            <HeaderBar />
            <main className="main-content">
              <Outlet />
            </main>
          </div>
          <GlossaryModal />
        </HvacProvider>
        <Scripts />
      </body>
    </html>
  )
}
