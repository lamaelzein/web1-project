import { useLanguage } from "../context/LanguageContext"
import { useState, type FormEvent } from "react"
import { CalendarDays, Coffee, Users } from "lucide-react"
import { canCancel, tableAvailable, useShop } from "../context/ShopContext"
import type { CoffeeTable, TableReservation } from "../data/shopData"
import { useAuth } from "../context/AuthContext"
import { useAccountAccess } from "../layouts/AccessPrompt"
import "./TableReservations.css"

export function ReservationList({ reservations, tables, onCancel }: {
  reservations: TableReservation[]; tables: CoffeeTable[]; onCancel?: (id: number) => void
}) {
  return reservations.length ? <ul className="cafe-records">{reservations.map(row => <li key={row.reservationId}>
    <div><strong>{tables.find(table => table.tableId === row.tableId)?.name ?? `Table ${row.tableId}`}</strong>
    <p>{new Date(row.startAt).toLocaleString()} – {new Date(row.endAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
    <p>{row.numberOfGuests} guests</p></div><span className="cafe-tag">{row.status}</span>
    {onCancel && canCancel(row.status, row.startAt) && <button className="cafe-button secondary" type="button"
      onClick={() => { if (window.confirm("Cancel this table reservation?")) onCancel(row.reservationId) }}>Cancel reservation</button>}
  </li>)}</ul> : <p>You haven’t reserved a table yet.</p>
}

export default function TableReservations() {
  const { t } = useLanguage()
  const { isLoggedIn } = useAuth()
  const requireAccount = useAccountAccess()
  const { data, myReservations, reserve, cancelReservation } = useShop()
  const [date, setDate] = useState("")
  const [start, setStart] = useState("15:00")
  const [end, setEnd] = useState("17:00")
  const [guests, setGuests] = useState(2)
  const [selected, setSelected] = useState(0)
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null)
  const startAt = `${date}T${start}`
  const endAt = `${date}T${end}`
  const available = (table: CoffeeTable) => table.active && guests <= table.capacity &&
    tableAvailable(data, table.tableId, startAt, endAt)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requireAccount("confirm a table reservation")) return
    const error = reserve({ tableId: selected, numberOfGuests: guests, startAt, endAt })
    setMessage({ error: !!error, text: error || "Your reservation request was saved." })
    if (!error) setSelected(0)
  }

  return <div className="reservation-page">
    <header className="reservation-hero"><Coffee size={38} aria-hidden="true" /><h1>{t("Reserve Your Table")}</h1>
      <p>{t("Good coffee, beautiful moments and your favorite people.")}</p></header>
    <form onSubmit={submit}>
      <div className="reservation-panel"><h2><CalendarDays size={22} /> {t("Plan your visit")}</h2>
        <div className="reservation-fields">
          <label>{t("Date")}<input required type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
          <label>{t("Number of guests")}<input required type="number" min={1} value={guests} onChange={event => setGuests(Number(event.target.value))} /></label>
          <label>{t("Start time")}<input required type="time" value={start} onChange={event => setStart(event.target.value)} /></label>
          <label>{t("End time")}<input required type="time" value={end} onChange={event => setEnd(event.target.value)} /></label>
        </div>
      </div>
      <h2>{t("Choose your favorite spot")}</h2>
      <div className="reservation-tables">{data.tables.filter(table => table.active).map(table => <button
        key={table.tableId} type="button" aria-pressed={selected === table.tableId && available(table)}
        className={`reservation-table${selected === table.tableId && available(table) ? " selected" : ""}`}
        disabled={!available(table)} onClick={() => setSelected(table.tableId)}>
        <Coffee size={28} /><h3>Table {table.tableNumber}</h3><p>{table.name}</p>
        <span><Users size={16} /> {table.capacity} guests</span><small>{available(table) ? t("Available") : t("Unavailable")}</small>
      </button>)}</div>
      {isLoggedIn ? <button className="reservation-submit">{t("Reserve My Table")}</button> :
        <button type="button" className="reservation-submit" onClick={() => requireAccount("confirm a table reservation")}>{t("Reserve My Table")}</button>}
    </form>
    {message && <p className="reservation-message" role={message.error ? "alert" : "status"}>{message.text}</p>}
    {isLoggedIn && <section className="reservation-panel" id="my-reservations"><h2>{t("My Reservations")}</h2>
      <ReservationList reservations={myReservations} tables={data.tables} onCancel={cancelReservation} />
    </section>}
  </div>
}
