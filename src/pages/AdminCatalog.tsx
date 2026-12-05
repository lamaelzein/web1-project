import { useState } from "react"
import { useShop } from "../context/ShopContext"
import { useSearchParams } from "react-router-dom"
import { Editor, type Field, type Values } from "./AdminEditor"
import AdminStock from "./AdminStock"
import coffee from "../assets/coffee1.jpg"

const name: Field = { key: "name", label: "Name" }
const image: Field = { key: "image", label: "Local image (optional)", type: "file" }
const description: Field = { key: "description", label: "Description" }
const price: Field = { key: "price", label: "Price (USD)", type: "number", min: 0 }
const str = (values: Values, key: string) => String(values[key] ?? "")
const num = (values: Values, key: string) => Number(values[key])
const options = (rows: { id: number; name: string }[]) => rows.map(row => ({ value: row.id, label: row.name }))
const upsert = <T,>(rows: T[], old: T | undefined, next: T) => old ? rows.map(row => row === old ? next : row) : [...rows, next]

export function AdminCategories({ field, title }: { field: "menuCategories" | "activityCategories" | "galleryCategories"; title: string }) {
  const { data, setData } = useShop()
  return <Editor title={title} fields={[name]} rows={data[field].map(row => ({ id: row.id, title: row.name, record: row, values: { ...row } }))}
    onSave={(values, old) => {
      const label = str(values, "name")
      if (data[field].some(row => row !== old && row.name.toLowerCase() === label.toLowerCase())) return "Choose a unique category name."
      setData(previous => ({
        ...previous, [field]: upsert(previous[field], old, { id: old?.id ?? Date.now(), name: label }),
      }))
    }} />
}

export function AdminMenu() {
  const { data, setData } = useShop()
  const [category, setCategory] = useState(0)
  const [query] = useSearchParams()
  return <>
    <label className="cafe-filter">Product category<select value={category} onChange={event => setCategory(Number(event.target.value))}>
      <option value={0}>All</option>{data.menuCategories.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
    <Editor key={query.get("add") ?? ""} startAdding={query.get("add") === "1"} title="Products" defaults={{ available: true }} fields={[name, description, price, image,
      { key: "categoryId", label: "Category", options: options(data.menuCategories) },
      { key: "available", label: "Available", type: "checkbox" },
    ]} rows={data.products.filter(row => !category || row.categoryId === category).map(row => ({
      id: row.id, title: row.name, record: row, detail: `${data.menuCategories.find(entry => entry.id === row.categoryId)?.name} · ${row.price.toFixed(2)} USD · ${row.available === false ? "Inactive" : "Available"}`,
      values: { ...row, available: row.available !== false },
    }))} onSave={(values, old) => {
      const label = str(values, "name")
      if (data.products.some(row => row !== old && row.name.toLowerCase() === label.toLowerCase())) return "That product already exists."
      const src = str(values, "image") || coffee
      setData(previous => ({ ...previous, products: upsert(previous.products, old, {
        ...old, id: old?.id ?? Date.now(), name: label, price: num(values, "price"), categoryId: num(values, "categoryId"),
        description: str(values, "description"), image: src, available: Boolean(values.available),
        sampleImage: src === coffee || (src === old?.image && !!old.sampleImage),
      }) }))
    }} />
  </>
}

export function AdminActivityCatalog() {
  const { data, setData } = useShop()
  return <>
    <Editor title="Activities" defaults={{ active: true }} fields={[name, description, price, image, { key: "duration", label: "Duration" },
      { key: "categoryId", label: "Category", options: options(data.activityCategories) },
      { key: "active", label: "Listed on the activity page", type: "checkbox" }]}
      rows={data.activities.map(row => ({ id: row.id, title: row.name, record: row,
        detail: `${row.duration} · ${row.price} USD · ${row.active === false ? "Archived" : "Listed"}`, values: { ...row, active: row.active !== false } }))}
      onSave={(values, old) => {
        if (data.activities.some(row => row !== old && row.name.toLowerCase() === str(values, "name").toLowerCase())) return "That activity already exists."
        setData(previous => ({ ...previous, activities: upsert(previous.activities, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), description: str(values, "description"), duration: str(values, "duration"),
          categoryId: num(values, "categoryId"), price: num(values, "price"), image: str(values, "image") || coffee, active: Boolean(values.active),
        }) }))
      }} />
  </>
}

export function AdminInventory({ view }: { view?: "ingredients" | "recipes" }) {
  const { data, setData } = useShop()
  return <>
    {view !== "recipes" && <Editor title="Ingredients" fields={[name, { key: "unit", label: "Measurement unit" }]}
      rows={data.ingredients.map(row => ({ id: row.id, title: row.name, record: row, detail: row.unit, values: { ...row } }))}
      onSave={(values, old) => {
        if (data.ingredients.some(row => row !== old && row.name.toLowerCase() === str(values, "name").toLowerCase())) return "Ingredient already exists."
        setData(previous => ({ ...previous, ingredients: upsert(previous.ingredients, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), unit: str(values, "unit"),
        }) }))
      }} />}
    {view !== "ingredients" && <Editor title="Product recipes" fields={[
      { key: "menuItemId", label: "Product", options: options(data.products) },
      { key: "ingredientId", label: "Ingredient", options: options(data.ingredients) },
      { key: "quantity", label: "Quantity", type: "number", min: 0.001 },
    ]} rows={data.recipes.map((row, index) => {
      const ingredient = data.ingredients.find(entry => entry.id === row.ingredientId)
      return { id: index, title: data.products.find(entry => entry.id === row.menuItemId)?.name ?? "Product", record: row,
        detail: `${ingredient?.name} · ${row.quantity} ${ingredient?.unit}`, values: { ...row } }
    })} onSave={(values, old) => {
      const recipe = { menuItemId: num(values, "menuItemId"), ingredientId: num(values, "ingredientId"), quantity: num(values, "quantity") }
      if (data.recipes.some(row => row !== old && row.menuItemId === recipe.menuItemId && row.ingredientId === recipe.ingredientId)) return "This recipe already uses that ingredient."
      setData(previous => ({ ...previous, recipes: upsert(previous.recipes, old, recipe) }))
    }} />}
  </>
}

