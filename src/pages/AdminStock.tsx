import { useLanguage } from "../context/LanguageContext"
import { useState, type FormEvent } from "react"
import { useShop } from "../context/ShopContext"
import type { PurchaseLine } from "../data/shopData"

export default function AdminStock() {
  const { t, language } = useLanguage()
  const { data, setData } = useShop()
  const [supplierId, setSupplierId] = useState(0)
  const [lines, setLines] = useState<PurchaseLine[]>([{ ingredientId: 0, quantity: 1, unitCost: 0 }])
  const [error, setError] = useState("")
  const total = (entries: PurchaseLine[]) => entries.reduce((amount, line) => amount + line.quantity * line.unitCost, 0)
  function update(index: number, key: keyof PurchaseLine, value: number) {
    setLines(previous => previous.map((line, row) => row === index ? { ...line, [key]: value } : line))
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supplierId || lines.some(line => !line.ingredientId || !(line.quantity > 0) || !(line.unitCost >= 0)) ||
      new Set(lines.map(line => line.ingredientId)).size !== lines.length) {
      setError("Choose a supplier and distinct ingredients with valid quantities and costs."); return
    }
    const purchase = { id: Date.now(), supplierId, date: new Date().toISOString(), lines }
    setData(previous => ({ ...previous, purchases: [purchase, ...previous.purchases] }))
    setLines([{ ingredientId: 0, quantity: 1, unitCost: 0 }])
    setError("")
  }
  return <section className="cafe-panel"><h2>{t("Stock purchases")}</h2>
    <form className="cafe-form" onSubmit={submit}>
      <label>{t("Supplier")}<select value={supplierId} onChange={event => setSupplierId(Number(event.target.value))}><option value={0}>{t("Choose supplier")}</option>
        {data.suppliers.map(row => <option key={row.id} value={row.id}>{t(row.name, row.nameAr)}</option>)}</select></label>
      {lines.map((line, index) => <fieldset key={index} className="cafe-toolbar"><legend>{t("Ingredient")}{" "} {index + 1}</legend>
        <label>{t("Ingredient")}<select value={line.ingredientId} onChange={event => update(index, "ingredientId", Number(event.target.value))}>
          <option value={0}>{t("Choose ingredient")}</option>{data.ingredients.map(row => <option key={row.id} value={row.id}>{t(row.name, row.nameAr)} ({t(row.unit, row.unitAr)})</option>)}</select></label>
        <label>{t("Quantity")}<input type="number" min="0.01" step="any" required value={line.quantity} onChange={event => update(index, "quantity", Number(event.target.value))} /></label>
        <label>{t("Unit cost (USD)")}<input type="number" min={0} step="0.01" required value={line.unitCost} onChange={event => update(index, "unitCost", Number(event.target.value))} /></label>
        {lines.length > 1 && <button type="button" className="cafe-button secondary" onClick={() => setLines(previous => previous.filter((_, row) => row !== index))}>{t("Remove line")}</button>}
      </fieldset>)}
      <p>{t("Total")} · ${total(lines).toFixed(2)}</p>
      {error && <p role="alert">{t(error)}</p>}
      <div className="cafe-toolbar"><button type="button" className="cafe-button secondary" onClick={() => setLines(previous => [...previous, { ingredientId: 0, quantity: 1, unitCost: 0 }])}>{t("Add ingredient")}</button>
        <button className="cafe-button">{t("Record purchase")}</button></div>
    </form>
    <ul className="cafe-records">{data.purchases.map(row => <li key={row.id}><div>
      <strong>{data.suppliers.filter(supplier => supplier.id === row.supplierId).map(supplier => t(supplier.name, supplier.nameAr))[0]}</strong> · ${total(row.lines).toFixed(2)}
      <p>{new Date(row.date).toLocaleDateString(language)}</p><ul>{row.lines.map(line => <li key={line.ingredientId}>{data.ingredients.filter(ingredient => ingredient.id === line.ingredientId).map(ingredient => t(ingredient.name, ingredient.nameAr))[0]} · {line.quantity} × ${line.unitCost.toFixed(2)}</li>)}</ul>
    </div></li>)}</ul>
  </section>
}
