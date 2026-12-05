import { arabicTranslation, useLanguage, type Language } from "../context/LanguageContext"
import { useState, type FormEvent } from "react"

export type Values = Record<string, string | number | boolean | undefined>
export interface Field {
  key: string
  label: string
  type?: string
  options?: { value: string | number; label: string; labelAr?: string }[]
  bilingual?: boolean
  optional?: boolean
  min?: number
}

export function Editor<T>({ title, rows, fields, onSave, defaults, add = true, startAdding = false }: {
  title: string; fields: Field[]; defaults?: Values; add?: boolean; startAdding?: boolean
  rows: { id: number; record: T; title: string; detail?: string; values: Values }[]
  onSave: (values: Values, previous?: T) => string | void
}) {
  const { t } = useLanguage()
  const formFields = fields.flatMap<Field & { language?: Language; sourceKey?: string }>(field => field.bilingual ? [
    { ...field, language: "en" as const, sourceKey: undefined },
    { ...field, key: field.key + "Ar", language: "ar" as const, sourceKey: field.key },
  ] : [{ ...field, language: undefined, sourceKey: undefined }])
  const [selected, select] = useState<number | "new" | null>(startAdding ? "new" : null)
  const [search, setSearch] = useState("")
  const [error, setError] = useState("")
  const [image, setImage] = useState("")
  const [reading, setReading] = useState(false)
  const [sort, setSort] = useState<"asc" | "desc" | null>(null)
  const [notice, setNotice] = useState("")
  const current = rows.find(row => row.id === selected)
  const initial = current?.values ?? defaults ?? {}
  function open(value: typeof selected) { select(value); setError(""); setImage("") }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entries = new FormData(event.currentTarget)
    const values: Values = {}
    for (const field of formFields) {
      const value = String(entries.get(field.key) ?? "").trim()
      if (field.type === "file") values[field.key] = image || initial[field.key]
      else if (field.type === "checkbox") values[field.key] = entries.has(field.key)
      else if (!field.optional && !value) { setError("Complete all required fields."); return }
      else if (field.language === "ar" && !/\p{Script=Arabic}/u.test(value)) { setError("Enter Arabic text in the Arabic fields."); return }
      else if (field.language === "en" && !/[a-z]/i.test(value)) { setError("Enter English text in the English fields."); return }
      else values[field.key] = field.type === "number" ? Number(value) : value
    }
    const message = onSave(values, current?.record)
    if (message) setError(message)
    else { open(null); setNotice(current ? "Changes saved." : "Record added.") }
  }
  const visible = rows.map(row => ({
    ...row,
    displayTitle: t(row.title, String(row.values.nameAr ?? row.values.titleAr ?? row.values.labelAr ?? row.values.questionAr ?? "")),
  })).filter(row => [row.title, row.displayTitle, row.detail].some(value => value?.toLowerCase().includes(search.trim().toLowerCase())))
  if (sort) visible.sort((first, second) => first.displayTitle.localeCompare(second.displayTitle) * (sort === "asc" ? 1 : -1))
  return <section className="cafe-panel">
    <h2>{t(title)}</h2>
    {notice && <p className="cafe-success" role="status">{t(notice)}</p>}
    <div className="cafe-toolbar"><label>{t("Search")}<input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
    {add && <button className="cafe-button" onClick={() => open("new")}>{t("Add")}</button>}</div>
    {selected !== null && <form className="cafe-form cafe-editor" key={selected} onSubmit={submit}>
      {formFields.map(field => <label key={field.key}>{t(field.label)}{field.language && <> ({t(field.language === "ar" ? "Arabic" : "English")})</>}
        {field.options ? <select name={field.key} required={!field.optional} defaultValue={String(initial[field.key] ?? "")}>
          <option value="">{t("Select…")}</option>{field.options.map(option => <option key={option.value} value={option.value}>{t(option.label, option.labelAr)}</option>)}</select>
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
          }} /> : <input lang={field.language} dir={field.language === "ar" ? "rtl" : field.language === "en" ? "ltr" : undefined} type={field.type ?? "text"} name={field.key} required={!field.optional} maxLength={500}
            min={field.min} step={field.type === "number" ? "any" : undefined} defaultValue={String(initial[field.key] ?? (field.sourceKey ? arabicTranslation(String(initial[field.sourceKey] ?? "")) : "") ?? "")} />}
      </label>)}
      {error && <p role="alert">{t(error)}</p>}
      <div className="cafe-toolbar"><button className="cafe-button" disabled={reading}>{t("Save")}</button>
      <button type="button" className="cafe-button secondary" onClick={() => open(null)}>{t("Cancel")}</button></div>
    </form>}
    {visible.length > 0 && <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={`${t(title)} ${t("table")}`}>
      <table><thead><tr><th scope="col" aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none"}>
        <button type="button" onClick={() => setSort(sort === "asc" ? "desc" : "asc")}>{t("Record ↕")}</button>
      </th><th scope="col">{t("Details")}</th><th scope="col">{t("Action")}</th></tr></thead>
      <tbody>{visible.map(row => <tr key={row.id}><th scope="row">{row.displayTitle}</th><td>{row.detail ? t(row.detail, typeof row.values.answerAr === "string" ? row.values.answerAr : undefined) : "—"}</td>
        <td><button className="cafe-button secondary" onClick={() => open(row.id)} aria-label={`${t("Edit")} ${row.displayTitle}`}>{t("Edit")}</button></td>
      </tr>)}</tbody></table>
    </div>}
    {!visible.length && <p>{t("No matching records.")}</p>}
  </section>
}
