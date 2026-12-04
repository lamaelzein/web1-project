import { createContext, useContext, useState } from "react"

interface AuthCustomer {
  email: string
  name: string
}

type AuthContextType = {
  isLoggedIn: boolean
  logout: () => void
  getCurrentCustomer: () => AuthCustomer | null
}

const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  logout: () => {},
  getCurrentCustomer: () => null,
})

function getCurrentCustomer(): AuthCustomer | null {
  if (!localStorage.getItem("token")) return null

  try {
    const profile = JSON.parse(localStorage.getItem("user") ?? "null") as {
      email?: unknown
      firstName?: unknown
      lastName?: unknown
    } | null
    if (typeof profile?.email !== "string" || !profile.email.trim()) return null

    const name = [profile.firstName, profile.lastName]
      .filter((part): part is string => typeof part === "string")
      .join(" ")
      .trim()
    return { email: profile.email, name: name || "Customer" }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token")
  )

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setIsLoggedIn(false)
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, logout, getCurrentCustomer }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
