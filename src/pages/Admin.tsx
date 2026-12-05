import { useLanguage } from "../context/LanguageContext"
import { useEffect, useState, type ReactNode } from "react"
import { Link, NavLink, Navigate, useLocation, useNavigate, useParams } from "react-router-dom"
import { ArrowUpRight, CalendarDays, ChartColumn, ChevronDown, Coffee, LayoutDashboard, Menu, Plus, ShoppingBag, Users, X } from "lucide-react"
import { CartProvider, useCart } from "../context/CartContext"
import { ShopProvider, useShop } from "../context/ShopContext"
import { useAuth } from "../context/AuthContext"
import { AdminActivityCatalog, AdminCategories, AdminInventory, AdminMenu, AdminSuppliers, AdminWebsite } from "./AdminCatalog"
import { AdminCustomers, AdminOrders, AdminSessions, AdminTables } from "./AdminOperations"
import { previewCart, previewReviews, previewShop } from "../data/adminPreview"
import logo from "../assets/soukoun-logo-light.svg"
import logoAr from "../assets/soukoun-logo-light-ar.svg"
import type { Review } from "../context/ReviewsContext"

const groups = [
  { title: "Overview", pages: [["overview", "Dashboard"], ["orders", "Orders"], ["bookings", "Bookings"], ["reservations", "Reservations"]] },
  { title: "Management", pages: [
    ["menu", "Menu Products"], ["menu-categories", "Menu Categories"], ["activities", "Activities"],
    ["activity-categories", "Activity Categories"], ["sessions", "Activity Sessions"], ["tables", "Coffee Tables"],
    ["ingredients", "Ingredients"], ["recipes", "Recipes"], ["suppliers", "Suppliers"], ["purchases", "Stock Purchases"],
    ["customers", "Customers"], ["reviews", "Reviews"], ["coupons", "Coupons"], ["payments", "Payments"],
  ] },
  { title: "Website", pages: [["gallery", "Gallery"], ["gallery-categories", "Gallery Categories"], ["announcements", "Announcements"],
    ["faqs", "FAQs"], ["hours", "Opening Hours"], ["messages", "Contact Messages"]] },
  { title: "Reports", pages: [["sales", "Sales Reports"], ["booking-report", "Booking Reports"], ["purchase-report", "Purchase Reports"], ["popular", "Popular Products"]] },
]

const money = (value: number) => `$${value.toFixed(2)}`
const shortDate = (value: string, language: string) => new Date(value).toLocaleDateString(language, { month: "short", day: "numeric" })
const localDay = (date: Date) => date.toLocaleDateString("en-CA")
const adminLink = (id: string) => id === "overview" ? "/admin-preview" : `/admin-preview/${id}`

