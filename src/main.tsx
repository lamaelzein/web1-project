import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import { LanguageProvider } from "./context/LanguageContext"
import { CartProvider } from "./context/CartContext"
import { ShopProvider } from "./context/ShopContext"
import { ReviewsProvider } from "./context/ReviewsContext"
import App from "./App"
import "./App.css"
import "./Brand.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <ShopProvider><ReviewsProvider><App /></ReviewsProvider></ShopProvider>
        </CartProvider>
      </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
)
