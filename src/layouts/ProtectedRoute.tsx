import { Navigate } from "react-router-dom"
import type { ReactNode } from "react"
import { useAuth } from "../context/AuthContext"

export default function ProtectedRoute({ children, administrator = false }: {
  children: ReactNode
  administrator?: boolean
}) {
  const { getCurrentCustomer } = useAuth()
  const user = getCurrentCustomer()
  if (administrator && (!import.meta.env.DEV || user?.role !== "Administrator")) return <Navigate to="/" replace />
  if (!user) return <Navigate to="/login" replace />
  return children
}