function AdminSummary({ report }: { report?: string }) {
  const { t, language } = useLanguage()
  const { history } = useCart()
  const { data, myBookings, myReservations, getCustomers, now } = useShop()
  const { getCurrentCustomer } = useAuth()
  const paid = history.filter(order => order.payment?.status === "Paid")
  const revenue = paid.reduce((sum, order) => sum + (order.payment?.amount ?? 0), 0)
  const upcoming = myBookings.filter(row => Date.parse(row.startAt) > now && (row.status === "Pending" || row.status === "Confirmed"))
  const reservations = myReservations.filter(row => Date.parse(row.startAt) > now && (row.status === "Pending" || row.status === "Confirmed"))
  const pending = history.filter(order => order.status === "Pending").length
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    date.setDate(date.getDate() - 6 + index)
    const amount = paid.filter(order => localDay(new Date(order.completedAt ?? order.date)) === localDay(date))
      .reduce((sum, order) => sum + (order.payment?.amount ?? 0), 0)
    return { key: localDay(date), label: date.toLocaleDateString(language, { weekday: "short" }), amount }
  })
  const productTotals = new Map<string, number>()
  for (const sale of paid.flatMap(order => order.items)) {
    if (!sale.bookingId) productTotals.set(sale.name, (productTotals.get(sale.name) ?? 0) + sale.quantity)
  }
  const popular = [...productTotals].sort((first, second) => second[1] - first[1]).slice(0, 6)
  const maximum = Math.max(1, ...daily.map(day => day.amount))
  const metrics = [
    { icon: ChartColumn, label: "Total revenue", value: money(revenue) },
    { icon: ShoppingBag, label: "Total orders", value: history.length },
    { icon: LayoutDashboard, label: "Pending orders", value: pending },
    { icon: Coffee, label: "Menu products", value: data.products.length },
    { icon: Users, label: "Total customers", value: getCustomers().length },
    { icon: CalendarDays, label: "Upcoming bookings", value: upcoming.length },
    { icon: CalendarDays, label: "Upcoming reservations", value: reservations.length },
  ]

  const chart = <section className="cafe-panel admin-revenue"><div className="admin-panel-heading"><div>
    <h2>{t("Revenue over the last seven days")}</h2><p>{t("Paid mock transactions")}</p></div>
    <strong>{money(daily.reduce((sum, day) => sum + day.amount, 0))}</strong>
  </div>
    {daily.every(day => day.amount === 0) && <p>{t("No paid sales in this period.")}</p>}
    <div className="admin-chart" aria-label={t("Revenue by day")}>{daily.map(day =>
      <div key={day.key} aria-label={`${day.label}: ${money(day.amount)}`} title={money(day.amount)}>
        <span className="admin-chart-track"><span style={{ height: `${day.amount / maximum * 100}%` }} /></span>
        <small>{day.label}</small>
      </div>)}</div>
  </section>
  const ranking = <section className="cafe-panel"><h2>{t("Most popular products")}</h2>
    {!popular.length ? <p>{t("No paid product sales yet.")}</p> :
      <ul className="admin-rank">{popular.map(([name, count]) => <li key={name}><span>{t(name)}</span><strong>{count} {" "}{t("sold")}</strong></li>)}</ul>}
  </section>

  if (report === "sales") return chart
  if (report === "popular") return ranking
  if (report === "booking-report") return <section className="cafe-panel"><h2>{t("Bookings and reservations by status")}</h2>
    {["Pending", "Confirmed", "Completed", "Cancelled"].map(status =>
      <p key={status}>{t(status)} · {myBookings.filter(row => row.status === status).length} {" "}{t("bookings")} ·{" "} {myReservations.filter(row => row.status === status).length} {" "}{t("reservations")}</p>)}</section>
  if (report === "purchase-report") return <section className="cafe-panel"><h2>{t("Ingredient purchases")}</h2>
    <p>{data.purchases.length} {" "}{t("recorded purchases")} ·{" "} {money(data.purchases.flatMap(row => row.lines).reduce((sum, line) => sum + line.quantity * line.unitCost, 0))}</p>
    {!data.purchases.length && <p>{t("No purchases have been recorded yet.")}</p>}
    <ul className="admin-rank">{data.ingredients.map(row => <li key={row.id}>{t(row.name, row.nameAr)}<strong>
      {data.purchases.flatMap(purchase => purchase.lines).filter(line => line.ingredientId === row.id).reduce((sum, line) => sum + line.quantity, 0)} {t(row.unit, row.unitAr)}</strong></li>)}</ul>
  </section>

  return <div className="admin-overview">
    <div className="admin-welcome"><div><span className="cafe-eyebrow">{t("Operations overview")}</span>
      <h2>{t("Welcome,")}{" "} {getCurrentCustomer()?.firstName || t("Administrator")}</h2><p>{t("Practice day-to-day operations with independent sample records.")}</p></div>
      <Link className="cafe-button" to="/admin-preview/menu?add=1"><Plus size={18} /> {" "}{t("Add Product")}</Link>
    </div>
    <div className="admin-stat-grid">{metrics.map(({ icon: Icon, label, value }) => <section className="admin-stat" key={label}>
      <span><Icon size={19} aria-hidden="true" /></span><h3>{t(label)}</h3><strong>{value}</strong></section>)}</div>
    <div className="admin-overview-grid admin-chart-grid">{chart}{ranking}</div>
    <div className="admin-overview-grid">
      <section className="cafe-panel"><div className="admin-panel-heading"><h2>{t("Latest orders")}</h2><Link to="/admin-preview/orders">{t("View orders")}</Link></div>
        {!history.length && <p>{t("No orders yet.")}</p>}
        <ul className="admin-rank">{[...history].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5).map(order => <li key={order.id}>
          <div><strong>{order.id}</strong><p>{order.items.map(item => t(item.name, item.nameAr)).join(", ")}</p></div>
          <div><strong>{money(order.total)}</strong><p>{t(order.status ?? "Completed")}</p></div></li>)}</ul>
      </section>
      <section className="cafe-panel"><div className="admin-panel-heading"><h2>{t("Upcoming bookings")}</h2><Link to="/admin-preview/bookings">{t("View bookings")}</Link></div>
        {!upcoming.length && <p>{t("No upcoming bookings.")}</p>}
        <ul className="admin-rank">{upcoming.slice(0, 5).map(row => <li key={row.id}>{t(row.name, row.nameAr)}<span>{shortDate(row.startAt, language)} · {row.participants} {" "}{t("guests")}</span></li>)}</ul>
      </section>
      <section className="cafe-panel"><div className="admin-panel-heading"><h2>{t("Pending reservations")}</h2><Link to="/admin-preview/reservations">{t("View reservations")}</Link></div>
        {!reservations.some(row => row.status === "Pending") && <p>{t("No pending reservations.")}</p>}
        <ul className="admin-rank">{reservations.filter(row => row.status === "Pending").slice(0, 5).map(row => <li key={row.reservationId}>
          {data.tables.find(table => table.tableId === row.tableId)?.name ?? `Table ${row.tableId}`}<span>{shortDate(row.startAt, language)} · {row.numberOfGuests} {" "}{t("guests")}</span></li>)}</ul>
      </section>
      <section className="cafe-panel"><div className="admin-panel-heading"><h2>{t("Recent contact messages")}</h2><Link to="/admin-preview/messages">{t("View messages")}</Link></div>
        {!data.messages.length && <p>{t("No messages yet.")}</p>}
        <ul className="admin-rank">{data.messages.slice(0, 5).map(row => <li key={row.id}><div><strong>{row.subject}</strong><p>{row.name}</p></div>
          <span className="cafe-tag">{row.read ? t("Read") : t("Unread")}</span></li>)}</ul>
      </section>
    </div>
  </div>
}

