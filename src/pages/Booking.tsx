import { useLanguage } from "../context/LanguageContext"
import { useState } from "react"
import { Link } from "react-router-dom"
import { canCancel, useShop } from "../context/ShopContext"
import { useCart } from "../context/CartContext"
import type { Booking } from "../data/shopData"
import { PageIntro } from "./ShopUI"

export function BookingList({ bookings, onCancel }: { bookings: Booking[]; onCancel?: (id: number) => void }) {
  const { t, language } = useLanguage()
  return bookings.length ? <ul className="cafe-records">{bookings.map(row => <li key={row.id}>
    {row.image && <img src={row.image} alt="" />}
    <div><strong>{t(row.name, row.nameAr)}</strong><p>{new Date(row.startAt).toLocaleString(language)}</p>
    <p>{row.participants} {row.participants === 1 ? "participant" : t("participants")} · ${(row.price * row.participants).toFixed(2)}</p></div>
    <span className="cafe-tag">{t(row.status)}</span>
    {onCancel && canCancel(row.status, row.startAt) && <button className="cafe-button secondary" onClick={() => {
      if (window.confirm(t("Cancel this booking?"))) onCancel(row.id)
    }}>{t("Cancel booking")}</button>}
  </li>)}</ul> : <p>{t("No bookings to show.")}</p>
}

export default function Bookings() {
  const { t } = useLanguage()
  const { myBookings, cancelBooking } = useShop()
  const { removeFromCart } = useCart()
  const [filter, setFilter] = useState("All")
  const visible = myBookings.filter(row => filter === "All" || row.status === filter ||
    (filter === "Upcoming" && canCancel(row.status, row.startAt)))
  return <div className="cafe-page">
    <PageIntro title={t("My Bookings")}>{t("Keep track of the time you’ve set aside for yourself.")}</PageIntro>
    <div className="cafe-toolbar"><label>{t("Show bookings")}<select value={filter} onChange={event => setFilter(event.target.value)}>
      {["All", "Upcoming", "Completed", "Cancelled"].map(option => <option key={option} value={option}>{t(option)}</option>)}
    </select></label><Link className="cafe-button" to="/activities">{t("Explore activities")}</Link></div>
    <BookingList bookings={visible} onCancel={id => { cancelBooking(id); removeFromCart(id) }} />
  </div>
}
