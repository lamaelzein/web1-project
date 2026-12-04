import { useRef, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useCart, type PaymentMethod, type OrderHistory } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import { PageIntro } from "./ShopUI"

export function OrderList({ orders }: { orders: OrderHistory[] }) {
  return orders.length ? <ul className="cafe-records">{orders.map(order => <li key={order.id}>
    <div><strong>${order.total.toFixed(2)}</strong><p>{order.date.includes("T") ? new Date(order.date).toLocaleString() : order.date}</p>
      <p>{order.items.map(item => `${item.name} × ${item.participants ?? item.quantity}`).join(", ")}</p>
      {order.payment && <p>{order.payment.method} · {order.payment.status}</p>}
    </div>
    <span className="cafe-tag">{order.status ?? "Completed"}</span>
  </li>)}</ul> : <p>No orders yet.</p>
}

export default function Cart() {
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
    if (lastSubmittedCart.current === cart) return
    const invalid = cart.some(item => {
      if (!item.bookingId) return data.products.find(product => product.id === item.id)?.available === false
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
    <PageIntro title="Your cart">A little something to look forward to.</PageIntro>
    {feedback && <p className="cafe-panel" role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
    {cart.length ? <div className="cafe-grid cafe-details">
      <section className="cafe-panel"><h2>Order items</h2><ul className="cafe-records">{cart.map(item => <li key={item.id}>
        {item.image && <img src={item.image} alt="" />}
        <div><strong>{item.name}</strong><p>${(item.price * item.quantity).toFixed(2)}</p>
          {item.sessionStart && <p>{new Date(item.sessionStart).toLocaleString()} · {item.participants} participants</p>}
          {!item.bookingId && <div className="cafe-toolbar">
            <button type="button" className="cafe-icon" aria-label={`Decrease ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={16} /></button>
            <span>{item.quantity}</span>
            <button type="button" className="cafe-icon" aria-label={`Increase ${item.name}`} onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={16} /></button>
          </div>}
        </div><button type="button" className="cafe-icon" aria-label={`Remove ${item.name}`} onClick={() => {
          if (item.bookingId) cancelBooking(item.bookingId)
          removeFromCart(item.id)
        }}><Trash2 size={17} /></button>
      </li>)}</ul></section>
      <form className="cafe-panel cafe-form" onSubmit={submit}>
        <h2>Checkout</h2>
        <label>Available coupon<select value={couponCode} onChange={event => setCoupon(event.target.value)}>
          <option value="">No coupon</option>{coupons.filter(row => !row.used).map(row => <option key={row.code} value={row.code}>{row.code} · ${row.value} off</option>)}
        </select></label>
        <label>Payment method<select value={method} onChange={event => setMethod(event.target.value === "Cash" ? "Cash" : "Simulated card")}>
          <option>Cash</option><option>Simulated card</option>
        </select></label>
        <p>{method === "Cash" ? "Payment stays pending until receipt is confirmed." : "University simulation. No payment details are collected."}</p>
        <dl><div><dt>Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div><div><dt>Discount</dt><dd>−${discount.toFixed(2)}</dd></div>
          <div><dt><strong>Total</strong></dt><dd><strong>${(subtotal - discount).toFixed(2)}</strong></dd></div></dl>
        <button className="cafe-button">Place order</button>
      </form>
    </div> : <div className="cafe-panel"><p>Your cart is empty.</p><Link to="/dashboard/menu">Explore the menu</Link></div>}
    <section className="cafe-section"><h2>Order history</h2><OrderList orders={history} /></section>
  </div>
}
