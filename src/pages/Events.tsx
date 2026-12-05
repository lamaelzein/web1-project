import { useLanguage } from "../context/LanguageContext"
import { useShop } from "../context/ShopContext"
import { PageIntro } from "./ShopUI"

export default function Events() {
  const { t, language } = useLanguage()
  const { data, now } = useShop()
  const active = data.announcements.filter(row => row.active && (!row.endDate || Date.parse(row.endDate) >= now))
  return <div className="cafe-page">
    <PageIntro title={t("Events at Soukoun")}>{t("Seasonal treats, creative afternoons and good company.")}</PageIntro>
    {!active.length && <p>{t("There are no current announcements.")}</p>}
    <div className="cafe-grid">{active.map(row => <article className="cafe-card" key={row.id}>
      <img src={row.image} alt="" loading="lazy" /><div><h2>{t(row.title, row.titleAr)}</h2><p>{t(row.description, row.descriptionAr)}</p>
      <p className="cafe-tag">{new Date(row.startDate).toLocaleDateString(language)}
      {row.endDate && ` – ${new Date(row.endDate).toLocaleDateString(language)}`}</p></div>
    </article>)}</div>
  </div>
}
