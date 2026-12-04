import { useEffect, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import { useShop } from "../context/ShopContext"

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return <header className="cafe-intro"><h1>{title}</h1><p>{children}</p></header>
}

export function BusinessDetails() {
  const { data } = useShop()
  return <div className="cafe-grid cafe-details">
    <section className="cafe-panel"><h2>Opening hours</h2><p>Sample hours, editable in the admin preview.</p>
      <dl>{data.hours.map(hour => <div key={hour.id}><dt>{hour.day}</dt><dd>{hour.closed ? "Closed" : `${hour.opens}–${hour.closes}`}</dd></div>)}</dl>
    </section>
    <section className="cafe-panel"><h2>Visit and contact</h2>
      <p>Business address · To be provided by the owner</p>
      <p>Telephone · To be provided by the owner</p>
      <p>Email · To be provided by the owner</p>
    </section>
  </div>
}

export function ShopDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  function close() { ref.current?.close(); onClose() }
  return <dialog ref={ref} className="cafe-dialog" aria-label={title} onCancel={event => { event.preventDefault(); close() }}>
    <header><h2>{title}</h2><button type="button" aria-label="Close" onClick={close}><X size={20} /></button></header>
    {children}
  </dialog>
}
