import { useLanguage } from "../context/LanguageContext"
import { Link } from "react-router-dom"
import { CalendarDays, Flower2, Heart, ShoppingBag, Star, Ticket } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useShop, canCancel } from "../context/ShopContext"
import { useReviews } from "../context/ReviewsContext"
import { BusinessDetails } from "./ShopUI"
import hero from "../assets/coffee1.jpg"
import latte from "../assets/coffee2.jpg"
import toast from "../assets/avocadoToast.jpg"
import cheesecake from "../assets/cheesecake.jpg"
import flowers from "../assets/floral.jpg"
import reading from "../assets/reading.jpg"
import pottery from "../assets/pottery.jpg"

const collections = [
  { id: 1, image: latte, title: "Coffee & drinks", copy: "Espresso, slow sips, and something iced." },
  { id: 2, image: toast, title: "From the kitchen", copy: "Toasted favorites and comforting bites." },
  { id: 3, image: cheesecake, title: "Something sweet", copy: "A little treat to make the afternoon." },
]

export default function Dashboard() {
  const { t, language } = useLanguage()
  const { getCurrentCustomer } = useAuth()
  const { points, coupons, history } = useCart()
  const { data, myBookings, myReservations, remaining, now } = useShop()
  const { getReviews } = useReviews()
  const customer = getCurrentCustomer()
  const signature = data.products.filter(item => item.available !== false && item.categoryId === 1 && item.featured)
  const desserts = data.products.filter(item => item.available !== false && item.categoryId === 3 && item.featured)
  const upcoming = data.sessions.filter(row => !row.cancelled && Date.parse(row.startAt) > now &&
    data.activities.some(activity => activity.id === row.activityId && activity.active !== false))
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt)).slice(0, 3)
  const futureBookings = myBookings.filter(row => canCancel(row.status, row.startAt, now))
  const futureReservations = myReservations.filter(row => canCancel(row.status, row.startAt, now))
  const announcement = data.announcements.find(row => row.active && Date.parse(row.startDate) <= now &&
    (!row.endDate || Date.parse(row.endDate) >= now))
  const reviews = data.products.flatMap(item => getReviews(item.id).map(review => ({ ...review, product: t(item.name, item.nameAr) })))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3)

  return <>
    <section className="editorial-hero">
      <img src={hero} alt={t("A blush-toned café interior with flowers and warm pendant lights")} fetchPriority="high" />
      <div className="editorial-hero-content">
        <span className="cafe-eyebrow"><Flower2 size={17} /> {t("Coffee & Calm")}</span>
        <h1>{t("Your little escape")}<br />{t("from the everyday.")}</h1>
        <p>{t("Discover handcrafted coffee, sweet moments and creative experiences in a space made for you.")}</p>
        <div className="cafe-toolbar"><Link className="cafe-button editorial-primary" to="/menu">{t("Explore Our Menu")}</Link>
          <Link className="cafe-button editorial-outline" to="/table-reservations">{t("Reserve a Table")}</Link>
        </div>
      </div>
    </section>
    <div className="cafe-page cafe-home">
      <section className="home-section" data-reveal>
        <div className="home-section-heading"><div><span className="cafe-eyebrow">{t("The menu")}</span><h2>{t("Find your favorite")}</h2></div>
          <Link to="/menu">{t("View the full menu")}</Link></div>
        <div className="home-category-grid">{collections.map(category => <Link className="home-category" key={category.id} to={`/menu?category=${category.id}`}>
          <img src={category.image} alt="" loading="lazy" /><div><h3>{t(category.title)}</h3><p>{t(category.copy)}</p></div>
        </Link>)}</div>
      </section>

      <div className="home-tasting-grid" data-reveal>
        {[{ title: "Signature drinks", items: signature, category: 1 }, { title: "Dessert bestsellers & picks", items: desserts, category: 3 }].map(group =>
          <section className="cafe-panel home-tasting" key={group.category}><h2>{t(group.title)}</h2>
            {!group.items.length && <p>{t("Explore the current selection on our menu.")}</p>}
            <ul>{group.items.map(item => <li key={item.id}><img src={item.image} alt={item.sampleImage ? t("Illustrative photo") : ""} loading="lazy" />
              <div><h3>{t(item.name, item.nameAr)}</h3><p>{item.description && t(item.description, item.descriptionAr)}</p></div><strong>${item.price.toFixed(2)}</strong>
            </li>)}</ul>
            <Link to={`/menu?category=${group.category}`}>{t("Browse")}{" "} {group.category === 1 ? t("drinks") : t("desserts")}</Link>
          </section>)}
      </div>

      <section className="home-feature" data-reveal>
        <img src={pottery} alt={t("Hands shaping clay at a pottery workshop")} loading="lazy" />
        <div><span className="cafe-eyebrow">{t("Coffee meets creativity")}</span><h2>{t("Make time for making things.")}</h2>
          <p>{t("Enjoy a coffee and try your hand at something new, from painting to pottery.")}</p>
          <ul className="cafe-session-list">{upcoming.map(row => <li key={row.id}><CalendarDays size={18} aria-hidden="true" />
            <span><strong>{data.activities.filter(activity => activity.id === row.activityId).map(activity => t(activity.name, activity.nameAr))[0]}</strong><br />
              {new Date(row.startAt).toLocaleString(language)} · {remaining(row)} {" "}{t("places")}</span></li>)}</ul>
          {!upcoming.length && <p>{t("New workshop dates will appear here.")}</p>}
          <Link className="cafe-button" to="/activities">{t("Explore workshops")}</Link>
        </div>
      </section>

      <div className="home-tasting-grid" data-reveal>
        <section className="cafe-panel"><span className="cafe-eyebrow">{t("At Soukoun")}</span><h2>{t("Seasonal announcements")}</h2>
          {announcement ? <><h3>{t(announcement.title, announcement.titleAr)}</h3><p>{t(announcement.description, announcement.descriptionAr)}</p></> : <p>{t("Check back for our next event.")}</p>}
          <Link to="/events">{t("Events and announcements")}</Link>
        </section>
        <section className="cafe-panel"><span className="cafe-eyebrow">{t("From our guests")}</span><h2>{t("Customer reviews")}</h2>
          {!reviews.length && <p>{t("Customer reviews will appear here as they’re shared.")}</p>}
          {reviews.map(review => <figure className="home-review" key={review.reviewId}>
            <span><Star size={15} fill="currentColor" /> {review.rating}/5 · {review.product}</span>
            {review.comment && <blockquote>{review.comment}</blockquote>}
            <figcaption>{review.customerName}</figcaption>
          </figure>)}
        </section>
      </div>

      <section className="home-section" data-reveal>
        <div className="home-section-heading"><div><span className="cafe-eyebrow">{t("A closer look")}</span><h2>{t("The Soukoun atmosphere")}</h2></div><Link to="/gallery">{t("Explore the gallery")}</Link></div>
        <div className="home-gallery-grid">{[{ src: hero, alt: "Floral café interior" }, { src: flowers, alt: "Seasonal flowers" }, { src: reading, alt: "A quiet coffee and reading corner" }]
          .map(photo => <Link key={photo.src} to="/gallery"><img src={photo.src} alt={photo.alt} loading="lazy" /></Link>)}</div>
      </section>

      {customer && <section className="home-account cafe-panel" data-reveal>
        <div className="home-section-heading"><div><span className="cafe-eyebrow">{t("Your account")}</span><h2>{t("Welcome,")}{" "} {customer.firstName || customer.name}</h2></div>
          <Link to="/profile">{t("My profile")}</Link></div>
        <div className="cafe-grid">
          <Link to="/bookings"><CalendarDays size={20} />{futureBookings.length} {" "}{t("upcoming bookings")}</Link>
          <Link to="/table-reservations#my-reservations"><CalendarDays size={20} />{futureReservations.length} {" "}{t("upcoming reservations")}</Link>
          <Link to="/profile#my-coupons"><Ticket size={20} />{points} {" "}{t("points")} ·{" "} {coupons.filter(row => !row.used).length} {" "}{t("coupons")}</Link>
          <Link to="/orders"><ShoppingBag size={20} />{history.length ? `${t("Latest order")} · ${t(history[0].status ?? "Completed")}` : t("No recent orders")}</Link>
          <Link to="/favorites"><Heart size={20} />{t("My favorites")}</Link>
        </div>
      </section>}

      <section className="home-reserve" data-reveal><span className="home-steam" aria-hidden="true"><i /><i /><i /></span>
        <Flower2 size={30} aria-hidden="true" /><h2>{t("Reserve Your Moment")}</h2>
        <p>{t("Find a quiet table for yourself or make plans with friends.")}</p>
        <Link className="cafe-button" to="/table-reservations">{t("Reserve a Table")}</Link>
      </section>
      <BusinessDetails />
    </div>
  </>
}
