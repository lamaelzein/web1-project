import { useLanguage } from "../context/LanguageContext"
import { useRef, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useCart, type PaymentMethod, type OrderHistory } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import { useAuth } from "../context/AuthContext"
import { useAccountAccess } from "../layouts/AccessPrompt"
import { PageIntro } from "./ShopUI"

export function OrderList({ orders }: { orders: OrderHistory[] }) {
  const { t, language } = useLanguage()
  return orders.length ? <ul className="cafe-records">{orders.map(order => <li key={order.id}>
    <div><strong>${order.total.toFixed(2)}</strong><p>{order.date.includes("T") ? new Date(order.date).toLocaleString(language) : order.date}</p>
      <p>{order.items.map(item => `${t(item.name, item.nameAr)} × ${item.participants ?? item.quantity}`).join(", ")}</p>
      {order.payment && <p>{t(order.payment.method)} · {t(order.payment.status)}</p>}
    </div>
    <span className="cafe-tag">{t(order.status ?? "Completed")}</span>
  </li>)}</ul> : <p>{t("No orders yet.")}</p>
}

export default function Cart() {
  const { t, language } = useLanguage()
  const { isLoggedIn } = useAuth()
  const requireAccount = useAccountAccess()
  const { cart, coupons, history, checkout, removeFromCart, updateQuantity } = useCart()
  const { data, myBookings, cancelBooking } = useShop()
  const [couponCode, setCoupon] = useState("")
  const [method, setMethod] = useState<PaymentMethod>("Cash")
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null)
  const lastSubmittedCart = useRef<typeof cart | null>(null)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const coupon = coupons.find(row => row.code === couponCode && !row.used)
  const discount = Math.min(subtotal, coupon?.value ?? 0)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requireAccount("complete checkout")) return
    if (lastSubmittedCart.current === cart) return
    const invalid = cart.some(item => {
      if (!item.bookingId) {
        const product = data.products.find(row => row.id === item.id)
        return !product || product.available === false
      }
      const booking = myBookings.find(row => row.id === item.bookingId)
      const session = data.sessions.find(row => row.id === booking?.sessionId)
      return !booking || booking.status !== "Pending" || !session || session.cancelled || Date.parse(session.startAt) <= Date.now()
    })
    if (invalid) { setFeedback({ error: true, text: "Remove unavailable products or expired bookings before checkout." }); return }
    const result = checkout(coupon?.code, method)
    setFeedback({ error: !result.success, text: result.message })
    if (result.success) {
      lastSubmittedCart.current = cart
      setCoupon("")
    }
  }

  return <div className="cafe-page">
    <PageIntro title={t("Your cart")}>{t("A little something to look forward to.")}</PageIntro>
    {feedback && <p className="cafe-panel" role={feedback.error ? "alert" : "status"}>{t(feedback.text)}</p>}
    {cart.length ? <div className="cafe-grid cafe-details">
      <section className="cafe-panel"><h2>{t("Order items")}</h2><ul className="cafe-records">{cart.map(item => <li key={item.id}>
        {item.image && <img src={item.image} alt="" />}
        <div><strong>{t(item.name, item.nameAr)}</strong><p>${(item.price * item.quantity).toFixed(2)}</p>
          {item.sessionStart && <p>{new Date(item.sessionStart).toLocaleString(language)} · {item.participants} {" "}{t("participants")}</p>}
          {!item.bookingId && <div className="cafe-toolbar">
            <button type="button" className="cafe-icon" aria-label={`${t("Decrease")} ${t(item.name, item.nameAr)}`} onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={16} /></button>
            <span>{item.quantity}</span>
            <button type="button" className="cafe-icon" aria-label={`${t("Increase")} ${t(item.name, item.nameAr)}`} onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={16} /></button>
          </div>}
        </div><button type="button" className="cafe-icon" aria-label={`${t("Remove")} ${t(item.name, item.nameAr)}`} onClick={() => {
          if (item.bookingId) cancelBooking(item.bookingId)
          removeFromCart(item.id)
        }}><Trash2 size={17} /></button>
      </li>)}</ul></section>
      <form className="cafe-panel cafe-form" onSubmit={submit}>
        <h2>{t("Checkout")}</h2>
        {isLoggedIn && <><label>{t("Available coupon")}<select value={couponCode} onChange={event => setCoupon(event.target.value)}>
          <option value="">{t("No coupon")}</option>{coupons.filter(row => !row.used).map(row => <option key={row.code} value={row.code}>{row.code} · ${row.value} {" "}{t("off")}</option>)}
        </select></label>
        <label>{t("Payment method")}<select value={method} onChange={event => setMethod(event.target.value === "Cash" ? "Cash" : "Simulated card")}>
          <option value="Cash">{t("Cash")}</option><option value="Simulated card">{t("Simulated card")}</option>
        </select></label>
        <p>{method === "Cash" ? t("Payment stays pending until receipt is confirmed.") : t("University simulation. No payment details are collected.")}</p></>}
        <dl><div><dt>{t("Subtotal")}</dt><dd>${subtotal.toFixed(2)}</dd></div><div><dt>{t("Discount")}</dt><dd>−${discount.toFixed(2)}</dd></div>
          <div><dt><strong>{t("Total")}</strong></dt><dd><strong>${(subtotal - discount).toFixed(2)}</strong></dd></div></dl>
        <button className="cafe-button">{isLoggedIn ? t("Place order") : t("Continue to Checkout")}</button>
      </form>
    </div> : <div className="cafe-panel"><p>{t("Your cart is empty.")}</p><Link to="/menu">{t("Explore the menu")}</Link></div>}
    {isLoggedIn && <section className="cafe-section"><h2>{t("Order history")}</h2><OrderList orders={history} /></section>}
  </div>
}

export function OrdersPage() {
  const { t } = useLanguage()
  const { history } = useCart()
  return <div className="cafe-page"><PageIntro title={t("My Orders")}>{t("Your Soukoun orders and payment updates.")}</PageIntro>
    <section className="cafe-panel"><OrderList orders={history} /></section>
  </div>
}