export function AdminSuppliers({ view }: { view?: "suppliers" | "purchases" }) {
  const { data, setData } = useShop()
  return <>
    {view !== "purchases" && <Editor title="Suppliers" fields={[name, { key: "phone", label: "Phone", optional: true }, { key: "email", label: "Email", type: "email" },
      { key: "address", label: "Address" }]} rows={data.suppliers.map(row => ({
        id: row.id, title: row.name, record: row, detail: `${row.email} · ${row.phone} · ${row.address}`, values: { ...row },
      }))} onSave={(values, old) => {
        setData(previous => ({ ...previous, suppliers: upsert(previous.suppliers, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), phone: str(values, "phone"), email: str(values, "email"), address: str(values, "address"),
        }) }))
      }} />}
    {view !== "suppliers" && <AdminStock />}
  </>
}

export function AdminWebsite({ view }: { view?: "gallery" | "faqs" | "announcements" | "hours" | "messages" }) {
  const { data, setData } = useShop()
  const { messages } = data
  const localDay = (input?: string) => {
    if (!input) return ""
    const date = new Date(input)
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
  }
  return <>
    {(!view || view === "gallery") && <Editor title="Gallery images" fields={[{ key: "label", label: "Caption" }, { key: "categoryId", label: "Category", options: options(data.galleryCategories) }, image]}
      rows={data.gallery.map(row => ({ id: row.id, title: row.label, record: row, values: { ...row, image: row.src } }))}
      onSave={(values, old) => {
        const src = str(values, "image")
        if (!src) return "Choose a gallery image."
        setData(previous => ({ ...previous, gallery: upsert(previous.gallery, old, {
          id: old?.id ?? Date.now(), src, label: str(values, "label"), categoryId: num(values, "categoryId"),
        }) }))
      }} />}
    {(!view || view === "faqs") && <Editor title="FAQs" fields={[{ key: "question", label: "Question" }, { key: "answer", label: "Answer" }]}
      rows={data.faqs.map(row => ({ id: row.id, title: row.question, detail: row.answer, record: row, values: { ...row } }))}
      onSave={(values, old) => {
        setData(previous => ({ ...previous, faqs: upsert(previous.faqs, old, { id: old?.id ?? Date.now(), question: str(values, "question"), answer: str(values, "answer") }) }))
      }} />}
    {(!view || view === "announcements") && <Editor title="Announcements" defaults={{ active: true }} fields={[{ key: "title", label: "Title" }, description, image,
      { key: "startDate", label: "Start date", type: "date" }, { key: "endDate", label: "End date", type: "date", optional: true },
      { key: "active", label: "Active", type: "checkbox" },
    ]} rows={data.announcements.map(row => ({ id: row.id, title: row.title, record: row, detail: row.active ? "Active" : "Inactive",
      values: { ...row, startDate: localDay(row.startDate), endDate: localDay(row.endDate) } }))}
      onSave={(values, old) => {
        const start = str(values, "startDate")
        const end = str(values, "endDate")
        if (end && start > end) return "The end date must follow the start date."
        setData(previous => ({ ...previous, announcements: upsert(previous.announcements, old, {
          id: old?.id ?? Date.now(), title: str(values, "title"), description: str(values, "description"), image: str(values, "image") || coffee,
          startDate: `${start}T00:00`, endDate: end ? `${end}T23:59` : undefined, active: Boolean(values.active),
        }) }))
      }} />}
    {(!view || view === "hours") && <Editor title="Opening hours" add={false} fields={[{ key: "opens", label: "Opens", type: "time" }, { key: "closes", label: "Closes", type: "time" },
      { key: "closed", label: "Closed", type: "checkbox" }]} rows={data.hours.map(row => ({
      id: row.id, title: row.day, record: row, detail: row.closed ? "Closed" : `${row.opens}–${row.closes}`, values: { ...row },
    }))} onSave={(values, old) => {
      if (!old) return "Choose a day."
      const opens = str(values, "opens")
      const closes = str(values, "closes")
      if (!values.closed && opens >= closes) return "Closing time must follow opening time."
      setData(previous => ({ ...previous, hours: upsert(previous.hours, old, { ...old, opens, closes, closed: Boolean(values.closed) }) }))
    }} />}
    {(!view || view === "messages") && <section className="cafe-panel"><h2>Contact messages</h2>
      {!messages.length && <p>No messages yet.</p>}
      <ul className="cafe-records">{messages.map(row => <li key={row.id}><div><strong>{row.subject}</strong><p>{row.name} · {row.email}</p><p>{row.message}</p></div>
        {row.read ? <span className="cafe-tag">Read</span> : <button className="cafe-button secondary" onClick={() => setData(previous => ({
          ...previous, messages: previous.messages.map(entry => entry.id === row.id ? { ...entry, read: true } : entry),
        }))}>Mark as read</button>}</li>)}</ul>
    </section>}
  </>
}
