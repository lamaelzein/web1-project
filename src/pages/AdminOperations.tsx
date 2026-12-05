import { useState } from "react"
import { useCart } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import type { Status } from "../data/shopData"
import { Editor } from "./AdminEditor"

const orderStatuses = ["All", "Pending", "Confirmed", "Completed", "Cancelled"]
const paymentStatuses = ["All", "Pending", "Paid", "Failed", "Refunded"]

function StatusFilter({ value, change, payment = false }: { value: string; change: (value: string) => void; payment?: boolean }) {
  return <label>{payment ? "Payment status" : "Status"}<select value={value} onChange={event => change(event.target.value)}>
    {(payment ? paymentStatuses : orderStatuses).map(status => <option key={status}>{status}</option>)}
  </select></label>
}

function StatusActions({ status, change }: { status: Status; change: (status: Status) => void }) {
  if (status !== "Pending" && status !== "Confirmed") return null
  return <div className="cafe-toolbar">
    <button className="cafe-button secondary" onClick={() => change(status === "Pending" ? "Confirmed" : "Completed")}>
      {status === "Pending" ? "Confirm" : "Complete"}</button>
    <button className="cafe-button secondary" onClick={() => { if (window.confirm("Cancel this request?")) change("Cancelled") }}>Cancel</button>
  </div>
}

