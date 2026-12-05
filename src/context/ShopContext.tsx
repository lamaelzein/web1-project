import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"
import { shopSeed, sampleDate, type Activity, type ActivitySession, type Booking, type ContactMessage, type Ingredient, type RecipeLine, type Status, type StockPurchase, type Supplier, type TableReservation } from "../data/shopData"
import { useAuth } from "./AuthContext"

export interface AccountPreview { email: string; firstName: string; lastName: string; role: "Customer"; active: boolean }
export interface ShopData extends typeofSeed {
  bookings: Booking[]
  reservations: TableReservation[]
  messages: ContactMessage[]
  ingredients: Ingredient[]
  recipes: RecipeLine[]
  suppliers: Supplier[]
  purchases: StockPurchase[]
  inactiveAccounts: string[]
}
type typeofSeed = Omit<typeof shopSeed, "sessions" | "tables" | "announcements"> & {
  sessions: ActivitySession[]
  tables: import("../data/shopData").CoffeeTable[]
  announcements: import("../data/shopData").Announcement[]
}

function readList<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]")
    return Array.isArray(value) ? value as T[] : []
  } catch { return [] }
}

interface LegacyBooking { id: number; activity: string; image?: string; price: number; date: string }
type LegacyActivity = Omit<Activity, "categoryId">

function loadShop(): ShopData {
  const custom = readList<LegacyActivity>("activities_custom").filter(activity =>
    !shopSeed.activities.some(original => original.id === activity.id)
  )
  const emails = readList<{ email: string }>("users").map(user => user.email)
  return {
    ...shopSeed,
    activities: [...shopSeed.activities, ...custom.map(activity => ({ ...activity, categoryId: 2 }))],
    sessions: [...shopSeed.sessions, ...custom.map(activity => ({
      id: activity.id, activityId: activity.id, startAt: sampleDate(7), capacity: 8, cancelled: false,
    }))],
    bookings: emails.flatMap(userId => readList<LegacyBooking>(`bookings_${userId}`).map(row => ({
      id: row.id, userId, name: row.activity, image: row.image, startAt: row.date,
      participants: 1, price: row.price, status: "Pending" as const,
    }))),
    reservations: [], messages: [], ingredients: [], recipes: [], suppliers: [], purchases: [], inactiveAccounts: [],
  }
}

export interface ShopPreview {
  ownerId: string
  customers: AccountPreview[]
  records: Partial<ShopData>
}

