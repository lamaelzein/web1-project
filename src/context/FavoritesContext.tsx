import { createContext, useContext, useState, type ReactNode } from "react"

interface FavoritesContextValue {
  toggleFavorite: (id: number) => void
  isFavorite: (id: number) => boolean
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([])

  function toggleFavorite(id: number) {
    setFavoriteIds(ids => ids.includes(id) ? ids.filter(savedId => savedId !== id) : [...ids, id])
  }

  function isFavorite(id: number) {
    return favoriteIds.includes(id)
  }

  return (
    <FavoritesContext.Provider value={{ toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const favorites = useContext(FavoritesContext)
  if (!favorites) throw new Error("useFavorites must be used within FavoritesProvider")
  return favorites
}
