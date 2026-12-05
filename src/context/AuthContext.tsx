import { createContext, useContext, useState, type ReactNode } from "react"

export type AccountRole = "Customer" | "Administrator"
export interface ApiUser {
  userId: number | string
  firstName: string
  lastName: string
  email: string
  role: AccountRole
}

interface LocalAccount {
  email: string
  firstName: string
  lastName: string
  password: string
}

interface AuthCustomer extends ApiUser { name: string }

interface AuthContextValue {
  isLoggedIn: boolean
  logout: () => void
  signIn: (email: string, password: string) => AuthCustomer | null
  register: (account: LocalAccount) => boolean
  getCurrentCustomer: () => AuthCustomer | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readAccounts(): LocalAccount[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem("users") ?? "[]")
    return Array.isArray(rows) ? rows.filter((row): row is LocalAccount =>
      row && typeof row.email === "string" && typeof row.password === "string") : []
  } catch { return [] }
}

function matchesEmail(first: string, second: string) {
  return first.trim().toLowerCase() === second.trim().toLowerCase()
}

function canPreviewAdmin(email: string) {
  return import.meta.env.DEV &&
    (String(import.meta.env.VITE_DEV_ADMIN_EMAILS ?? "").split(/[,;\n]/).some(value => matchesEmail(value, email)))
}

function getCurrentCustomer(): AuthCustomer | null {
  if (!localStorage.getItem("token")) return null
  try {
    const profile = JSON.parse(localStorage.getItem("user") ?? "null") as Partial<LocalAccount> | null
    const email = profile?.email
    if (typeof email !== "string" || !email.trim()) return null
    const registered = readAccounts().some(account => account.email === email)
    const firstName = typeof profile?.firstName === "string" ? profile.firstName : ""
    const lastName = typeof profile?.lastName === "string" ? profile.lastName : ""
    return { userId: email, firstName, lastName, email, name: [firstName, lastName].filter(Boolean).join(" ") || "Customer",
      role: registered && canPreviewAdmin(email) ? "Administrator" : "Customer" }
  } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(getCurrentCustomer()))

  function signIn(email: string, password: string) {
    const accounts = readAccounts()
    const account = accounts.find(row => row.email === email && row.password === password) ??
      accounts.find(row => matchesEmail(row.email, email) && row.password === password)
    if (!account) return null
    const { firstName, lastName, email: accountEmail } = account
    localStorage.setItem("user", JSON.stringify({ firstName, lastName, email: accountEmail }))
    localStorage.setItem("token", "logged-in")
    localStorage.setItem("currentUserEmail", accountEmail)
    setIsLoggedIn(true)
    return getCurrentCustomer()
  }

  function register(account: LocalAccount) {
    const accounts = readAccounts()
    if (accounts.some(user => matchesEmail(user.email, account.email))) return false
    localStorage.setItem("users", JSON.stringify([...accounts, { ...account, role: "Customer" }]))
    return true
  }

  function logout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    localStorage.removeItem("currentUserEmail")
    setIsLoggedIn(false)
  }

  return <AuthContext.Provider value={{ isLoggedIn, signIn, register, logout, getCurrentCustomer }}>
    {children}
  </AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error("AuthProvider is required.")
  return auth
}
