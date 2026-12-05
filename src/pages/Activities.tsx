import { useLanguage } from "../context/LanguageContext"
import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { CalendarDays } from "lucide-react"
import { useShop } from "../context/ShopContext"
import { useCart } from "../context/CartContext"
import { useAccountAccess } from "../layouts/AccessPrompt"
import type { Activity } from "../data/shopData"
import { PageIntro, ShopDialog } from "./ShopUI"

export default function Activities() {
  const { t } = useLanguage()
  const { data, remaining, book, now } = useShop()
  const { addToCart } = useCart()
  const requireAccount = useAccountAccess()
  const [category, setCategory] = useState(0)
  const [selected, setSelected] = useState<Activity | null>(null)
  const [sessionId, setSessionId] = useState(0)
  const [participants, setParticipants] = useState(1)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const sessionsFor = (id: number) => data.sessions.filter(session =>
    session.activityId === id && Date.parse(session.startAt) > now,
  ).sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))
  const available = (session: (typeof data.sessions)[number]) => !session.cancelled && remaining(session) > 0
  const visible = data.activities.filter(activity => activity.active !== false && (!category || activity.categoryId === category))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requireAccount("book a workshop")) return
    const result = book(sessionId, participants, Date.now())
    if (typeof result === "string") { setError(result); return }
    addToCart({
      id: result.id, name: result.name, price: result.price * result.participants, image: result.image,
      bookingId: result.id, participants: result.participants, sessionStart: result.startAt,
    })
    setSelected(null)
    setMessage(`${result.name} added to your cart. Complete checkout to place the request.`)
  }

  return <div className="cafe-page">
    <PageIntro title={t("Activities & workshops")}>{t("Take a little time to make something beautiful.")}</PageIntro>
    <label className="cafe-filter">Activity category
      <select value={category} onChange={event => setCategory(Number(event.target.value))}>
        <option value={0}>All activities</option>
        {data.activityCategories.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select>
    </label>
    {message && <p className="cafe-panel" role="status">{message} <Link to="/cart">View cart</Link></p>}
    {!visible.length && <p>No activities in this category yet.</p>}
    <div className="cafe-grid">{visible.map(activity => {
      const sessions = sessionsFor(activity.id)
      return <article className="cafe-card" key={activity.id}>
        {activity.image && <img src={activity.image} alt="" loading="lazy" />}
        <div>
          <span className="cafe-tag">{data.activityCategories.find(row => row.id === activity.categoryId)?.name ?? "Workshop"}</span>
          <h2>{activity.name}</h2><p>{activity.description}</p>
          <p><strong>${activity.price.toFixed(2)}</strong> per participant · {activity.duration}</p>
          {sessions.length ? <ul className="cafe-session-list">{sessions.map(session => <li key={session.id}>
            <CalendarDays size={16} aria-hidden="true" /><span>{new Date(session.startAt).toLocaleString()}<br />
            {session.cancelled ? "Cancelled" : `${remaining(session)} of ${session.capacity} places available`}</span>
          </li>)}</ul> : <p>No upcoming sessions.</p>}
          <button className="cafe-button" disabled={!sessions.some(available)} onClick={() => {
            if (!requireAccount("book a workshop")) return
            setSelected(activity); setSessionId(sessions.find(available)?.id ?? 0); setParticipants(1); setError("")
          }}>{t("Book Activity")}</button>
        </div>
      </article>
    })}</div>
    {selected && <ShopDialog title={`Book ${selected.name}`} onClose={() => setSelected(null)}>
      <form className="cafe-form" onSubmit={submit}>
        <label>{t("Session")}<select required value={sessionId} onChange={event => setSessionId(Number(event.target.value))}>
          {sessionsFor(selected.id).filter(available).map(session => <option key={session.id} value={session.id}>
            {new Date(session.startAt).toLocaleString()} · {remaining(session)} places
          </option>)}
        </select></label>
        <label>{t("Participants")}<input type="number" min={1} max={data.sessions.filter(session => session.id === sessionId).map(remaining)[0] ?? 1}
          value={participants} required onChange={event => setParticipants(Number(event.target.value))} /></label>
        <p>Total · ${(participants * selected.price).toFixed(2)}</p>
        {error && <p role="alert">{error}</p>}
        <button className="cafe-button">{t("Add booking to cart")}</button>
      </form>
    </ShopDialog>}
  </div>
}
