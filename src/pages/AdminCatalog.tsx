import { useLanguage } from "../context/LanguageContext"
import { useState } from "react"
import { useShop } from "../context/ShopContext"
import { useSearchParams } from "react-router-dom"
import { Editor, type Field, type Values } from "./AdminEditor"
import AdminStock from "./AdminStock"
import coffee from "../assets/coffee1.jpg"

const bilingualName: Field = { key: "name", label: "Name", bilingual: true }
const image: Field = { key: "image", label: "Local image (optional)", type: "file" }
const description: Field = { key: "description", label: "Description", bilingual: true }
const price: Field = { key: "price", label: "Price (USD)", type: "number", min: 0 }
const str = (values: Values, key: string) => String(values[key] ?? "")
const num = (values: Values, key: string) => Number(values[key])
const options = (rows: { id: number; name: string; nameAr?: string }[]) => rows.map(row => ({ value: row.id, label: row.name, labelAr: row.nameAr }))
const upsert = <T,>(rows: T[], old: T | undefined, next: T) => old ? rows.map(row => row === old ? next : row) : [...rows, next]

export function AdminCategories({ field, title }: { field: "menuCategories" | "activityCategories" | "galleryCategories"; title: string }) {
  const { data, setData } = useShop()
  return <Editor title={title} fields={[bilingualName]} rows={data[field].map(row => ({ id: row.id, title: row.name, record: row, values: { ...row } }))}
    onSave={(values, old) => {
      const label = str(values, "name")
      if (data[field].some(row => row !== old && row.name.toLowerCase() === label.toLowerCase())) return "Choose a unique category name."
      setData(previous => ({
        ...previous, [field]: upsert(previous[field], old, { id: old?.id ?? Date.now(), name: label, nameAr: str(values, "nameAr") }),
      }))
    }} />
}

export function AdminMenu() {
  const { t } = useLanguage()
  const { data, setData } = useShop()
  const [category, setCategory] = useState(0)
  const [query] = useSearchParams()
  return <>
    <label className="cafe-filter">{t("Product category")}<select value={category} onChange={event => setCategory(Number(event.target.value))}>
      <option value={0}>{t("All")}</option>{data.menuCategories.map(row => <option key={row.id} value={row.id}>{t(row.name, row.nameAr)}</option>)}</select></label>
    <Editor key={query.get("add") ?? ""} startAdding={query.get("add") === "1"} title="Products" defaults={{ available: true }} fields={[bilingualName, description, price, image,
      { key: "categoryId", label: "Category", options: options(data.menuCategories) },
      { key: "available", label: "Available", type: "checkbox" },
    ]} rows={data.products.filter(row => !category || row.categoryId === category).map(row => ({
      id: row.id, title: row.name, record: row, detail: [data.menuCategories.filter(entry => entry.id === row.categoryId).map(entry => t(entry.name, entry.nameAr))[0], row.price.toFixed(2) + " " + t("USD"), t(row.available === false ? "Inactive" : "Available")].filter(Boolean).join(" · "),
      values: { ...row, available: row.available !== false },
    }))} onSave={(values, old) => {
      const label = str(values, "name")
      if (data.products.some(row => row !== old && row.name.toLowerCase() === label.toLowerCase())) return "That product already exists."
      const src = str(values, "image") || coffee
      setData(previous => ({ ...previous, products: upsert(previous.products, old, {
        ...old, id: old?.id ?? Date.now(), name: label, nameAr: str(values, "nameAr"), price: num(values, "price"), categoryId: num(values, "categoryId"),
        description: str(values, "description"), descriptionAr: str(values, "descriptionAr"), image: src, available: Boolean(values.available),
        sampleImage: src === coffee || (src === old?.image && !!old.sampleImage),
      }) }))
    }} />
  </>
}

