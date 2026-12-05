import { useLanguage } from "../context/LanguageContext"
import { useState } from "react"
import { ZoomIn } from "lucide-react"
import { useShop } from "../context/ShopContext"
import type { GalleryImage } from "../data/shopData"
import { PageIntro, ShopDialog } from "./ShopUI"

export default function Gallery() {
  const { t } = useLanguage()
  const { data } = useShop()
  const [category, setCategory] = useState(0)
  const [preview, setPreview] = useState<GalleryImage | null>(null)
  const images = data.gallery.filter(row => !category || row.categoryId === category)
  return <div className="cafe-page">
    <PageIntro title={t("The Soukoun Gallery")}>{t("Small glimpses of our coffee, gatherings and creative corners.")}</PageIntro>
    <div className="cafe-toolbar">{[{ id: 0, name: "All" }, ...data.galleryCategories].map(row =>
      <button key={row.id} className="cafe-button secondary" aria-pressed={category === row.id} onClick={() => setCategory(row.id)}>{t(row.name, row.nameAr)}</button>,
    )}</div>
    {!images.length && <p>{t("No photographs in this category yet.")}</p>}
    <div className="cafe-grid">{images.map(row => <button key={row.id} className="cafe-card cafe-gallery" onClick={() => setPreview(row)} aria-label={`${t("Preview")} ${t(row.label, row.labelAr)}`}>
      <img src={row.src} alt={t(row.label, row.labelAr)} loading="lazy" /><span>{t(row.label, row.labelAr)}<ZoomIn size={18} aria-hidden="true" /></span>
    </button>)}</div>
    {preview && <ShopDialog title={t(preview.label, preview.labelAr)} onClose={() => setPreview(null)}><img className="cafe-preview" src={preview.src} alt={t(preview.label, preview.labelAr)} /></ShopDialog>}
  </div>
}
