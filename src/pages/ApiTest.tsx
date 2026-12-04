import { useEffect, useState } from "react"

interface MenuItem {
  menuItemId: number
  itemName: string
  description: string | null
  price: number
  imageUrl: string | null
  categoryName: string
}

export default function ApiTest() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    const apiUrl: string | undefined = import.meta.env.VITE_API_URL

    async function loadMenuItems() {
      try {
        if (!apiUrl?.trim()) {
          throw new Error("VITE_API_URL is missing from the frontend environment.")
        }

        const response = await fetch(`${apiUrl.trim().replace(/\/+$/, "")}/api/menuitems`, {
          signal: controller.signal,
        })
        if (!response.ok) {
          throw new Error(`Could not load menu items (HTTP ${response.status}).`)
        }

        const menuItems: MenuItem[] = await response.json()
        if (!controller.signal.aborted) setItems(menuItems)
      } catch (error) {
        if (!controller.signal.aborted) {
          const message = error instanceof Error ? error.message : "Unknown error"
          setError(`Menu API request failed. ${message}`)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadMenuItems()
    return () => controller.abort()
  }, [])

  return (
    <section>
      <h2>Menu API Test</h2>
      {loading && <p role="status">Loading menu items…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (
        <ul>
          {items.map(item => (
            <li key={item.menuItemId}>
              {item.itemName} · {item.price.toFixed(2)} $ · {item.categoryName}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