export function AdminActivityCatalog() {
  const { t } = useLanguage()
  const { data, setData } = useShop()
  return <>
    <Editor title="Activities" defaults={{ active: true }} fields={[bilingualName, description, price, image, { key: "duration", label: "Duration", bilingual: true },
      { key: "categoryId", label: "Category", options: options(data.activityCategories) },
      { key: "active", label: "Listed on the activity page", type: "checkbox" }]}
      rows={data.activities.map(row => ({ id: row.id, title: row.name, record: row,
        detail: [t(row.duration, row.durationAr), row.price + " " + t("USD"), t(row.active === false ? "Archived" : "Listed")].join(" · "), values: { ...row, active: row.active !== false } }))}
      onSave={(values, old) => {
        if (data.activities.some(row => row !== old && row.name.toLowerCase() === str(values, "name").toLowerCase())) return "That activity already exists."
        setData(previous => ({ ...previous, activities: upsert(previous.activities, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), nameAr: str(values, "nameAr"), description: str(values, "description"), descriptionAr: str(values, "descriptionAr"), duration: str(values, "duration"), durationAr: str(values, "durationAr"),
          categoryId: num(values, "categoryId"), price: num(values, "price"), image: str(values, "image") || coffee, active: Boolean(values.active),
        }) }))
      }} />
  </>
}

export function AdminInventory({ view }: { view?: "ingredients" | "recipes" }) {
  const { t } = useLanguage()
  const { data, setData } = useShop()
  return <>
    {view !== "recipes" && <Editor title="Ingredients" fields={[bilingualName, { key: "unit", label: "Measurement unit", bilingual: true }]}
      rows={data.ingredients.map(row => ({ id: row.id, title: row.name, record: row, detail: t(row.unit, row.unitAr), values: { ...row } }))}
      onSave={(values, old) => {
        if (data.ingredients.some(row => row !== old && row.name.toLowerCase() === str(values, "name").toLowerCase())) return "Ingredient already exists."
        setData(previous => ({ ...previous, ingredients: upsert(previous.ingredients, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), nameAr: str(values, "nameAr"), unit: str(values, "unit"), unitAr: str(values, "unitAr"),
        }) }))
      }} />}
    {view !== "ingredients" && <Editor title="Product recipes" fields={[
      { key: "menuItemId", label: "Product", options: options(data.products) },
      { key: "ingredientId", label: "Ingredient", options: options(data.ingredients) },
      { key: "quantity", label: "Quantity", type: "number", min: 0.001 },
    ]} rows={data.recipes.map((row, index) => {
      const ingredient = data.ingredients.find(entry => entry.id === row.ingredientId)
      return { id: index, title: data.products.find(entry => entry.id === row.menuItemId)?.name ?? "Product", record: row,
        detail: `${ingredient ? t(ingredient.name, ingredient.nameAr) : "—"} · ${row.quantity} ${ingredient ? t(ingredient.unit, ingredient.unitAr) : ""}`, values: { ...row } }
    })} onSave={(values, old) => {
      const recipe = { menuItemId: num(values, "menuItemId"), ingredientId: num(values, "ingredientId"), quantity: num(values, "quantity") }
      if (data.recipes.some(row => row !== old && row.menuItemId === recipe.menuItemId && row.ingredientId === recipe.ingredientId)) return "This recipe already uses that ingredient."
      setData(previous => ({ ...previous, recipes: upsert(previous.recipes, old, recipe) }))
    }} />}
  </>
}

export function AdminSuppliers({ view }: { view?: "suppliers" | "purchases" }) {
  const { t } = useLanguage()
  const { data, setData } = useShop()
  return <>
    {view !== "purchases" && <Editor title="Suppliers" fields={[bilingualName, { key: "phone", label: "Phone", optional: true }, { key: "email", label: "Email", type: "email" },
      { key: "address", label: "Address", bilingual: true }]} rows={data.suppliers.map(row => ({
        id: row.id, title: row.name, record: row, detail: `${row.email} · ${row.phone} · ${t(row.address, row.addressAr)}`, values: { ...row },
      }))} onSave={(values, old) => {
        setData(previous => ({ ...previous, suppliers: upsert(previous.suppliers, old, {
          id: old?.id ?? Date.now(), name: str(values, "name"), nameAr: str(values, "nameAr"), phone: str(values, "phone"), email: str(values, "email"), address: str(values, "address"), addressAr: str(values, "addressAr"),
        }) }))
      }} />}
    {view !== "suppliers" && <AdminStock />}
  </>
}

