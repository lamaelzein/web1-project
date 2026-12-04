import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import type { Status } from "../data/shopData"

export interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  image?: string
  bookingId?: number
  participants?: number
  sessionStart?: string
}

export interface Coupon {
  code: string
  value: number
  used: boolean
  createdAt: string
}

export type PaymentMethod = "Cash" | "Simulated card"
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded"
export interface Payment { method: PaymentMethod; status: PaymentStatus; amount: number }
export interface LoyaltyTransaction { id: string; orderId?: string; date: string; points: number }

export interface OrderHistory {
  id: string
  items: CartItem[]
  total: number
  pointsEarned: number
  couponUsed?: string
  date: string
  completedAt?: string
  status?: Status
  payment?: Payment
  subtotal?: number
  discount?: number
}

interface AccountData {
  cart: CartItem[]
  history: OrderHistory[]
  coupons: Coupon[]
  points: number
}

const POINTS_PER_DOLLAR = 5
const COUPON_VALUE = 20
export const COUPON_POINTS = 500

const empty = (): AccountData => ({ cart: [], history: [], coupons: [], points: 0 })
const currentEmail = () => localStorage.getItem("token") ? localStorage.getItem("currentUserEmail") ?? "" : ""
const roundCurrency = (value: number) => Math.round(value * 100) / 100

function readAccount(email: string): AccountData {
  if (!email) return empty()
  try {
    const saved = JSON.parse(localStorage.getItem(`data_${email}`) ?? "null") as
      (Partial<AccountData> & { orderHistory?: OrderHistory[] }) | null
    return {
      cart: saved?.cart ?? [], history: saved?.orderHistory ?? [],
      coupons: saved?.coupons ?? [], points: Math.max(0, saved?.points ?? 0) % COUPON_POINTS,
    }
  } catch {
    return empty()
  }
}

function writeAccount(email: string, data: AccountData) {
  const withoutUpload = (item: CartItem) => item.image?.startsWith("data:")
    ? { ...item, image: undefined } : item
  try {
    localStorage.setItem(`data_${email}`, JSON.stringify({
      points: data.points, coupons: data.coupons,
      cart: data.cart.map(withoutUpload),
      orderHistory: data.history.map(row => ({ ...row, items: row.items.map(withoutUpload) })),
    }))
  } catch {
    // The current tab remains usable if browser storage is disabled or full.
  }
}

function awardLoyalty(order: OrderHistory, account: AccountData) {
  const earned = Math.max(0, Math.floor(order.payment?.amount ?? 0) * POINTS_PER_DOLLAR)
  const balance = account.points % COUPON_POINTS + earned
  const coupons: Coupon[] = Array.from({ length: Math.floor(balance / COUPON_POINTS) }, (_, index) => ({
    code: `SOUKOUN-${order.id}-${index + 1}`, value: COUPON_VALUE, used: false,
    createdAt: order.completedAt ?? order.date,
  }))

  return { ...account, points: balance % COUPON_POINTS, coupons: [...account.coupons, ...coupons],
    history: account.history.map(row => row.id === order.id ? { ...row, pointsEarned: earned } : row) }
}

