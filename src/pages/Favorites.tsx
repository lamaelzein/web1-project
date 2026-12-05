import { useLanguage } from "../context/LanguageContext"
import { ArrowRight, Flower2, Heart, ShoppingBag } from "lucide-react"
import { Link } from "react-router-dom"
import { useCart } from "../context/CartContext"
import { useFavorites } from "../context/FavoritesContext"
import { useShop } from "../context/ShopContext"
import { ProductRating } from "./ProductReviews"
import "./Favorites.css"

export default function Favorites() {
  const { t } = useLanguage()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { addToCart, cart } = useCart()
  const { data } = useShop()
  const savedItems = data.products.filter(item => isFavorite(item.id))

  return (
    <section className="favorites-page" aria-labelledby="favorites-title">
      <header className="favorites-hero">
        <Flower2 size={28} aria-hidden="true" />
        <h1 id="favorites-title">{t("My Favorites")}</h1>
        <p>{t("All the little things that make your day sweeter.")}</p>
        <p className="favorites-count" role="status">
          {savedItems.length} {savedItems.length === 1 ? t("saved product") : t("saved products")}
        </p>
      </header>

      {savedItems.length === 0 ? (
        <div className="favorites-empty">
          <span className="favorites-empty-icon"><Heart size={30} aria-hidden="true" /></span>
          <h2>{t("No favorites yet")}</h2>
          <p>{t("Tap the heart on any menu item to save it here.")}</p>
          <Link className="favorites-action" to="/menu">
            {t("Explore Menu")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {savedItems.map(item => {
            const quantity = cart.find(cartItem => cartItem.id === item.id)?.quantity ?? 0

            return (
              <article className="favorites-card" key={item.id}>
                <div className="favorites-card-image">
                  <img src={item.image} alt={item.sampleImage ? t("Illustrative product photo") : t(item.name, item.nameAr)} loading="lazy" />
                  <button
                    type="button"
                    className="favorites-heart"
                    aria-label={`${t("Remove")} ${t(item.name, item.nameAr)} ${t("from favorites")}`}
                    aria-pressed={true}
                    onClick={() => toggleFavorite(item.id)}
                  >
                    <Heart size={20} aria-hidden="true" />
                  </button>
                </div>
                <div className="favorites-card-content">
                  <p className="favorites-category">{data.menuCategories.filter(category => category.id === item.categoryId).map(category => t(category.name, category.nameAr))[0]}</p>
                  <h2>{t(item.name, item.nameAr)}</h2>
                  <ProductRating menuItemId={item.id} />
                  <p className="favorites-price">{item.price.toFixed(2)} $</p>
                  <button
                    type="button"
                    className="favorites-action"
                    disabled={item.available === false}
                    aria-label={`${t("Add")} ${t(item.name, item.nameAr)} ${t("to cart")}`}
                    onClick={() => addToCart(item)}
                  >
                    <ShoppingBag size={16} aria-hidden="true" /> {item.available === false ? t("Unavailable") : t("Add to cart")}
                  </button>
                  <p className="favorites-cart-count" role="status">
                    {quantity > 0 && `${quantity} in cart`}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
