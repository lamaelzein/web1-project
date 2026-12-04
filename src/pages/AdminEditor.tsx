import { useState, type FormEvent } from "react"

export type Values = Record<string, string | number | boolean | undefined>
export interface Field {
  key: string
  label: string
  type?: string
  options?: { value: string | number; label: string }[]
  optional?: boolean
  min?: number
}

export function Editor<T>({ title, rows, fields, onSave, defaults, add = true }: {
  title: string; fields: Field[]; defaults?: Values; add?: boolean
  rows: { id: number; record: T; title: string; detail?: string; values: Values }[]
  onSave: (values: Values, previous?: T) => string | void
}) {
  const [selected, select] = useState<number | "new" | null>(null)
  const [search, setSearch] = useState("")
  const [error, setError] = useState("")
  const [image, setImage] = useState("")
  const [reading, setReading] = useState(false)
  const current = rows.find(row => row.id === selected)
  const initial = current?.values ?? defaults ?? {}
  function open(value: typeof selected) { select(value); setError(""); setImage("") }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entries = new FormData(event.currentTarget)
    const values: Values = {}
    for (const field of fields) {
      const value = String(entries.get(field.key) ?? "").trim()
      if (field.type === "file") values[field.key] = image || initial[field.key]
      else if (field.type === "checkbox") values[field.key] = entries.has(field.key)
      else if (!field.optional && !value) { setError(`Enter ${field.label.toLowerCase()}.`); return }
      else values[field.key] = field.type === "number" ? Number(value) : value
    }
    const message = onSave(values, current?.record)
    if (message) setError(message)
    else open(null)
  }
  const visible = rows.filter(row => `${row.title} ${row.detail ?? ""}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <section className="cafe-panel">
    <h2>{title}</h2>
    <div className="cafe-toolbar"><label>Search {title.toLowerCase()}<input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
    {add && <button className="cafe-button" onClick={() => open("new")}>Add</button>}</div>
    {selected !== null && <form className="cafe-form cafe-editor" key={selected} onSubmit={submit}>
      {fields.map(field => <label key={field.key}>{field.label}
        {field.options ? <select name={field.key} required={!field.optional} defaultValue={String(initial[field.key] ?? "")}>
          <option value="">Select…</option>{field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
          : field.type === "checkbox" ? <input name={field.key} type="checkbox" defaultChecked={Boolean(initial[field.key])} />
          : field.type === "file" ? <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => {
            const file = event.target.files?.[0]
            if (!file) return
            if (file.size > 2_000_000 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
              setError("Choose a JPEG, PNG, WebP or GIF under 2 MB."); event.target.value = ""; return
            }
            const reader = new FileReader()
            setReading(true)
            reader.onload = () => { if (typeof reader.result === "string") setImage(reader.result); setError("") }
            reader.onerror = () => setError("Could not read the image.")
            reader.onloadend = () => setReading(false)
            reader.readAsDataURL(file)
          }} /> : <input type={field.type ?? "text"} name={field.key} required={!field.optional} maxLength={500}
            min={field.min} step={field.type === "number" ? "any" : undefined} defaultValue={String(initial[field.key] ?? "")} />}
      </label>)}
      {error && <p role="alert">{error}</p>}
      <div className="cafe-toolbar"><button className="cafe-button" disabled={reading}>Save</button>
      <button type="button" className="cafe-button secondary" onClick={() => open(null)}>Cancel</button></div>
    </form>}
    <ul className="cafe-records">{visible.map(row => <li key={row.id}><div><strong>{row.title}</strong><p>{row.detail}</p></div>
      <button className="cafe-button secondary" onClick={() => open(row.id)}>Edit</button></li>)}</ul>
    {!visible.length && <p>No matching records.</p>}
  </section>
}
