import { useLanguage } from "../context/LanguageContext"
import { createContext, useContext, useState, type ReactNode } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { Heart, LockKeyhole } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { ShopDialog } from "../pages/ShopUI"

const AccessContext = createContext<(action: string) => boolean>(() => false)

function SignInDialog({ action, onClose }: { action: string; onClose: () => void }) {
  const { t } = useLanguage()
  const { pathname, search, hash } = useLocation()
  const state = { returnTo: pathname + search + hash }
  return <ShopDialog title={t("Make it yours")} onClose={onClose}>
    <div className="access-prompt">
      <span className="access-emblem"><LockKeyhole size={24} aria-hidden="true" /></span>
      <p>{t("Sign in or create an account to")}{" "} {t(action)}.</p>
      <p>{t("Save your favorites, manage bookings, and earn rewards on eligible orders.")}</p>
      <div className="cafe-toolbar">
        <Link className="cafe-button" to="/login" state={state}>{t("Sign In")}</Link>
        <Link className="cafe-button secondary" to="/login?mode=register" state={state}>{t("Create Account")}</Link>
      </div>
    </div>
  </ShopDialog>
}

export function AccessPromptProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const location = useLocation()
  const [prompt, setPrompt] = useState<{ action: string; key: string } | null>(null)
  function requireAccount(action: string) {
    if (isLoggedIn) return true
    setPrompt({ action, key: location.key })
    return false
  }
  return <AccessContext.Provider value={requireAccount}>
    {children}
    {prompt?.key === location.key && !isLoggedIn &&
      <SignInDialog action={prompt.action} onClose={() => setPrompt(null)} />}
  </AccessContext.Provider>
}

export function AccountPage({ children, action }: { children: ReactNode; action: string }) {
  const { t } = useLanguage()
  const { isLoggedIn } = useAuth()
  const [dismissed, setDismissed] = useState(false)
  const navigate = useNavigate()
  if (isLoggedIn) return children

  function close() { setDismissed(true); navigate("/", { replace: true }) }
  return <div className="cafe-page"><div className="cafe-intro">
    <Heart size={24} aria-hidden="true" /><h1>{t("Your Soukoun account")}</h1>
    <p>{t("Sign in to")}{" "} {t(action)}.</p>
    {!dismissed && <SignInDialog action={action} onClose={close} />}
  </div></div>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAccountAccess = () => useContext(AccessContext)
