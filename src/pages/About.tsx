import { useLanguage } from "../context/LanguageContext"
import { BusinessDetails } from "./ShopUI"
import coffee from "../assets/coffee1.jpg"
import activities from "../assets/activities.jpg"
import reading from "../assets/reading.jpg"

export default function About() {
  const { t } = useLanguage()
  return <div className="cafe-page">
    <section className="cafe-hero">
      <img src={coffee} alt="Coffee at Soukoun" />
      <div><span className="cafe-eyebrow">{t("Our story")}</span><h1>{t("About Soukoun")}</h1>
        <p>Soukoun was born from a simple idea — every girl deserves a quiet, beautiful space to breathe, create, and enjoy. We built this café as a sanctuary away from the noise.</p>
        <p>From handcrafted drinks to cozy activities, everything here is designed with care, warmth, and a touch of magic.</p>
      </div>
    </section>
    <div className="cafe-grid cafe-details">
      <article className="cafe-card"><img src={activities} alt="Soukoun’s creative gathering space" /><div><h2>Coffee and creativity</h2>
        <p>Make something by hand, learn a new skill, or share a pot of coffee with someone new.</p></div></article>
      <article className="cafe-card"><img src={reading} alt="A quiet reading corner" /><div><h2>Our philosophy</h2>
        <p>Warm hospitality, handcrafted drinks and little details make room for calm, conversation and connection.</p></div></article>
    </div>
    <section className="cafe-panel">
      <h2>Why Soukoun?</h2>
      <ul className="cafe-grid">
        <li><strong>A cozy space for girls</strong><p>A quiet place to spend time with friends and feel at home.</p></li>
        <li><strong>Handcrafted drinks</strong><p>Carefully prepared coffee and a menu to linger over.</p></li>
        <li><strong>Creative activities</strong><p>Painting, pottery, candle making and more.</p></li>
        <li><strong>Loyalty rewards</strong><p>Earn points on eligible completed orders and exchange them for coupons.</p></li>
      </ul>
    </section>
    <BusinessDetails />
    <section className="cafe-panel" id="photo-credits"><h2>{t("Photo credits")}</h2>
      <p>The following photographs illustrate menu items. The original files are stored locally and cropped in the card layouts.</p>
      <ul>
        <li><a href="https://commons.wikimedia.org/wiki/File:Creamy_Matcha_Latte.jpg">Creamy Matcha Latte</a> by Cali2025 · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a></li>
        <li><a href="https://commons.wikimedia.org/wiki/File:Pancakes_with_Berries_(Unsplash).jpg">Pancakes with Berries</a> by Herson Rodriguez · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a></li>
        <li><a href="https://commons.wikimedia.org/wiki/File:A_slice_of_tiramisu_cake.jpg">A slice of tiramisu cake</a> by Fitrah 9131 · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></li>
      </ul>
    </section>
  </div>
}
