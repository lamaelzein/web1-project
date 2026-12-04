import { Link } from "react-router-dom"
import { CalendarDays, Coffee, Heart, Ticket } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useShop, canCancel } from "../context/ShopContext"
import { BusinessDetails } from "./ShopUI"
import hero from "../assets/coffee2.jpg"
import flowers from "../assets/floral.jpg"

export default function Dashboard() {
  const { getCurrentCustomer } = useAuth()
  const { points, coupons } = useCart()
  const { data, myReservations, remaining, now } = useShop()
  const name = getCurrentCustomer()?.name.split(" ")[0]
  const featured = data.products.filter(item => item.available !== false && item.featured).slice(0, 3)
  const upcoming = data.sessions.filter(row => !row.cancelled && Date.parse(row.startAt) > now &&
    data.activities.some(activity => activity.id === row.activityId && activity.active !== false))
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt)).slice(0, 3)
  const reservations = myReservations.filter(row => canCancel(row.status, row.startAt, now))
  const offer = data.announcements.find(row => row.active && Date.parse(row.startDate) <= now &&
    (!row.endDate || Date.parse(row.endDate) >= now))

  return <div className="cafe-page cafe-home">
    <section className="cafe-hero">
      <img src={hero} alt="Fresh coffee at Soukoun" />
      <div><span className="cafe-eyebrow">Soukoun · Coffee & Calm</span>
        <h1>{name ? `Welcome, ${name}` : "Welcome to Soukoun"}</h1>
        <p>Handcrafted coffee, creative afternoons, and a quiet corner to make your own.</p>
        <div className="cafe-toolbar"><Link className="cafe-button" to="/dashboard/menu">Shop Menu</Link>
        <Link className="cafe-button secondary" to="/dashboard/activities">Book an Activity</Link></div>
      </div>
    </section>
    <div className="cafe-grid cafe-shortcuts">
      <Link className="cafe-panel" to="/dashboard/profile"><Ticket size={20} /><h2>Loyalty</h2><p>{points} points · {coupons.filter(row => !row.used).length} available coupons</p></Link>
      <Link className="cafe-panel" to="/dashboard/table-reservations"><CalendarDays size={20} /><h2>Table reservations</h2>
        <p>{reservations.length ? reservations.map(row => new Date(row.startAt).toLocaleString()).join(" · ") : "No upcoming reservations. Find your favorite spot."}</p></Link>
      <Link className="cafe-panel" to="/dashboard/favorites"><Heart size={20} /><h2>Favorites</h2><p>Return to your saved treats.</p></Link>
    </div>
    <section className="cafe-section"><h2>From the menu</h2>
      <div className="cafe-grid">{featured.map(item => <Link to="/dashboard/menu" className="cafe-card" key={item.id}>
        <img src={item.image} alt={item.sampleImage ? "Illustrative product photo" : item.name} loading="lazy" />
        <div><span className="cafe-tag">{item.featured}</span><h3>{item.name}</h3><p>${item.price.toFixed(2)}</p></div>
      </Link>)}</div>
      {!featured.length && <p>See our full selection on the menu.</p>}
    </section>
    <div className="cafe-grid cafe-details">
      <section className="cafe-panel"><h2>Upcoming activities</h2>
        {!upcoming.length && <p>No upcoming sessions.</p>}
        <ul className="cafe-session-list">{upcoming.map(row => <li key={row.id}><CalendarDays size={18} />
          <span><strong>{data.activities.find(activity => activity.id === row.activityId)?.name}</strong><br />
          {new Date(row.startAt).toLocaleString()} · {remaining(row)} places</span></li>)}</ul>
        <Link to="/dashboard/activities">Explore activities</Link>
      </section>
      <section className="cafe-panel"><h2>Seasonal offers</h2>
        {offer ? <><h3>{offer.title}</h3><p>{offer.description}</p></> : <p>Check back for our next seasonal offer.</p>}
        <Link to="/dashboard/events">See events and announcements</Link>
      </section>
    </div>
    <section className="cafe-hero cafe-story"><img src={flowers} alt="Floral details at Soukoun" loading="lazy" />
      <div><Coffee aria-hidden="true" /><h2>The Soukoun experience</h2>
        <p>Take your time over a favorite drink, try a new craft, or settle in with friends in a space made for slow afternoons.</p>
        <Link to="/dashboard/about">Our story</Link></div>
    </section>
    <BusinessDetails />
  </div>
}
