import { items } from "./menuItems"
import { sampleDate, shopSeed } from "./shopData"
import type { AccountData } from "../context/CartContext"
import type { ShopPreview } from "../context/ShopContext"
import type { Review } from "../context/ReviewsContext"

const guest = "guest-one@example.test"
const secondGuest = "guest-two@example.test"
const croissant = items.find(item => item.id === 1)!
const lemonade = items.find(item => item.id === 34)!
const session = shopSeed.sessions[0]
const activity = shopSeed.activities.find(row => row.id === session.activityId)!

export const previewShop: ShopPreview = {
  ownerId: guest,
  customers: [
    { email: guest, firstName: "Demo", lastName: "Guest One", role: "Customer", active: true },
    { email: secondGuest, firstName: "Demo", lastName: "Guest Two", role: "Customer", active: true },
  ],
  records: {
    bookings: [{ id: 401, userId: guest, activityId: activity.id, sessionId: session.id, name: activity.name,
      image: activity.image, startAt: session.startAt, participants: 2, price: activity.price, status: "Pending" }],
    reservations: [{ reservationId: 501, userId: secondGuest, tableId: 2, startAt: sampleDate(3),
      endAt: sampleDate(3, 17), numberOfGuests: 3, status: "Pending" }],
    messages: [{ id: 601, userId: guest, name: "Demo Guest One", email: guest, subject: "Workshop inquiry",
      message: "Example message asking about availability for a small pottery group.", read: false }],
  },
}

const paid = lemonade.price * 2 + croissant.price
const pending = activity.price * 2
export const previewCart: AccountData = {
  cart: [], points: 0,
  coupons: [{ code: "DEMO-COFFEE", value: 20, used: false, active: true, createdAt: sampleDate(-3) }],
  history: [
    { id: "DEMO-102", userId: guest, total: pending, pointsEarned: 0, date: sampleDate(0),
      status: "Pending", payment: { method: "Cash", status: "Pending", amount: pending },
      items: [{ id: 401, name: activity.name, price: pending, quantity: 1, bookingId: 401, participants: 2 }] },
    { id: "DEMO-101", userId: secondGuest, total: paid, pointsEarned: Math.floor(paid) * 5, date: sampleDate(-2),
      status: "Completed", payment: { method: "Simulated card", status: "Paid", amount: paid },
      items: [{ ...lemonade, quantity: 2 }, { ...croissant, quantity: 1 }] },
  ],
}

export const previewReviews: Review[] = [
  { reviewId: 1, userId: secondGuest, customerName: "Demo Guest Two", menuItemId: lemonade.id,
    createdAt: sampleDate(-2), rating: 5, comment: "Example review for practicing moderation in the demo." },
]