function Moderation({ reviews, onRemove }: { reviews: Review[]; onRemove: (id: number) => void }) {
  const { t, language } = useLanguage()
  const { data } = useShop()
  const [query, setQuery] = useState("")
  const visible = reviews.filter(row => `${row.comment} ${row.customerName} ${data.products.find(item => item.id === row.menuItemId)?.name ?? ""}`
    .toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="cafe-panel"><h2>{t("Review moderation")}</h2>
    <div className="cafe-toolbar"><label>{t("Search mock reviews")}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label></div>
    {!visible.length && <p>{t("No matching mock reviews.")}</p>}
    <ul className="cafe-records">{visible.map(review => <li key={review.reviewId}><div>
      <strong>{data.products.find(row => row.id === review.menuItemId)?.name ?? t("Product")} · {review.rating}/5</strong>
      <p>{review.customerName} · {shortDate(review.createdAt, language)}</p><p>{review.comment}</p>
    </div><button className="cafe-button secondary" onClick={() => {
      if (window.confirm(t("Remove this mock review?"))) onRemove(review.reviewId)
    }}>{t("Remove")}</button></li>)}</ul>
  </section>
}

function Coupons() {
  const { t } = useLanguage()
  const { coupons, savePreviewCoupon } = useCart()
  const [code, setCode] = useState("")
  const [value, setValue] = useState(20)
  const [query, setQuery] = useState("")
  const [notice, setNotice] = useState("")
  const visible = coupons.filter(coupon => coupon.code.toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="cafe-panel"><h2>{t("Mock coupons")}</h2>
    <form className="cafe-toolbar" onSubmit={event => {
      event.preventDefault()
      const label = code.trim().toUpperCase()
      if (!label || coupons.some(row => row.code === label) || !Number.isFinite(value) || value <= 0) {
        setNotice("Enter a unique code and a value greater than zero."); return
      }
      savePreviewCoupon({ code: label, value, used: false, active: true, createdAt: new Date().toISOString() })
      setCode("")
      setNotice("Mock coupon created.")
    }}>
      <label>{t("Coupon code")}<input required value={code} maxLength={40} onChange={event => setCode(event.target.value)} /></label>
      <label>{t("Discount in USD")}<input required type="number" min={0.01} step={0.01} value={value} onChange={event => setValue(Number(event.target.value))} /></label>
      <button className="cafe-button">{t("Add coupon")}</button>
    </form>
    {notice && <p role="status">{t(notice)}</p>}
    <div className="cafe-toolbar"><label>{t("Search coupons")}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label></div>
    {!visible.length && <p>{t("No matching coupons.")}</p>}
    <ul className="cafe-records">{visible.map(coupon => <li key={coupon.code}><div><strong>{coupon.code}</strong>
      <p>{money(coupon.value)} · {coupon.used ? t("Redeemed") : coupon.active === false ? t("Inactive") : t("Active")}</p>
      </div>{!coupon.used && <button className="cafe-button secondary" onClick={() => {
      if (coupon.active === false || window.confirm(t("Deactivate this mock coupon?"))) {
        savePreviewCoupon({ ...coupon, active: coupon.active === false })
        setNotice("Mock coupon updated.")
      }
    }}>{coupon.active === false ? t("Activate") : t("Deactivate")}</button>}</li>)}</ul>
  </section>
}

function AdminWorkspace() {
  const { t, language } = useLanguage()
  const { section = "overview" } = useParams()
  const { getCurrentCustomer, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerKey, setDrawerKey] = useState("")
  const [reviews, setReviews] = useState(previewReviews)
  const drawerOpen = drawerKey === location.key
  const title = groups.flatMap(group => group.pages).find(([id]) => id === section)?.[1]
  const profile = getCurrentCustomer()

  useEffect(() => { window.scrollTo(0, 0) }, [section])
  useEffect(() => {
    if (drawerOpen) document.querySelector<HTMLButtonElement>(".admin-sidebar-top button")?.focus()
  }, [drawerOpen])
  useEffect(() => {
    const compact = window.matchMedia("(max-width: 890px)")
    function onLayoutChange(event: MediaQueryListEvent) { if (!event.matches) setDrawerKey("") }
    compact.addEventListener("change", onLayoutChange)
    return () => compact.removeEventListener("change", onLayoutChange)
  }, [])
  if (!title) return <Navigate to="/admin-preview" replace />

  function closeDrawer() {
    setDrawerKey("")
    requestAnimationFrame(() => document.getElementById("admin-drawer-toggle")?.focus())
  }

  const pages: Record<string, ReactNode> = {
    overview: <AdminSummary />,
    orders: <AdminOrders />, bookings: <AdminSessions view="bookings" />, reservations: <AdminTables view="reservations" />,
    menu: <AdminMenu />, "menu-categories": <AdminCategories field="menuCategories" title={t("Menu categories")} />,
    activities: <AdminActivityCatalog />, "activity-categories": <AdminCategories field="activityCategories" title={t("Activity categories")} />,
    sessions: <AdminSessions view="sessions" />, tables: <AdminTables view="tables" />,
    ingredients: <AdminInventory view="ingredients" />, recipes: <AdminInventory view="recipes" />,
    suppliers: <AdminSuppliers view="suppliers" />, purchases: <AdminSuppliers view="purchases" />, customers: <AdminCustomers />,
    reviews: <Moderation reviews={reviews} onRemove={id => setReviews(rows => rows.filter(row => row.reviewId !== id))} />,
    coupons: <Coupons />, payments: <AdminOrders payments />,
    gallery: <AdminWebsite view="gallery" />, "gallery-categories": <AdminCategories field="galleryCategories" title={t("Gallery categories")} />,
    announcements: <AdminWebsite view="announcements" />, faqs: <AdminWebsite view="faqs" />,
    hours: <AdminWebsite view="hours" />, messages: <AdminWebsite view="messages" />,
  }

  return <div className="admin-shell admin-workspace" data-drawer={drawerOpen} onKeyDown={event => {
    if (event.key === "Escape" && drawerOpen) {
      closeDrawer()
    }
  }}>
    {drawerOpen && <button className="admin-drawer-backdrop" aria-label={t("Close admin navigation")} onClick={closeDrawer} />}
    <aside className="admin-sidebar" id="admin-navigation">
      <div className="admin-sidebar-top"><Link to="/admin-preview"><img src={language === "ar" ? logoAr : logo} alt={t("Soukoun Coffee & Calm")} /></Link>
        <button type="button" className="store-icon" aria-label={t("Close sidebar")} onClick={closeDrawer}><X size={22} /></button>
      </div>
      <nav aria-label={t("Admin navigation")}>{groups.map(group => <div className="admin-nav-group" key={group.title}>
        <h2>{t(group.title)}</h2>{group.pages.map(([id, label]) => <NavLink key={id} end to={adminLink(id)} onClick={() => setDrawerKey("")}>{t(label)}</NavLink>)}
      </div>)}</nav>
      <Link className="admin-open-site" to="/"><ArrowUpRight size={17} /> {" "}{t("Open Website")}</Link>
    </aside>

    <div className="admin-main-column" inert={drawerOpen}>
      <header className="admin-topbar">
        <button id="admin-drawer-toggle" type="button" className="store-icon admin-drawer-toggle" aria-label={t("Toggle admin navigation")}
          aria-expanded={drawerOpen} aria-controls="admin-navigation" onClick={() => setDrawerKey(drawerOpen ? "" : location.key)}><Menu size={24} /></button>
        <div><span>{t("Soukoun management")}</span><h1>{t(title)}</h1></div>
        <details className="admin-profile" key={location.key}>
          <summary><span className="admin-avatar">{profile?.firstName?.slice(0, 1) || "A"}</span><span>{profile?.firstName || t("Administrator")}</span><ChevronDown size={15} /></summary>
          <div className="store-popover"><strong>{profile?.name}</strong><p>{t("Development administrator")}</p><Link to="/">{t("Open Website")}</Link>
            <button type="button" onClick={() => { logout(); navigate("/login", { replace: true }) }}>{t("Logout")}</button>
          </div>
        </details>
      </header>
      <main className="cafe-page admin-content" key={section}>
        <p className="admin-demo-label">{t("Development preview · Mock data only")}</p>
        {pages[section] ?? <AdminSummary report={section} />}
      </main>
    </div>
  </div>
}

export default function Admin() {
  return <ShopProvider preview={previewShop}><CartProvider mockData={previewCart}><AdminWorkspace /></CartProvider></ShopProvider>
}
