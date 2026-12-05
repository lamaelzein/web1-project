import { lazy, Suspense } from "react"
import { Routes, Route, Navigate, useLocation } from "react-router-dom"
import MainLayout from "./layouts/MainLayout"
import { AccountPage } from "./layouts/AccessPrompt"
import ProtectedRoute from "./layouts/ProtectedRoute"
import TableReservations from "./pages/TableReservations"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import Bookings from "./pages/Booking"
import Activities from "./pages/Activities"
import Cart, { OrdersPage } from "./pages/Cart"
import About from "./pages/About"
import Gallery from "./pages/Gallery"
import Menu from "./pages/Menu"
import Favorites from "./pages/Favorites"
import Profile from "./pages/Profile"
import Events from "./pages/Events"
import Contact from "./pages/Contact"
import symbol from "./assets/soukoun-symbol.svg"

const Admin = import.meta.env.DEV ? lazy(() => import("./pages/Admin")) : null

function AdminRoute() {
  if (!import.meta.env.DEV || !Admin) return <Navigate to="/" replace />
  return <ProtectedRoute administrator>
    <Suspense fallback={<div className="brand-loading" role="status"><img src={symbol} alt="" />Loading admin dashboard…</div>}><Admin /></Suspense>
  </ProtectedRoute>
}

function LegacyRoute() {
  const { pathname, search, hash } = useLocation()
  return <Navigate replace to={(pathname.slice("/dashboard".length) || "/") + search + hash} />
}

export default function App() {
  return <Routes>
    <Route path="login" element={<Login />} />
    <Route path="dashboard/*" element={<LegacyRoute />} />
    <Route element={<MainLayout />}>
      <Route index element={<Dashboard />} />
      <Route path="menu" element={<Menu />} />
      <Route path="activities" element={<Activities />} />
      <Route path="table-reservations" element={<TableReservations />} />
      <Route path="events" element={<Events />} />
      <Route path="gallery" element={<Gallery />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="cart" element={<Cart />} />
      <Route path="bookings" element={<AccountPage action="view your bookings"><Bookings /></AccountPage>} />
      <Route path="favorites" element={<AccountPage action="save your favorites"><Favorites /></AccountPage>} />
      <Route path="profile" element={<AccountPage action="view your profile"><Profile /></AccountPage>} />
      <Route path="orders" element={<AccountPage action="view your orders"><OrdersPage /></AccountPage>} />
    </Route>
    {import.meta.env.DEV && <Route path="admin-preview/:section?" element={<AdminRoute />} />}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
