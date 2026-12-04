import { Link, NavLink, useParams } from "react-router-dom"
import { CalendarDays, ChartColumn, Coffee, Image, LayoutDashboard, Menu, Package, ShoppingBag, Truck, Users } from "lucide-react"
import { useCart } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import { useAuth } from "../context/AuthContext"
import { AdminActivityCatalog, AdminInventory, AdminMenu, AdminSuppliers, AdminWebsite } from "./AdminCatalog"
import { AdminCustomers, AdminOrders, AdminSessions, AdminTables } from "./AdminOperations"
import { PageIntro } from "./ShopUI"

const sections = [
  { id: "overview", title: "Overview", icon: LayoutDashboard, content: () => <AdminSummary /> },
  { id: "menu", title: "Menu", icon: Menu, content: AdminMenu },
  { id: "activities", title: "Activities", icon: CalendarDays, content: () => <><AdminActivityCatalog /><AdminSessions /></> },
  { id: "orders", title: "Orders & payments", icon: ShoppingBag, content: AdminOrders },
  { id: "inventory", title: "Inventory", icon: Package, content: AdminInventory },
  { id: "suppliers", title: "Suppliers & purchases", icon: Truck, content: AdminSuppliers },
  { id: "tables", title: "Coffee tables", icon: Coffee, content: AdminTables },
  { id: "customers", title: "Customers", icon: Users, content: AdminCustomers },
  { id: "website", title: "Website", icon: Image, content: AdminWebsite },
  { id: "reports", title: "Reports", icon: ChartColumn, content: () => <AdminSummary reports /> },
]

function AdminSummary({ reports = false }: { reports?: boolean }) {
  const { history } = useCart()
  const { data, myBookings, myReservations, getCustomers } = useShop()
  const { getCurrentCustomer } = useAuth()
  const paid = history.filter(order => order.payment?.status === "Paid" || !order.payment)
  const revenue = paid.reduce((total, row) => total + (row.payment?.amount ?? row.total), 0)
  const pending = [...history, ...myBookings, ...myReservations].filter(row => row.status === "Pending").length
  const customers = getCustomers().filter(row => row.email === getCurrentCustomer()?.email).length
  const daily = new Map<string, number>()
  const products = new Map<string, number>()
  for (const order of paid) {
    const date = new Date(order.date)
    const day = Number.isFinite(date.getTime()) ? date.toLocaleDateString() : order.date
    daily.set(day, (daily.get(day) ?? 0) + (order.payment?.amount ?? order.total))
    for (const item of order.items) {
      if (!item.bookingId) products.set(item.name, (products.get(item.name) ?? 0) + item.quantity)
    }
  }
  const metrics = [
    ["Revenue", `$${revenue.toFixed(2)}`], ["Orders", history.length], ["Customers", customers],
    ["Activity bookings", myBookings.length], ["Table reservations", myReservations.length], ["Pending requests", pending],
  ]
  return <>
    <div className="cafe-grid admin-metrics">{metrics.map(([label, value]) => <section className="cafe-panel" key={label}><h2>{label}</h2><p>{value}</p></section>)}</div>
    <div className="cafe-grid cafe-details">
      <section className="cafe-panel"><h2>Sales by date</h2>{!daily.size && <p>No paid sales yet.</p>}
        {[...daily].map(([day, amount]) => <div className="admin-sale" key={day}><span>{day}</span>
          <meter aria-label={`Sales on ${day}`} value={amount} min={0} max={Math.max(1, ...daily.values())} /><strong>${amount.toFixed(2)}</strong></div>)}
      </section>
      <section className="cafe-panel"><h2>Popular products</h2>{!products.size && <p>No product sales yet.</p>}
        <ul>{[...products].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => <li key={name}>{name} · {count} sold</li>)}</ul>
      </section>
      <section className="cafe-panel"><h2>Recent orders</h2>{!history.length && <p>No orders yet.</p>}
        <ul>{history.slice(0, 5).map(row => <li key={row.id}>${row.total.toFixed(2)} · {row.status ?? "Completed"} · {row.items.map(item => item.name).join(", ")}</li>)}</ul>
      </section>
      {reports && <>
        <section className="cafe-panel"><h2>Orders and bookings by status</h2>
          {["Pending", "Confirmed", "Completed", "Cancelled"].map(status => <p key={status}>{status} · {history.filter(row => (row.status ?? "Completed") === status).length} orders · {myBookings.filter(row => row.status === status).length} bookings</p>)}
        </section>
        <section className="cafe-panel"><h2>Ingredient purchases</h2>
          <p>{data.purchases.length} purchases · ${data.purchases.flatMap(row => row.lines).reduce((sum, line) => sum + line.quantity * line.unitCost, 0).toFixed(2)}</p>
          {data.ingredients.map(row => <p key={row.id}>{row.name} · {data.purchases.flatMap(purchase => purchase.lines).filter(line => line.ingredientId === row.id).reduce((sum, line) => sum + line.quantity, 0)} {row.unit}</p>)}
        </section>
      </>}
    </div>
  </>
}

export default function Admin() {
  const { section } = useParams()
  const active = sections.find(row => row.id === section) ?? sections[0]
  const Content = active.content
  return <div className="admin-shell">
    <aside><Link className="admin-brand" to="/admin-preview"><Coffee size={21} /> Soukoun</Link>
      <nav aria-label="Admin navigation">{sections.map(row => <NavLink key={row.id} end
        to={row.id === "overview" ? "/admin-preview" : `/admin-preview/${row.id}`}><row.icon size={16} aria-hidden="true" />{row.title}</NavLink>)}</nav>
      <Link className="cafe-preview-link" to="/dashboard">Customer dashboard</Link>
    </aside>
    <main className="cafe-page admin-content"><PageIntro title={active.title}>Development preview · Simulated management for the signed-in account</PageIntro>
      <Content key={active.id} />
    </main>
  </div>
}
