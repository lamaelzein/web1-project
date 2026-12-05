import { useEffect, useRef, useState, type MouseEvent } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom"
import { ChevronDown, Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useLanguage } from "../context/LanguageContext"
import { useCart } from "../context/CartContext"
import { useShop } from "../context/ShopContext"
import { FavoritesProvider } from "../context/FavoritesContext"
import { AccessPromptProvider, useAccountAccess } from "./AccessPrompt"
import logo from "../assets/soukoun-logo.svg"
import logoAr from "../assets/soukoun-logo-ar.svg"
import logoLight from "../assets/soukoun-logo-light.svg"
import logoLightAr from "../assets/soukoun-logo-light-ar.svg"
import englishFlag from "../assets/flag-en.svg"
import arabicFlag from "../assets/flag-ar.svg"

const coreLinks = [
  ["/", "Home"], ["/menu", "Menu"], ["/activities", "Activities"],
  ["/table-reservations", "Reservations"], ["/events", "Events"],
]
const discoveryLinks = [["/gallery", "Gallery"], ["/about", "About Us"], ["/contact", "Contact"]]
const accountLinks = [
  ["/profile", "My Profile"], ["/orders", "My Orders"], ["/bookings", "My Bookings"],
  ["/table-reservations#my-reservations", "My Reservations"], ["/profile#my-coupons", "My Coupons"],
]
const copyrightYear = new Date().getFullYear()
const languages = [
  { id: "en", flag: englishFlag, name: "English" },
  { id: "ar", flag: arabicFlag, name: "العربية" },
] as const