export function AdminSessions({ view }: { view?: "sessions" | "bookings" }) {
  const { data, setData, myBookings } = useShop()
  const { history, removeFromCart } = useCart()
  const [message, setMessage] = useState("")
  const [filter, setFilter] = useState("All")
  const [query, setQuery] = useState("")
  const found = myBookings.filter(row => (filter === "All" || row.status === filter) &&
    row.name.toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    {view !== "bookings" && <Editor title="Sessions" fields={[
      { key: "activityId", label: "Activity", options: data.activities.map(row => ({ value: row.id, label: row.name })) },
      { key: "startAt", label: "Date and time", type: "datetime-local" },
      { key: "capacity", label: "Capacity", type: "number", min: 1 }, { key: "cancelled", label: "Cancelled", type: "checkbox" },
    ]} rows={data.sessions.map(row => {
      const date = new Date(row.startAt)
      const startAt = new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
      return { id: row.id, record: row, title: data.activities.find(activity => activity.id === row.activityId)?.name ?? "Session",
        detail: `${date.toLocaleString()} · ${row.capacity} places${row.cancelled ? " · Cancelled" : ""}`, values: { ...row, startAt } }
    })} onSave={(values, old) => {
      const startAt = String(values.startAt)
      const capacity = Number(values.capacity)
      const activityId = Number(values.activityId)
      const cancelled = Boolean(values.cancelled)
      const reserved = old ? data.bookings.filter(row => row.sessionId === old.id && row.status !== "Cancelled") : []
      if (!Number.isInteger(capacity) || capacity < reserved.reduce((sum, row) => sum + row.participants, 0)) return "Capacity must cover existing bookings."
      if (!cancelled && Date.parse(startAt) <= Date.now()) return "Choose a future session date."
      if (old && reserved.length && (activityId !== old.activityId || Date.parse(startAt) !== Date.parse(old.startAt))) return "Cancel this booked session and create a replacement to change its date or activity."
      const updated = { id: old?.id ?? Date.now(), activityId, startAt, capacity, cancelled }
      if (cancelled) reserved.forEach(row => removeFromCart(row.id))
      setData(previous => ({ ...previous, sessions: old ? previous.sessions.map(row => row.id === old.id ? updated : row) : [...previous.sessions, updated],
        bookings: previous.bookings.map(row => cancelled && row.sessionId === updated.id && row.status !== "Completed" ? { ...row, status: "Cancelled" } : row),
      }))
    }} />}
    {view !== "sessions" && <section className="cafe-panel"><h2>Customer bookings</h2>
      <div className="cafe-toolbar"><label>Search activities<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <StatusFilter value={filter} change={setFilter} /></div>
      {!found.length && <p>No matching bookings.</p>}
      {message && <p role="status">{message}</p>}
      <ul className="cafe-records">{found.map(row => <li key={row.id}><div><strong>{row.name}</strong>
        <p>{new Date(row.startAt).toLocaleString()} · {row.participants} participants · {row.status}</p></div>
        <StatusActions status={row.status} change={status => {
          if (row.sessionId && status !== "Cancelled" && !history.some(order =>
            order.status !== "Cancelled" && order.items.some(item => item.bookingId === row.id))) {
            setMessage("Complete checkout before confirming this booking."); return
          }
          if (status === "Cancelled") removeFromCart(row.id)
          setData(previous => ({ ...previous, bookings: previous.bookings.map(entry => entry.id === row.id ? { ...entry, status } : entry) }))
          setMessage("Booking updated.")
        }} />
      </li>)}</ul>
    </section>}
  </>
}

export function AdminOrders({ payments = false }: { payments?: boolean }) {
  const { history, updateOrder } = useCart()
  const { setData } = useShop()
  const [filter, setFilter] = useState("All")
  const [query, setQuery] = useState("")
  const [message, setMessage] = useState("")
  const rows = history.filter(row => (!payments || row.payment) &&
    (filter === "All" || (payments ? row.payment?.status : row.status ?? "Completed") === filter) &&
    `${row.id} ${row.items.map(item => item.name).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()))

  function change(id: string, action: Parameters<typeof updateOrder>[1]) {
    if (!updateOrder(id, action)) { setMessage("That order or payment transition is unavailable."); return }
    setMessage("Order updated.")
    if (action === "Cancelled" || action === "Refund payment") {
      const bookings = history.find(row => row.id === id)?.items.map(item => item.bookingId) ?? []
      setData(previous => ({ ...previous, bookings: previous.bookings.map(row =>
        bookings.includes(row.id) && row.status !== "Completed" ? { ...row, status: "Cancelled" } : row) }))
    }
  }
  return <section className="cafe-panel"><h2>{payments ? "Payment records" : "Orders and payments"}</h2>
    <div className="cafe-toolbar"><label>Search orders<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <StatusFilter value={filter} change={setFilter} payment={payments} /></div>
    {message && <p role="status">{message}</p>}{!rows.length && <p>No matching orders.</p>}
    <ul className="cafe-records">{rows.map(row => <li key={row.id}><div>
      <strong>${row.total.toFixed(2)} · {row.status ?? "Completed"}</strong><p>{row.id}</p>
      {row.payment && <p>{row.payment.method} · {row.payment.status}</p>}
      <ul>{row.items.map(item => <li key={item.id}>{item.name} × {item.participants ?? item.quantity} · ${(item.price * item.quantity).toFixed(2)}</li>)}</ul>
      {!payments && row.status && <StatusActions status={row.status} change={action => change(row.id, action)} />}
      {row.status !== "Cancelled" && row.status !== "Completed" && <div className="cafe-toolbar">
        {row.payment?.method === "Cash" && row.payment.status === "Pending" && <button className="cafe-button" onClick={() => change(row.id, "Receive cash")}>Confirm cash receipt</button>}
        {row.payment?.status === "Pending" && <button className="cafe-button secondary" onClick={() => change(row.id, "Fail payment")}>Mark failed</button>}
        {row.payment?.status === "Paid" && <button className="cafe-button secondary" onClick={() => { if (window.confirm("Refund and cancel this order?")) change(row.id, "Refund payment") }}>Simulate refund</button>}
      </div>}
    </div></li>)}</ul>
  </section>
}

export function AdminTables({ view }: { view?: "tables" | "reservations" }) {
  const { data, setData, myReservations } = useShop()
  const [filter, setFilter] = useState("All")
  const found = myReservations.filter(row => filter === "All" || row.status === filter)
  return <>
    {view !== "reservations" && <Editor title="Coffee tables" defaults={{ active: true }} fields={[
      { key: "name", label: "Display name" }, { key: "tableNumber", label: "Table number", type: "number", min: 1 },
      { key: "capacity", label: "Guest capacity", type: "number", min: 1 }, { key: "active", label: "Active", type: "checkbox" },
    ]} rows={data.tables.map(row => ({
      id: row.tableId, record: row, title: row.name, detail: `Table ${row.tableNumber} · ${row.capacity} seats · ${row.active ? "Active" : "Inactive"}`, values: { ...row },
    }))} onSave={(values, old) => {
      const tableNumber = Number(values.tableNumber)
      const capacity = Number(values.capacity)
      if (!Number.isInteger(tableNumber) || !Number.isInteger(capacity)) return "Enter whole numbers."
      if (data.tables.some(row => row !== old && row.tableNumber === tableNumber)) return "That table number is already used."
      if (old && data.reservations.some(row => row.tableId === old.tableId && row.status !== "Cancelled" &&
        Date.parse(row.endAt) > Date.now() && row.numberOfGuests > capacity)) return "Capacity must cover existing reservations."
      const updated = { tableId: old?.tableId ?? Date.now(), tableNumber, capacity, name: String(values.name), active: Boolean(values.active) }
      setData(previous => ({ ...previous, tables: old ? previous.tables.map(row => row.tableId === old.tableId ? updated : row) : [...previous.tables, updated] }))
    }} />}
    {view !== "tables" && <section className="cafe-panel"><h2>Customer reservations</h2>
      <div className="cafe-toolbar"><StatusFilter value={filter} change={setFilter} /></div>
      {!found.length && <p>No matching reservations.</p>}
      <ul className="cafe-records">{found.map(row => <li key={row.reservationId}><div>
        <strong>{data.tables.find(table => table.tableId === row.tableId)?.name}</strong>
        <p>{new Date(row.startAt).toLocaleString()} · {row.numberOfGuests} guests · {row.status}</p></div>
        <StatusActions status={row.status} change={status => {
          setData(previous => ({ ...previous, reservations: previous.reservations.map(entry =>
            entry.reservationId === row.reservationId ? { ...entry, status } : entry) }))
        }} />
      </li>)}</ul>
    </section>}
  </>
}

export function AdminCustomers() {
  const { getCustomers, myBookings, setData } = useShop()
  const { history } = useCart()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("All")
  const rows = getCustomers().filter(row =>
    (filter === "All" || row.active === (filter === "Active")) &&
    `${row.firstName} ${row.lastName} ${row.email}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="cafe-panel"><h2>Customers</h2><div className="cafe-toolbar">
    <label>Search customers<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <label>Status<select value={filter} onChange={event => setFilter(event.target.value)}><option>All</option><option>Active</option><option>Inactive</option></select></label></div>
    {!rows.length && <p>No matching customers.</p>}
    <ul className="cafe-records">{rows.map(row => <li key={row.email}><div><strong>{row.firstName} {row.lastName}</strong>
      <p>{row.email} · {row.role} · {row.active ? "Active" : "Inactive"}</p><p>{history.filter(order => order.userId === row.email).length} orders · {myBookings.filter(booking => booking.userId === row.email).length} bookings</p></div>
      <button className="cafe-button secondary" onClick={() => setData(previous => ({
        ...previous, inactiveAccounts: row.active ? [...previous.inactiveAccounts, row.email] : previous.inactiveAccounts.filter(email => email !== row.email),
      }))}>{row.active ? "Simulate deactivation" : "Simulate activation"}</button>
    </li>)}</ul>
  </section>
}
