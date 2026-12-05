import { arabicTranslation, useLanguage } from "../context/LanguageContext"
import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useCart } from "../context/CartContext"
import { useFavorites } from "../context/FavoritesContext"
import { useShop } from "../context/ShopContext"
import { useAccountAccess } from "../layouts/AccessPrompt"
import ProductReviews, { ProductRating } from "./ProductReviews"
import { Coffee, UtensilsCrossed, Cake, Sparkles, ShoppingBag, Plus, Minus, Heart } from "lucide-react"

import type { MenuItem } from "../data/menuItems"
import "./Favorites.css"

const filterIcons: Record<number, React.ReactNode> = {
  1: <Coffee size={14} />,
  2: <UtensilsCrossed size={14} />,
  3: <Cake size={14} />,
}

type Toast = { id: number; name: string; nameAr?: string; image: string }

function Menu() {
  const { t } = useLanguage()
  const { addToCart, removeFromCart, updateQuantity, cart } = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()
  const requireAccount = useAccountAccess()
  const { data } = useShop()
  const [params] = useSearchParams()
  const [active, setActive] = useState(() => Number(params.get("category")) || 0)
  const [query, setQuery] = useState("")
  const [collection, setCollection] = useState("All")
  const [toasts, setToasts] = useState<Toast[]>([])
  const [reviewProduct, setReviewProduct] = useState<MenuItem | null>(null)

  const filtered = data.products.filter(item =>
    (active === 0 || item.categoryId === active) &&
    (collection === "All" || item.featured === collection) &&
    [item.name, item.nameAr ?? arabicTranslation(item.name) ?? ""].some(name => name.toLowerCase().includes(query.trim().toLowerCase())))
  const categories = [
    { value: 0, label: "All", labelAr: undefined, icon: <Sparkles size={14} /> },
    ...data.menuCategories.map(category => ({
      icon: filterIcons[category.id],
      labelAr: category.nameAr,
      label: category.name.charAt(0).toUpperCase() + category.name.slice(1),
      value: category.id,
    })),
  ]

  const getQty = (id: number) => cart.find(i => i.id === id)?.quantity ?? 0

  const handleAdd = (item: MenuItem) => {
    addToCart(item)
    const toastId = Date.now()
    setToasts(prev => [...prev, { id: toastId, name: item.name, nameAr: item.nameAr, image: item.image }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastId))
    }, 3000)
  }

  const handleIncrease = (item: MenuItem) => {
    addToCart(item)
  }

  const handleDecrease = (item: MenuItem) => {
    const qty = getQty(item.id)
    if (qty <= 1) removeFromCart(item.id)
    else updateQuantity(item.id, qty - 1)
  }

  return (
    <div className="cafe-page cafe-menu">
      {reviewProduct && <ProductReviews item={reviewProduct} onClose={() => setReviewProduct(null)} />}

      {/* Toast container — top right, large */}
      <div className="menu-toast-stack" role="status" aria-live="polite" style={{
        position: "fixed", top: 24, right: 24,
        display: "flex", flexDirection: "column", gap: 10,
        zIndex: 1000,
      }}>
        {toasts.map(toast => (
          <div key={toast.id} className="menu-toast" style={{
            background: "#fff",
            border: "0.5px solid #f0d8d2",
            borderRadius: 16,
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            gap: 14,
            boxShadow: "0 8px 32px rgba(45,26,26,0.14)",
            animation: "slideDown 0.3s ease",
            minWidth: 300,
          }}>
            <img
              src={toast.image}
              alt={t(toast.name, toast.nameAr)}
              style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", flexShrink: 0 }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 500, color: "#3d1f1a", margin: "0 0 4px" }}>
                {t(toast.name, toast.nameAr)}
              </p>
              <p style={{ fontSize: 12, color: "#b08070", margin: 0, display: "flex", alignItems: "center", gap: 5 }}>
                <ShoppingBag size={11} color="#c97b63" />
                {t("Added to cart")}
              </p>
            </div>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "#c97b63", display: "flex",
              alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <UtensilsCrossed size={14} color="#fff" />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <header className="cafe-intro"><h1>
        {t("Our Menu")}
      </h1>
      <p>{t("Handcrafted drinks, comforting bites and something sweet.")}</p></header>

      {collection === "All" && !query.trim() && active === 0 && (
        <div className="cafe-grid cafe-details">
          {(["Recommended", "Bestseller"] as const).map(group => {
            const selections = data.products.filter(item => item.available !== false && item.featured === group)
            const title = group === "Bestseller" ? "Bestsellers" : group
            return selections.length > 0 && <section className="cafe-panel" key={group}>
              <h2>{title}</h2>
              <p>{selections.map(item => t(item.name, item.nameAr)).join(" · ")}</p>
              <button type="button" className="cafe-button secondary" onClick={() => setCollection(group)}>{t("Browse")}{" "} {title.toLowerCase()}</button>
            </section>
          })}
        </div>
      )}

      <div className="cafe-toolbar">
        <label>{t("Search products")}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label>{t("Collection")}<select value={collection} onChange={event => setCollection(event.target.value)}>
          <option value="All">{t("All products")}</option><option value="Recommended">{t("Recommended")}</option><option value="Bestseller">{t("Bestsellers")}</option>
        </select></label>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 24 }}>
        {categories.map(({ label, labelAr, value, icon }) => (
          <button
            key={value}
            aria-pressed={active === value}
            onClick={() => setActive(value)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 20px", borderRadius: 999,
              border: active === value ? "1.5px solid #c97b63" : "0.5px solid #f0d8d2",
              background: active === value ? "#2d1a1a" : "#fff",
              color: active === value ? "#f5e6e0" : "#b08070",
              fontSize: 13, fontWeight: active === value ? 500 : 400,
              cursor: "pointer", transition: "all 0.15s",
            }}
          >
            {icon}
            {t(label, labelAr)}
          </button>
        ))}
      </div>

      {/* Grid */}
      {!filtered.length && <p>{t("No products match your search.")}</p>}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 230px), 1fr))",
        gap: 20,
      }}>
        {filtered.map((item) => {
          const qty = getQty(item.id)
          const saved = isFavorite(item.id)
          return (
            <div
              key={item.id}
              className="menu-item-card"
              style={{
                background: "#fff", borderRadius: 16,
                overflow: "hidden", border: "0.5px solid #f0d8d2",
                transition: "transform 0.2s",
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-4px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
            >
              {/* Image + badge */}
              <div className="menu-image-wrap" style={{ position: "relative" }}>
                <img
                  className="menu-item-photo"
                  src={item.image}
                  alt={item.sampleImage ? t("Illustrative product photo") : item.name}
                  loading="lazy"
                  style={{ width: "100%", height: 200, objectFit: "cover" }}
                />
                <button
                  type="button"
                  className="favorites-heart"
                  aria-label={`${t("Favorite")} ${t(item.name, item.nameAr)}`}
                  aria-pressed={saved}
                  onClick={() => { if (requireAccount("save your favorites")) toggleFavorite(item.id) }}
                >
                  <Heart size={20} aria-hidden="true" />
                </button>
                {qty > 0 && (
                  <div style={{
                    position: "absolute", top: 10, left: 10,
                    background: "#c97b63", color: "#fff",
                    borderRadius: 999, padding: "3px 10px",
                    fontSize: 11, fontWeight: 600,
                    display: "flex", alignItems: "center", gap: 4,
                  }}>
                    <ShoppingBag size={10} color="#fff" />
                    {qty} {" "}{t("in cart")}
                  </div>
                )}
              </div>

              <div style={{ padding: "16px 18px" }}>
                <h2 style={{ fontSize: 16, fontWeight: 500, color: "#3d1f1a", margin: "0 0 4px" }}>
                  {t(item.name, item.nameAr)}
                </h2>
                <ProductRating menuItemId={item.id} />
                <p className="cafe-tag">{item.available === false ? t("Unavailable") : t("Available")}</p>
                {item.description && <p>{t(item.description, item.descriptionAr)}</p>}
                {item.sampleImage && <small>{t("Illustrative photo")}</small>}
                <button
                  type="button"
                  className="product-review-trigger"
                  aria-haspopup="dialog"
                  aria-label={`${t("Reviews for")} ${t(item.name, item.nameAr)}`}
                  onClick={() => setReviewProduct(item)}
                >
                  {t("Reviews")}
                </button>
                <p style={{ fontSize: 13, color: "#b08070", margin: "0 0 14px" }}>
                  ${item.price.toFixed(2)} {" "}{t("USD")}
                </p>

                {/* Add to cart button OR quantity control */}
                {qty === 0 ? (
                  <button
                    disabled={item.available === false}
                    aria-label={`${t("Add")} ${t(item.name, item.nameAr)} ${t("to cart")}`}
                    onClick={() => handleAdd(item)}
                    style={{
                      width: "100%", padding: "9px 0",
                      background: "#2d1a1a", color: "#f5e6e0",
                      border: "none", borderRadius: 999,
                      fontSize: 13, cursor: "pointer",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", gap: 7,
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#c97b63")}
                    onMouseLeave={e => (e.currentTarget.style.background = "#2d1a1a")}
                  >
                    <ShoppingBag size={13} color="#f5e6e0" />
                    {t("Add to cart")}
                  </button>
                ) : (
                  <div style={{
                    display: "flex", alignItems: "center",
                    justifyContent: "space-between",
                    background: "#fdf6f4",
                    border: "0.5px solid #f0d8d2",
                    borderRadius: 999, overflow: "hidden",
                    height: 38,
                  }}>
                    <button
                      aria-label={`${t("Decrease")} ${t(item.name, item.nameAr)} ${t("quantity")}`}
                      onClick={() => handleDecrease(item)}
                      style={{
                        width: 44, height: "100%",
                        background: "transparent", border: "none",
                        color: "#c97b63", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Minus size={14} color="#c97b63" />
                    </button>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#3d1f1a", minWidth: 24, textAlign: "center" }}>
                      {qty}
                    </span>
                    <button
                      disabled={item.available === false}
                      aria-label={`${t("Increase")} ${t(item.name, item.nameAr)} ${t("quantity")}`}
                      onClick={() => handleIncrease(item)}
                      style={{
                        width: 44, height: "100%",
                        background: "#2d1a1a", border: "none",
                        color: "#f5e6e0", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: "0 999px 999px 0",
                      }}
                    >
                      <Plus size={14} color="#f5e6e0" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  )
}

export default Menu