function useCartState() {
  const [account, setAccount] = useState(() => ({ email: currentEmail(), data: readAccount(currentEmail()) }))
  const latest = useRef(account)

  function loadUserData(email: string) {
    const next = { email, data: readAccount(email) }
    latest.current = next
    setAccount(next)
  }

  function commit(change: (data: AccountData) => AccountData) {
    const email = currentEmail()
    if (!email || email !== latest.current.email) return
    const data = change(latest.current.data)
    if (data === latest.current.data) return
    const next = { email, data }
    latest.current = next
    setAccount(next)
    writeAccount(email, data)
  }

  function addToCart(item: Omit<CartItem, "quantity">) {
    if (!Number.isFinite(item.price) || item.price < 0) return
    commit(data => {
      const existing = data.cart.find(row => row.id === item.id)
      if (existing?.bookingId) return data
      const cart = existing
        ? data.cart.map(row => row.id === item.id ? { ...row, quantity: row.quantity + 1 } : row)
        : [...data.cart, { ...item, quantity: 1 }]
      return { ...data, cart }
    })
  }

  function removeFromCart(id: number) {
    commit(data => ({ ...data, cart: data.cart.filter(row => row.id !== id) }))
  }

  function updateQuantity(id: number, quantity: number) {
    if (!Number.isInteger(quantity)) return
    commit(data => {
      if (data.cart.find(row => row.id === id)?.bookingId) return data
      return { ...data, cart: quantity < 1 ? data.cart.filter(row => row.id !== id)
        : data.cart.map(row => row.id === id ? { ...row, quantity } : row) }
    })
  }

  function clearCart() {
    commit(data => ({ ...data, cart: [] }))
  }

  function checkout(couponCode?: string, method: PaymentMethod = "Cash") {
    const { data, email } = latest.current
    if (!data.cart.length || !email || email !== currentEmail()) return { success: false, message: "Your cart is empty." }
    const subtotal = roundCurrency(data.cart.reduce((sum, row) => sum + row.price * row.quantity, 0))
    if (!Number.isFinite(subtotal) || subtotal < 0) return { success: false, message: "Check the prices in your cart." }
    const coupon = data.coupons.find(row => row.code === couponCode && !row.used)
    if (couponCode && !coupon) return { success: false, message: "That coupon is invalid or already used." }
    const discount = Math.max(0, Math.min(subtotal, coupon?.value ?? 0))
    const total = roundCurrency(subtotal - discount)
    const order: OrderHistory = {
      id: `ORD-${crypto.randomUUID()}`, items: data.cart.map(row => ({ ...row })),
      date: new Date().toISOString(), total, subtotal, discount, pointsEarned: 0, couponUsed: coupon?.code,
      status: "Pending", payment: { method, status: method === "Cash" ? "Pending" : "Paid", amount: total },
    }
    commit(previous => ({
      ...previous, cart: [], history: [order, ...previous.history],
      coupons: previous.coupons.map(row => row.code === coupon?.code ? { ...row, used: true } : row),
    }))
    return { success: true, message: "Order placed. You can follow it in your order history." }
  }

  function updateOrder(id: string, action: Status | "Receive cash" | "Fail payment" | "Refund payment") {
    if (!import.meta.env.DEV || !currentEmail() || currentEmail() !== latest.current.email) return false
    const previous = latest.current.data
    const order = previous.history.find(row => row.id === id)
    if (!order?.status || !order.payment || order.status === "Completed" || order.status === "Cancelled") return false
    const updated = { ...order, payment: { ...order.payment } }
    if (action === "Receive cash" && updated.payment.method === "Cash" && updated.payment.status === "Pending") {
      updated.payment.status = "Paid"
    } else if (action === "Fail payment" && updated.payment.status === "Pending") {
      updated.payment.status = "Failed"
    } else if (action === "Refund payment" && updated.payment.status === "Paid") {
      updated.payment.status = "Refunded"
      updated.status = "Cancelled"
    } else if (action === "Confirmed" && order.status === "Pending" && updated.payment.status !== "Failed") {
      updated.status = "Confirmed"
    } else if (action === "Completed" && order.status === "Confirmed" && updated.payment.status === "Paid") {
      updated.status = "Completed"
      updated.completedAt = new Date().toISOString()
    } else if (action === "Cancelled" && updated.payment.status !== "Paid") {
      updated.status = "Cancelled"
    } else {
      return false
    }

    commit(data => {
      const next = {
        ...data, history: data.history.map(row => row.id === id ? updated : row),
        coupons: data.coupons.map(row => updated.status === "Cancelled" && row.code === order.couponUsed
          ? { ...row, used: false } : row),
      }
      return updated.status === "Completed" ? awardLoyalty(updated, next) : next
    })
    return true
  }

  const data = currentEmail() === account.email ? account.data : empty()
  const loyaltyTransactions: LoyaltyTransaction[] = [
    ...data.history.filter(order => order.pointsEarned > 0).map(order => ({
      id: order.id, orderId: order.id, date: order.completedAt ?? order.date, points: order.pointsEarned,
    })),
    ...data.coupons.map(coupon => ({ id: coupon.code, date: coupon.createdAt, points: -COUPON_POINTS })),
  ].sort((first, second) => Date.parse(second.date) - Date.parse(first.date))

  return { ...data, loyaltyTransactions, loadUserData, addToCart, removeFromCart, updateQuantity, clearCart, checkout, updateOrder }
}

const CartContext = createContext<ReturnType<typeof useCartState> | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  return <CartContext.Provider value={useCartState()}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error("CartProvider is required.")
  return cart
}
