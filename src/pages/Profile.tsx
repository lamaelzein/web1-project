import { useLanguage } from "../context/LanguageContext"
import { useState } from "react"
import { COUPON_POINTS, useCart } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import { BookingList } from "./Booking"
import { ReservationList } from "./TableReservations"
import { PageIntro } from "./ShopUI"
import { Mail, Edit3, Check, X, Star, Ticket, ShoppingBag, TrendingUp } from "lucide-react"

interface ProfileDetails {
  firstName: string
  lastName: string
  email: string
}

function readStoredProfile(): Record<string, unknown> {
  try {
    const profile: unknown = JSON.parse(localStorage.getItem("user") ?? "null")
    if (typeof profile === "object" && profile !== null && !Array.isArray(profile)) {
      return profile as Record<string, unknown>
    }
  } catch { /* Keep the profile editable if local data is malformed. */ }
  return {}
}

function readProfileDetails(): ProfileDetails {
  const profile = readStoredProfile()
  return {
    firstName: typeof profile.firstName === "string" ? profile.firstName : "",
    lastName: typeof profile.lastName === "string" ? profile.lastName : "",
    email: typeof profile.email === "string" ? profile.email : "",
  }
}

function Profile() {
  const { t, language } = useLanguage()
  const { points, coupons, history, loyaltyTransactions } = useCart()
  const { data, myBookings, myReservations } = useShop()

  const [user, setUser] = useState(readProfileDetails)

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ firstName: user.firstName || "", lastName: user.lastName || "" })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    const updatedUser = { ...user, firstName: form.firstName, lastName: form.lastName }
    // Update in users array
    const stored: unknown = JSON.parse(localStorage.getItem("users") || "[]")
    if (!Array.isArray(stored)) return
    const users: unknown[] = stored
    const updatedUsers = users.map(entry =>
      entry && typeof entry === "object" && "email" in entry && entry.email === user.email
        ? { ...entry, firstName: form.firstName, lastName: form.lastName } : entry
    )
    localStorage.setItem("users", JSON.stringify(updatedUsers))
    localStorage.setItem("user", JSON.stringify({ ...readStoredProfile(), ...updatedUser }))
    setUser(updatedUser)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const totalSpent = history.reduce((sum, order) => sum + (order.payment?.status === "Paid" ? order.payment.amount : !order.payment ? order.total : 0), 0)
  const availableCoupons = coupons.filter(c => !c.used)
  const progressPoints = points % COUPON_POINTS
  const pointsToNext = COUPON_POINTS - progressPoints

  const inputStyle = {
    padding: "9px 12px", fontSize: 14,
    border: "0.5px solid #f0d8d2", borderRadius: 10,
    background: "#fdf6f4", color: "#3d1f1a",
    outline: "none", width: "100%",
    boxSizing: "border-box" as const,
  }

  return (
    <div className="cafe-page cafe-profile">

      <PageIntro title={t("My Profile")}>{t("Manage your account, loyalty and activity.")}</PageIntro>

      <div className="profile-grid">

        {/* LEFT — Account info */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Avatar + name card */}
          <div className="profile-identity" style={{
            background: "#fff", border: "0.5px solid #f0d8d2",
            borderRadius: 16, padding: "24px 20px",
          }}>
            {/* Avatar */}
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "#c97b63", display: "flex",
              alignItems: "center", justifyContent: "center",
              fontSize: 26, fontWeight: 500, color: "#fff",
              margin: "0 auto 16px",
            }}>
              {user.firstName?.charAt(0).toUpperCase()}
            </div>

            {saved && (
              <div style={{
                background: "#eaf3de", border: "0.5px solid #c0dd97",
                borderRadius: 8, padding: "8px 14px", marginBottom: 14,
                fontSize: 12, color: "#3b6d11", textAlign: "center",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                <Check size={13} color="#3b6d11" /> {" "}{t("Changes saved")}
              </div>
            )}

            {editing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div>
                  <label htmlFor="profile-first-name" style={{ fontSize: 12, color: "#b08070", display: "block", marginBottom: 4 }}>{t("First name")}</label>
                  <input
                    id="profile-first-name"
                    style={inputStyle}
                    value={form.firstName}
                    onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="profile-last-name" style={{ fontSize: 12, color: "#b08070", display: "block", marginBottom: 4 }}>{t("Last name")}</label>
                  <input
                    id="profile-last-name"
                    style={inputStyle}
                    value={form.lastName}
                    onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                  />
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button onClick={handleSave} style={{
                    flex: 1, padding: "8px 0", background: "#2d1a1a",
                    color: "#f5e6e0", border: "none", borderRadius: 999,
                    fontSize: 13, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  }}>
                    <Check size={13} color="#f5e6e0" /> {t("Save")}
                  </button>
                  <button onClick={() => { setEditing(false); setForm({ firstName: user.firstName, lastName: user.lastName }) }} style={{
                    flex: 1, padding: "8px 0", background: "transparent",
                    color: "#b08070", border: "0.5px solid #f0d8d2", borderRadius: 999,
                    fontSize: 13, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  }}>
                    <X size={13} /> {t("Cancel")}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: 18, fontWeight: 500, color: "#3d1f1a", textAlign: "center", margin: "0 0 4px" }}>
                  {user.firstName} {user.lastName}
                </p>
                <p style={{ fontSize: 13, color: "#b08070", textAlign: "center", margin: "0 0 16px",
                  display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 5 }}>
                  <Mail size={12} color="#b08070" /> {user.email}
                </p>
                <button onClick={() => setEditing(true)} style={{
                  width: "100%", padding: "8px 0", background: "transparent",
                  color: "#c97b63", border: "0.5px solid #f0d8d2", borderRadius: 999,
                  fontSize: 13, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                }}>
                  <Edit3 size={13} color="#c97b63" /> {" "}{t("Edit name")}
                </button>
              </div>
            )}
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: <Star size={16} color="#c97b63" />,       label: "Points",       value: points },
              { icon: <ShoppingBag size={16} color="#c97b63" />, label: "Orders",       value: history.length },
              { icon: <TrendingUp size={16} color="#c97b63" />,  label: "Total spent",  value: `${totalSpent.toFixed(2)} $` },
              { icon: <Ticket size={16} color="#c97b63" />,      label: "Coupons",      value: availableCoupons.length },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                background: "#fff", border: "0.5px solid #f0d8d2",
                borderRadius: 12, padding: "14px 16px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  {icon}
                  <span style={{ fontSize: 12, color: "#b08070" }}>{t(label)}</span>
                </div>
                <p style={{ fontSize: 20, fontWeight: 500, color: "#3d1f1a", margin: 0 }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Points progress */}
          <div style={{ background: "#fff", border: "0.5px solid #f0d8d2", borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "#3d1f1a", margin: 0 }}>{t("Points progress")}</p>
              <span style={{ fontSize: 12, color: "#c97b63", fontWeight: 500 }}>{progressPoints} / {COUPON_POINTS} {" "}{t("pts")}</span>
            </div>
            <div style={{ background: "#fceee9", borderRadius: 999, height: 8, overflow: "hidden", marginBottom: 6 }}>
              <div style={{
                width: `${(progressPoints / COUPON_POINTS) * 100}%`,
                height: "100%", background: "#c97b63", borderRadius: 999,
                transition: "width 0.4s",
              }} />
            </div>
            <p style={{ fontSize: 11, color: "#b08070", margin: 0 }}>
              {pointsToNext} {" "}{t("points until your next 20$ coupon")}
            </p>
          </div>

          <h2 id="my-coupons">{t("My Coupons")}</h2>
          {!availableCoupons.length && <p>{t("No available coupons yet.")}</p>}
          {/* Available coupons */}
          {availableCoupons.length > 0 && (
            <div style={{ background: "#fff", border: "0.5px solid #f0d8d2", borderRadius: 12, padding: "16px 18px" }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "#3d1f1a", margin: "0 0 12px",
                display: "flex", alignItems: "center", gap: 6 }}>
                <Ticket size={14} color="#c97b63" /> {" "}{t("Available coupons")}
              </p>
              {availableCoupons.map(c => (
                <div key={c.code} style={{
                  background: "#fceee9", borderRadius: 8, padding: "10px 12px",
                  marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <div>
                    <p style={{ fontSize: 12, fontFamily: "monospace", color: "#3d1f1a", margin: "0 0 2px" }}>{c.code}</p>
                    <p style={{ fontSize: 11, color: "#b08070", margin: 0 }}>{t("Created")}{" "} {c.createdAt}</p>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "#c97b63" }}>−20$</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — Order history */}
        <div style={{ background: "#fff", border: "0.5px solid #f0d8d2", borderRadius: 16, padding: "20px" }}>
          <p style={{ fontSize: 15, fontWeight: 500, color: "#3d1f1a", margin: "0 0 16px",
            display: "flex", alignItems: "center", gap: 7 }}>
            <ShoppingBag size={16} color="#c97b63" /> {t("Order history")}
          </p>

          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <ShoppingBag size={32} color="#f0d8d2" style={{ margin: "0 auto 10px", display: "block" }} />
              <p style={{ fontSize: 13, color: "#b08070", margin: 0 }}>{t("No orders yet")}</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {history.map(order => (
                <div key={order.id} style={{
                  border: "0.5px solid #f0d8d2", borderRadius: 12, padding: "14px 16px",
                }}>
                  {/* Order header */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 500, color: "#3d1f1a", margin: "0 0 2px" }}>{order.id}</p>
                      <p style={{ fontSize: 11, color: "#b08070", margin: 0 }}>{order.date.includes("T") ? new Date(order.date).toLocaleString(language) : order.date}</p>
                      <p>{t(order.status ?? "Completed")}{order.payment && ` · ${t(order.payment.method)}: ${t(order.payment.status)}`}</p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: 15, fontWeight: 500, color: "#c97b63", margin: "0 0 2px" }}>
                        {order.total.toFixed(2)} $
                      </p>
                      <p style={{ fontSize: 11, color: "#b08070", margin: 0 }}>
                        +{order.pointsEarned} {" "}{t("pts")}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {order.items.map(i => (
                      <div key={i.id} style={{
                        display: "flex", alignItems: "center", gap: 10,
                      }}>
                        {i.image && (
                          <img src={i.image} alt={t(i.name, i.nameAr)}
                            style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                        )}
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, color: "#3d1f1a", margin: 0 }}>{t(i.name, i.nameAr)}</p>
                          <p style={{ fontSize: 11, color: "#b08070", margin: 0 }}>×{i.quantity} · {(i.price * i.quantity).toFixed(2)} $</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  {order.couponUsed && (
                    <div style={{
                      marginTop: 8, paddingTop: 8,
                      borderTop: "0.5px solid #f0d8d2",
                      fontSize: 11, color: "#993556",
                      display: "flex", alignItems: "center", gap: 5,
                    }}>
                      <Ticket size={11} color="#993556" /> {t("Coupon used:")} {order.couponUsed}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="cafe-grid cafe-details">
        <section className="cafe-panel"><h2>{t("Activity booking history")}</h2><BookingList bookings={myBookings} /></section>
        <section className="cafe-panel"><h2>{t("Table reservation history")}</h2><ReservationList reservations={myReservations} tables={data.tables} /></section>
        <section className="cafe-panel"><h2>{t("Previously used coupons")}</h2>
          {coupons.some(coupon => coupon.used) ? <ul>{coupons.filter(coupon => coupon.used).map(coupon => <li key={coupon.code}>{coupon.code} · ${coupon.value}</li>)}</ul> : <p>{t("No used coupons.")}</p>}
        </section>
        <section className="cafe-panel"><h2>{t("Loyalty transaction history")}</h2>
          {!loyaltyTransactions.length && <p>{t("No loyalty transactions yet.")}</p>}
          <ul>{loyaltyTransactions.map(transaction => <li key={transaction.id}>
            {transaction.date.includes("T") ? new Date(transaction.date).toLocaleDateString(language) : transaction.date}
            {" · "}{transaction.points > 0 ? `+${transaction.points} points earned` : `${transaction.points} points exchanged`}
          </li>)}</ul>
        </section>
      </div>
    </div>
  )
}

export default Profile