function useShopState(preview?: ShopPreview) {
  const { getCurrentCustomer } = useAuth()
  const [data, renderData] = useState<ShopData>(() => preview ? {
    ...shopSeed, bookings: [], reservations: [], messages: [], ingredients: [],
    recipes: [], suppliers: [], purchases: [], inactiveAccounts: [], ...preview.records,
  } : loadShop())
  const latest = useRef(data)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(interval)
  }, [])
  const ownerId = preview?.ownerId ?? getCurrentCustomer()?.email

  function setData(change: (previous: ShopData) => ShopData) {
    const next = change(latest.current)
    latest.current = next
    renderData(next)
  }

  function remaining(session: ActivitySession) {
    return seatsRemaining(data, session)
  }

  function book(sessionId: number, participants: number, id: number): Booking | string {
    const owner = getCurrentCustomer()
    const current = latest.current
    const session = current.sessions.find(row => row.id === sessionId)
    const activity = current.activities.find(row => row.id === session?.activityId)
    if (!owner || !session || !activity || activity.active === false || session.cancelled || Date.parse(session.startAt) <= Date.now()) return "Choose an upcoming session."
    if (!Number.isInteger(participants) || participants < 1 || participants > seatsRemaining(current, session)) return "Choose a participant count within the available capacity."
    if (current.bookings.some(row => row.userId === owner.email && row.sessionId === sessionId && row.status !== "Cancelled")) return "You already have a booking for this session."
    const booking: Booking = {
      id, userId: owner.email, activityId: activity.id, sessionId, name: activity.name, nameAr: activity.nameAr, image: activity.image,
      startAt: session.startAt, participants, price: activity.price, status: "Pending",
    }
    setData(previous => ({ ...previous, bookings: [...previous.bookings, booking] }))
    return booking
  }

  function reserve(input: Omit<TableReservation, "userId" | "reservationId" | "status">) {
    const owner = getCurrentCustomer()
    const current = latest.current
    const table = current.tables.find(row => row.tableId === input.tableId && row.active)
    if (!owner || !table || !Number.isInteger(input.numberOfGuests) || input.numberOfGuests < 1 || input.numberOfGuests > table.capacity) return "Choose a table with enough seats."
    const start = Date.parse(input.startAt)
    const end = Date.parse(input.endAt)
    if (!Number.isFinite(start) || !Number.isFinite(end) || start <= Date.now() || end <= start) return "Choose a valid future start and end time."
    if (!tableAvailable(current, input.tableId, input.startAt, input.endAt)) return "This table already has a reservation at that time."
    const reservation: TableReservation = { ...input, userId: owner.email, reservationId: Date.now(), status: "Pending" }
    setData(previous => ({ ...previous, reservations: [...previous.reservations, reservation] }))
    return ""
  }

  function cancelBooking(id: number) {
    const email = getCurrentCustomer()?.email
    setData(previous => ({ ...previous, bookings: previous.bookings.map(row =>
      row.id === id && row.userId === email && canCancel(row.status, row.startAt) ? { ...row, status: "Cancelled" } : row,
    ) }))
  }

  function cancelReservation(id: number) {
    const email = getCurrentCustomer()?.email
    setData(previous => ({ ...previous, reservations: previous.reservations.map(row =>
      row.reservationId === id && row.userId === email && canCancel(row.status, row.startAt) ? { ...row, status: "Cancelled" } : row,
    ) }))
  }

  function sendMessage(input: Omit<ContactMessage, "id" | "userId" | "read">) {
    const owner = getCurrentCustomer()
    if (!owner) return false
    setData(previous => ({ ...previous, messages: [...previous.messages, { ...input, id: Date.now(), userId: owner.email, read: false }] }))
    return true
  }

  function getCustomers(): AccountPreview[] {
    return (preview?.customers ?? []).map(({ email, firstName, lastName }) => ({
      email, firstName, lastName, role: "Customer", active: !data.inactiveAccounts.includes(email),
    }))
  }

  return {
    data, setData, now, remaining, book, reserve, cancelBooking, cancelReservation, sendMessage, getCustomers, ownerId,
    myBookings: data.bookings.filter(row => preview ? true : row.userId === ownerId),
    myReservations: data.reservations.filter(row => preview ? true : row.userId === ownerId),
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function canCancel(status: Status, startAt: string, now = Date.now()) {
  return (status === "Pending" || status === "Confirmed") && Date.parse(startAt) > now
}

function seatsRemaining(data: ShopData, session: ActivitySession) {
  return Math.max(0, session.capacity - data.bookings.reduce((used, row) =>
    used + (row.sessionId === session.id && row.status !== "Cancelled" ? row.participants : 0), 0))
}

// eslint-disable-next-line react-refresh/only-export-components
export function tableAvailable(data: ShopData, tableId: number, startAt: string, endAt: string) {
  return !data.reservations.some(row => row.tableId === tableId && row.status !== "Cancelled" &&
    Date.parse(startAt) < Date.parse(row.endAt) && Date.parse(endAt) > Date.parse(row.startAt))
}

const ShopContext = createContext<ReturnType<typeof useShopState> | null>(null)

export function ShopProvider({ children, preview }: { children: ReactNode; preview?: ShopPreview }) {
  useLocation()
  const value = useShopState(preview)
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const shop = useContext(ShopContext)
  if (!shop) throw new Error("ShopProvider is required.")
  return shop
}
