import { useMemo, useState } from 'react'

const initialShipments = [
  { id: 'SHP-9081', route: 'Chicago → Houston', status: 'In Transit', eta: '4h 20m', priority: 'High', load: 'Medical Supplies', driver: 'R. Gonzalez' },
  { id: 'SHP-9082', route: 'Seattle → Denver', status: 'At Hub', eta: '11h 45m', priority: 'Medium', load: 'Electronics', driver: 'A. Patel' },
  { id: 'SHP-9083', route: 'Miami → Atlanta', status: 'Delivered', eta: 'Completed', priority: 'Low', load: 'Retail Goods', driver: 'J. Osei' },
  { id: 'SHP-9084', route: 'Phoenix → Los Angeles', status: 'Delayed', eta: '7h 10m', priority: 'High', load: 'Auto Parts', driver: 'L. Kim' }
]

const initialFleet = [
  { unit: 'TRK-112', type: 'Trailer', location: 'Dallas Hub', fuel: 74, condition: 'Healthy' },
  { unit: 'VAN-077', type: 'Cargo Van', location: 'Nashville', fuel: 39, condition: 'Service Soon' },
  { unit: 'TRK-104', type: 'Trailer', location: 'Orlando', fuel: 58, condition: 'Healthy' },
  { unit: 'REE-221', type: 'Reefer', location: 'Minneapolis', fuel: 85, condition: 'Healthy' }
]

const initialAlerts = [
  { severity: 'Critical', message: 'Route blockage on I-45; rerouting SHP-9081.' },
  { severity: 'Medium', message: 'VAN-077 maintenance due in 2 days.' },
  { severity: 'Info', message: '3 deliveries completed ahead of schedule today.' }
]

function StatCard({ title, value, trend }) {
  return (
    <article className="card stat-card">
      <p>{title}</p>
      <h2>{value}</h2>
      <span>{trend}</span>
    </article>
  )
}

export default function App() {
  const [shipments, setShipments] = useState(initialShipments)
  const [fleet] = useState(initialFleet)
  const [alerts] = useState(initialAlerts)
  const [search, setSearch] = useState('')
  const [newShipment, setNewShipment] = useState({
    route: '',
    priority: 'Medium',
    load: '',
    driver: '',
    eta: ''
  })

  const filteredShipments = useMemo(() => {
    return shipments.filter(
      (item) =>
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.route.toLowerCase().includes(search.toLowerCase()) ||
        item.driver.toLowerCase().includes(search.toLowerCase())
    )
  }, [shipments, search])

  const kpi = useMemo(() => {
    const delivered = shipments.filter((s) => s.status === 'Delivered').length
    const delayed = shipments.filter((s) => s.status === 'Delayed').length
    const inTransit = shipments.filter((s) => s.status === 'In Transit').length

    return {
      onTimeRate: `${Math.round(((shipments.length - delayed) / shipments.length) * 100)}%`,
      activeShipments: inTransit,
      delivered,
      delayed
    }
  }, [shipments])

  const updateStatus = (id, nextStatus) => {
    setShipments((current) =>
      current.map((shipment) =>
        shipment.id === id
          ? { ...shipment, status: nextStatus, eta: nextStatus === 'Delivered' ? 'Completed' : shipment.eta }
          : shipment
      )
    )
  }

  const addShipment = (event) => {
    event.preventDefault()
    if (!newShipment.route || !newShipment.load || !newShipment.driver || !newShipment.eta) {
      return
    }

    const nextId = `SHP-${Math.floor(9000 + Math.random() * 999)}`
    setShipments((current) => [
      {
        id: nextId,
        route: newShipment.route,
        status: 'At Hub',
        eta: newShipment.eta,
        priority: newShipment.priority,
        load: newShipment.load,
        driver: newShipment.driver
      },
      ...current
    ])

    setNewShipment({ route: '', priority: 'Medium', load: '', driver: '', eta: '' })
  }

  return (
    <main className="app-shell">
      <header className="hero card">
        <div>
          <h1>FleetFlow Transport Control Center</h1>
          <p>Plan routes, track shipments, manage fleet health, and reduce delivery delays in real-time.</p>
        </div>
        <div className="hero-badges">
          <span>24/7 Dispatch</span>
          <span>AI Route Insights</span>
          <span>Warehouse Sync</span>
        </div>
      </header>

      <section className="grid stats-grid">
        <StatCard title="On-Time Performance" value={kpi.onTimeRate} trend="↑ 3% this week" />
        <StatCard title="Active Shipments" value={kpi.activeShipments} trend="Live tracked" />
        <StatCard title="Delivered Today" value={kpi.delivered} trend="+8 since morning" />
        <StatCard title="Delayed Loads" value={kpi.delayed} trend="Needs intervention" />
      </section>

      <section className="grid dashboard-grid">
        <article className="card panel-large">
          <div className="panel-header">
            <h3>Shipment Command Board</h3>
            <input
              type="search"
              placeholder="Search by id, route, or driver"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Route</th>
                  <th>Load</th>
                  <th>Driver</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>ETA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredShipments.map((shipment) => (
                  <tr key={shipment.id}>
                    <td>{shipment.id}</td>
                    <td>{shipment.route}</td>
                    <td>{shipment.load}</td>
                    <td>{shipment.driver}</td>
                    <td><span className={`pill ${shipment.priority.toLowerCase()}`}>{shipment.priority}</span></td>
                    <td>{shipment.status}</td>
                    <td>{shipment.eta}</td>
                    <td className="actions">
                      <button onClick={() => updateStatus(shipment.id, 'In Transit')}>Dispatch</button>
                      <button onClick={() => updateStatus(shipment.id, 'Delivered')}>Deliver</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="card panel-side">
          <h3>Create Shipment</h3>
          <form onSubmit={addShipment} className="shipment-form">
            <label>
              Route
              <input
                value={newShipment.route}
                onChange={(e) => setNewShipment((v) => ({ ...v, route: e.target.value }))}
                placeholder="e.g. Austin → San Diego"
              />
            </label>
            <label>
              Cargo Load
              <input
                value={newShipment.load}
                onChange={(e) => setNewShipment((v) => ({ ...v, load: e.target.value }))}
                placeholder="Machinery"
              />
            </label>
            <label>
              Driver
              <input
                value={newShipment.driver}
                onChange={(e) => setNewShipment((v) => ({ ...v, driver: e.target.value }))}
                placeholder="Driver name"
              />
            </label>
            <label>
              ETA
              <input
                value={newShipment.eta}
                onChange={(e) => setNewShipment((v) => ({ ...v, eta: e.target.value }))}
                placeholder="6h 15m"
              />
            </label>
            <label>
              Priority
              <select
                value={newShipment.priority}
                onChange={(e) => setNewShipment((v) => ({ ...v, priority: e.target.value }))}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
            <button type="submit" className="primary">Add Shipment</button>
          </form>

          <h3>Fleet Health</h3>
          <ul className="fleet-list">
            {fleet.map((vehicle) => (
              <li key={vehicle.unit}>
                <div>
                  <strong>{vehicle.unit}</strong>
                  <p>{vehicle.type} · {vehicle.location}</p>
                </div>
                <div>
                  <span>{vehicle.fuel}% fuel</span>
                  <small>{vehicle.condition}</small>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="card panel-alerts">
          <h3>Operations Alerts</h3>
          <ul>
            {alerts.map((alert) => (
              <li key={alert.message}>
                <span className={`pill ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                <p>{alert.message}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  )
}