export function AdminWebsite({ view }: { view?: "gallery" | "faqs" | "announcements" | "hours" | "messages" }) {
  const { t } = useLanguage()
  const { data, setData } = useShop()
  const { messages } = data
  const localDay = (input?: string) => {
    if (!input) return ""
    const date = new Date(input)
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
  }
  return <>
    {(!view || view === "gallery") && <Editor title="Gallery images" fields={[{ key: "label", label: "Caption", bilingual: true }, { key: "categoryId", label: "Category", options: options(data.galleryCategories) }, image]}
      rows={data.gallery.map(row => ({ id: row.id, title: row.label, record: row, values: { ...row, image: row.src } }))}
      onSave={(values, old) => {
        const src = str(values, "image")
        if (!src) return "Choose a gallery image."
        setData(previous => ({ ...previous, gallery: upsert(previous.gallery, old, {
          id: old?.id ?? Date.now(), src, label: str(values, "label"), labelAr: str(values, "labelAr"), categoryId: num(values, "categoryId"),
        }) }))
      }} />}
    {(!view || view === "faqs") && <Editor title="FAQs" fields={[{ key: "question", label: "Question", bilingual: true }, { key: "answer", label: "Answer", bilingual: true }]}
      rows={data.faqs.map(row => ({ id: row.id, title: row.question, detail: row.answer, record: row, values: { ...row } }))}
      onSave={(values, old) => {
        setData(previous => ({ ...previous, faqs: upsert(previous.faqs, old, { id: old?.id ?? Date.now(), question: str(values, "question"), questionAr: str(values, "questionAr"), answer: str(values, "answer"), answerAr: str(values, "answerAr") }) }))
      }} />}
    {(!view || view === "announcements") && <Editor title="Announcements" defaults={{ active: true }} fields={[{ key: "title", label: "Title", bilingual: true }, description, image,
      { key: "startDate", label: "Start date", type: "date" }, { key: "endDate", label: "End date", type: "date", optional: true },
      { key: "active", label: "Active", type: "checkbox" },
    ]} rows={data.announcements.map(row => ({ id: row.id, title: row.title, record: row, detail: row.active ? "Active" : "Inactive",
      values: { ...row, startDate: localDay(row.startDate), endDate: localDay(row.endDate) } }))}
      onSave={(values, old) => {
        const start = str(values, "startDate")
        const end = str(values, "endDate")
        if (end && start > end) return "The end date must follow the start date."
        setData(previous => ({ ...previous, announcements: upsert(previous.announcements, old, {
          id: old?.id ?? Date.now(), title: str(values, "title"), titleAr: str(values, "titleAr"), description: str(values, "description"), descriptionAr: str(values, "descriptionAr"), image: str(values, "image") || coffee,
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
    {(!view || view === "messages") && <section className="cafe-panel"><h2>{t("Contact messages")}</h2>
      {!messages.length && <p>{t("No messages yet.")}</p>}
      <ul className="cafe-records">{messages.map(row => <li key={row.id}><div><strong>{row.subject}</strong><p>{row.name} · {row.email}</p><p>{row.message}</p></div>
        {row.read ? <span className="cafe-tag">{t("Read")}</span> : <button className="cafe-button secondary" onClick={() => setData(previous => ({
          ...previous, messages: previous.messages.map(entry => entry.id === row.id ? { ...entry, read: true } : entry),
        }))}>{t("Mark as read")}</button>}</li>)}</ul>
    </section>}
  </>
}
