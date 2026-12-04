import { useState, type FormEvent } from "react"
import { useAuth } from "../context/AuthContext"
import { useShop } from "../context/ShopContext"
import { BusinessDetails, PageIntro } from "./ShopUI"

export default function Contact() {
  const { getCurrentCustomer } = useAuth()
  const { data, sendMessage } = useShop()
  const [feedback, setFeedback] = useState("")
  const customer = getCurrentCustomer()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const fields = ["name", "email", "subject", "message"] as const
    const [name, email, subject, message] = fields.map(field => String(values.get(field) ?? "").trim())
    if (!name || !email || !subject || !message) { setFeedback("Complete all four fields."); return }
    if (sendMessage({ name, email, subject, message })) {
      setFeedback("Your message was saved in this session.")
      event.currentTarget.reset()
    } else setFeedback("Sign in to save a message.")
  }
  return <div className="cafe-page">
    <PageIntro title="Contact Soukoun">A warm corner for slow coffee, creative gatherings and time with friends.</PageIntro>
    <BusinessDetails />
    <div className="cafe-grid cafe-details">
      <section className="cafe-panel"><h2>Send us a message</h2>
        <form className="cafe-form" onSubmit={submit}>
          <label>Name<input name="name" required maxLength={100} defaultValue={customer?.name} /></label>
          <label>Email<input name="email" type="email" required maxLength={150} defaultValue={customer?.email} /></label>
          <label>Subject<input name="subject" required maxLength={120} /></label>
          <label>Message<textarea name="message" required maxLength={2000} rows={4} /></label>
          <button className="cafe-button">Send message</button>
          {feedback && <p role="status">{feedback}</p>}
        </form>
      </section>
      <section className="cafe-panel"><h2>Frequently asked questions</h2>
        {data.faqs.map(row => <details key={row.id}><summary>{row.question}</summary><p>{row.answer}</p></details>)}
      </section>
    </div>
  </div>
}
