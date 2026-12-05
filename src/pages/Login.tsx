import { useLanguage } from "../context/LanguageContext"
import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { Eye, EyeOff, Flower2, LoaderCircle } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import logoLight from "../assets/soukoun-logo-light.svg"
import logoLightAr from "../assets/soukoun-logo-light-ar.svg"
import photo from "../assets/coffee2.jpg"

function safeReturnTo(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") &&
    !/^\/(admin-preview|login)(?:[/?#]|$)/i.test(value) ? value : "/"
}

export default function Login() {
  const { t, language } = useLanguage()
  const [query] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { signIn, register } = useAuth()
  const { loadUserData } = useCart()
  const registering = query.get("mode") === "register"
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [savedEmail, setSavedEmail] = useState("")
  const returnTo = safeReturnTo((location.state as { returnTo?: unknown } | null)?.returnTo)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    const email = String(values.get("email") ?? "").trim()
    const password = String(values.get("password") ?? "")
    setError("")
    setSuccess("")
    setBusy(true)
    await new Promise(resolve => window.setTimeout(resolve, 180))
    try {
      if (registering) {
        const firstName = String(values.get("firstName") ?? "").trim()
        const lastName = String(values.get("lastName") ?? "").trim()
        if (!firstName || !lastName) { setError("Enter your first and last name."); return }
        if (password.length < 8) { setError("Use at least eight characters for your password."); return }
        if (password !== values.get("confirmation")) { setError("Your passwords do not match."); return }
        if (!register({ firstName, lastName, email, password })) { setError("An account with that email already exists."); return }
        setSavedEmail(email)
        setSuccess("Account created. Sign in to get started.")
        navigate("/login", { replace: true, state: { returnTo } })
        return
      }
      const customer = signIn(email, password)
      if (!customer) { setError("That email and password combination was not recognized."); return }
      loadUserData(customer.email)
      navigate(import.meta.env.DEV && customer.role === "Administrator" ? "/admin-preview" : returnTo, { replace: true })
    } catch {
      setError("Your account could not be saved or opened in this browser.")
    } finally { setBusy(false) }
  }

  function changeMode() {
    setError("")
    setSuccess("")
    setShowPassword(false)
  }

  return <main className="auth-page">
    <section className="auth-photo">
      <img className="auth-photo-image" src={photo} alt={t("Freshly prepared coffee with latte art")} fetchPriority="high" />
      <div className="auth-photo-content">
        <Link to="/" aria-label={t("Soukoun home")}><img src={language === "ar" ? logoLightAr : logoLight} alt={t("Soukoun Coffee & Calm")} /></Link>
        <div><Flower2 className="auth-flower" size={40} aria-hidden="true" />
          <p>{t("A little coffee.")}<br />{t("A little creativity.")}<br />{t("A lot of calm.")}</p>
        </div>
      </div>
    </section>
    <section className="auth-form-section">
      <div className="auth-card" key={registering ? "registration" : "login"}>
        <Link className="auth-back" to="/">{t("Back to Home")}</Link>
        <h1>{registering ? t("Make yourself at home") : t("Welcome Back")}</h1>
        <p>{registering ? t("Create an account for favorites, bookings, and rewards.") : t("Sign in to pick up where you left off.")}</p>
        <form className="auth-form cafe-form" onSubmit={submit}>
          {registering && <div className="auth-names">
            <label>{t("First name")}<input name="firstName" autoComplete="given-name" required maxLength={70} /></label>
            <label>{t("Last name")}<input name="lastName" autoComplete="family-name" required maxLength={70} /></label>
          </div>}
          <label>{t("Email")}<input name="email" type="email" autoComplete="email" defaultValue={savedEmail} required maxLength={180} /></label>
          <div className="auth-password">
            <label>{t("Password")}<input name="password" type={showPassword ? "text" : "password"} autoComplete={registering ? "new-password" : "current-password"} required minLength={registering ? 8 : undefined} /></label>
            <button type="button" className="store-icon" aria-label={showPassword ? t("Hide password") : t("Show password")} onClick={() => setShowPassword(value => !value)}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {registering && <label>{t("Confirm password")}<input name="confirmation" type={showPassword ? "text" : "password"} autoComplete="new-password" required /></label>}
          {error && <p className="auth-feedback" role="alert">{t(error)}</p>}
          {success && <p className="auth-feedback success" role="status">{t(success)}</p>}
          <button className="cafe-button auth-submit" disabled={busy} aria-busy={busy}>
            {busy && <LoaderCircle size={18} className="auth-spinner" aria-hidden="true" />}
            {busy ? t("Please wait…") : registering ? t("Create Account") : t("Sign In")}
          </button>
        </form>
        <p className="auth-switch">{registering ? t("Already have an account?") : t("New to Soukoun?")}{" "}
          <Link to={registering ? "/login" : "/login?mode=register"} state={{ returnTo }} onClick={changeMode}>{registering ? t("Sign In") : t("Create Account")}</Link>
        </p>
        <Link className="cafe-button secondary auth-guest" to="/">{t("Continue as Guest")}</Link>
      </div>
    </section>
  </main>
}