function Navbar() {
  const { language, setLanguage, t } = useLanguage()
  const { getCurrentCustomer, logout } = useAuth()
  const { cart } = useCart()
  const requireAccount = useAccountAccess()
  const navigate = useNavigate()
  const location = useLocation()
  const [openPanel, setOpenPanel] = useState<{ name: string; key: string } | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const header = useRef<HTMLElement>(null)
  const panel = openPanel?.key === location.key ? openPanel.name : ""
  const user = getCurrentCustomer()
  const quantity = cart.reduce((total, row) => total + row.quantity, 0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!panel) return
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpenPanel(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [panel])

  function toggle(name: string) {
    setOpenPanel(panel === name ? null : { name, key: location.key })
  }
  function close() { setOpenPanel(null) }
  function onLogout() { logout(); close(); navigate("/", { replace: true }) }
  function favoriteLink(event: MouseEvent<HTMLAnchorElement>) {
    close()
    if (!requireAccount("save your favorites")) event.preventDefault()
  }

  return <header ref={header} className="store-header" data-scrolled={scrolled} onKeyDown={event => {
    if (event.key === "Escape" && panel) {
      close()
      event.currentTarget.querySelector<HTMLButtonElement>(`[data-panel="${panel}"]`)?.focus()
    }
  }}>
    <div className="store-nav-shell">
      <Link to="/" className="store-logo" aria-label={t("Soukoun home")} onClick={close}><img src={language === "ar" ? logoAr : logo} alt={t("Soukoun Coffee & Calm")} /></Link>
      <nav className="store-desktop-nav" aria-label={t("Main navigation")}>
        {coreLinks.map(([path, label]) => <NavLink key={path} end={path === "/"} to={path} onClick={close}>{t(label)}</NavLink>)}
        <div className="store-dropdown">
          <button type="button" data-panel="discover" data-active={discoveryLinks.some(([path]) => path === location.pathname)} aria-expanded={panel === "discover"} aria-controls="discover-links" onClick={() => toggle("discover")}>{t("Discover")} <ChevronDown size={14} /></button>
          {panel === "discover" && <div className="store-popover" id="discover-links">{discoveryLinks.map(([path, label]) =>
            <NavLink key={path} to={path} onClick={close}>{t(label)}</NavLink>)}</div>}
        </div>
      </nav>
      <div className="store-nav-actions">
        <Link className="store-icon store-desktop-action" to="/favorites" aria-label={t("Favorites")} onClick={favoriteLink}><Heart size={21} /></Link>
        <Link className="store-icon store-cart-icon" to="/cart" aria-label={`${t("Shopping cart")}، ${quantity} ${t("items")}`} onClick={close}>
          <ShoppingBag size={21} /><span className="store-cart-badge" key={quantity}>{quantity}</span>
        </Link>
        {user ? <div className="store-dropdown store-desktop-action">
          <button className="store-icon" type="button" data-panel="account" aria-label={t("Account menu")} aria-expanded={panel === "account"} aria-controls="account-links" onClick={() => toggle("account")}><UserRound size={20} /></button>
          {panel === "account" && <div className="store-popover store-account" id="account-links">
            <strong>{user.name}</strong>
            {accountLinks.map(([path, label]) => <Link key={path} to={path} onClick={close}>{t(label)}</Link>)}
            {import.meta.env.DEV && user.role === "Administrator" && <Link to="/admin-preview" onClick={close}>{t("Admin Overview")}</Link>}
            <button type="button" onClick={onLogout}>{t("Logout")}</button>
          </div>}
        </div> : <Link to="/login" className="store-signin store-desktop-action">{t("Sign In")}</Link>}
        <div className="store-dropdown store-language">
          <button type="button" className="store-icon" data-panel="language" aria-label={t("Language")}
            aria-expanded={panel === "language"} aria-controls="language-options" onClick={() => toggle("language")}>
            <img src={language === "ar" ? arabicFlag : englishFlag} alt="" /><ChevronDown size={13} aria-hidden="true" />
          </button>
          {panel === "language" && <div id="language-options" className="store-popover">
            {languages.map(option => <button type="button" key={option.id} lang={option.id} aria-pressed={language === option.id}
              onClick={() => { setLanguage(option.id); close(); header.current?.querySelector<HTMLButtonElement>('[data-panel="language"]')?.focus() }}>
              <img src={option.flag} alt="" /> {option.name}
            </button>)}
          </div>}
        </div>
        <button type="button" className="store-icon store-mobile-toggle" data-panel="mobile" aria-label={t(panel === "mobile" ? "Close navigation" : "Open navigation")}
          aria-expanded={panel === "mobile"} aria-controls="mobile-links" onClick={() => toggle("mobile")}>
          {panel === "mobile" ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </div>
    {panel === "mobile" && <nav className="store-mobile-nav" id="mobile-links" aria-label={t("Mobile navigation")}>
      {[...coreLinks, ...discoveryLinks].map(([path, label]) => <NavLink key={path} end={path === "/"} to={path} onClick={close}>{t(label)}</NavLink>)}
      <Link to="/favorites" onClick={favoriteLink}><Heart size={17} /> {t("Favorites")}</Link>
      {user ? <details className="store-mobile-account">
        <summary><UserRound size={17} /> {t("My account")}</summary>
        {accountLinks.map(([path, label]) => <Link key={path} to={path} onClick={close}>{t(label)}</Link>)}
        {import.meta.env.DEV && user.role === "Administrator" && <Link to="/admin-preview" onClick={close}>{t("Admin Overview")}</Link>}
        <button type="button" onClick={onLogout}>{t("Logout")}</button>
      </details> : <Link to="/login" onClick={close}>{t("Sign In")}</Link>}
    </nav>}
  </header>
}

function Footer() {
  const { t, language } = useLanguage()
  const { data } = useShop()
  return <footer className="store-footer"><div className="store-footer-grid">
    <section><Link to="/" aria-label={t("Soukoun home")}><img src={language === "ar" ? logoLightAr : logoLight} alt={t("Soukoun Coffee & Calm")} /></Link>
      <p>{t("Handcrafted coffee, creative afternoons, and room to slow down.")}</p>
    </section>
    <section><h2>{t("Explore")}</h2><ul>{[...coreLinks.slice(1), ...discoveryLinks].map(([path, label]) =>
      <li key={path}><Link to={path}>{t(label)}</Link></li>)}</ul></section>
    <section><h2>{t("Sample opening hours")}</h2><dl>{data.hours.map(hour => <div key={hour.id}>
      <dt>{t(hour.day)}</dt><dd>{hour.closed ? t("Closed") : `${hour.opens}–${hour.closes}`}</dd>
    </div>)}</dl></section>
    <section><h2>{t("Get in touch")}</h2><p>{t("Address · To be provided")}</p><p>{t("Phone · To be provided")}</p><p>{t("Email · To be provided")}</p><p>{t("Social accounts · To be provided")}</p>
      <p><Link to="/contact">{t("Visit the contact page")}</Link></p><Link to="/about#photo-credits">{t("Photo credits")}</Link>
    </section>
  </div><div className="store-footer-bottom"><small>© {copyrightYear} {" "}{t("Soukoun Coffee & Calm")}</small>
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>{t("Back to Top")}</button>
  </div></footer>
}

export default function MainLayout() {
  const { t } = useLanguage()
  const { getCurrentCustomer } = useAuth()
  const { pathname, hash } = useLocation()
  const key = getCurrentCustomer()?.userId ?? "guest"

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : null
      if (target) target.scrollIntoView()
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return
    const sections = document.querySelectorAll<HTMLElement>("[data-reveal]")
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting && entry.target instanceof HTMLElement) {
        delete entry.target.dataset.awaiting
        observer.unobserve(entry.target)
      }
    }, { rootMargin: "0px 0px 24px" })
    for (const section of sections) {
      if (section.getBoundingClientRect().top > window.innerHeight) {
        section.dataset.awaiting = "true"
        observer.observe(section)
      }
    }
    return () => {
      observer.disconnect()
      sections.forEach(section => { delete section.dataset.awaiting })
    }
  }, [pathname])

  return <div className="store-shell">
    <a className="store-skip" href="#store-main">{t("Skip to content")}</a>
    <FavoritesProvider key={key}><AccessPromptProvider>
      <Navbar />
      <main id="store-main" className="store-main"><div className="store-page-transition" key={pathname}><Outlet /></div></main>
      <Footer />
    </AccessPromptProvider></FavoritesProvider>
  </div>
}
