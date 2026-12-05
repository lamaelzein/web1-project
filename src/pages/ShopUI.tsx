import { useLanguage } from "../context/LanguageContext"
import { useEffect, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import { useShop } from "../context/ShopContext"

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useLanguage()
  return <header className="cafe-intro"><h1>{t(title)}</h1><p>{typeof children === "string" ? t(children) : children}</p></header>
}

export function BusinessDetails() {
  const { t } = useLanguage()
  const { data } = useShop()
  return <div className="cafe-grid cafe-details">
    <section className="cafe-panel"><h2>{t("Opening hours")}</h2><p>{t("Sample hours for planning your visit.")}</p>
      <dl>{data.hours.map(hour => <div key={hour.id}><dt>{t(hour.day)}</dt><dd>{hour.closed ? t("Closed") : `${hour.opens}–${hour.closes}`}</dd></div>)}</dl>
    </section>
    <section className="cafe-panel"><h2>{t("Visit and contact")}</h2>
      <p>{t("Business address · To be provided by the owner")}</p>
      <p>{t("Telephone · To be provided by the owner")}</p>
      <p>{t("Email · To be provided by the owner")}</p>
    </section>
  </div>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShopDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  const timer = useRef<number | null>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
      dialog?.close()
    }
  }, [])
  function close() {
    const dialog = ref.current
    if (!dialog || timer.current !== null) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close()
      onClose()
      return
    }
    dialog.dataset.closing = "true"
    timer.current = window.setTimeout(() => {
      dialog.close()
      onClose()
    }, 140)
  }
  return { ref, close }
}

export function ShopDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useLanguage()
  const { ref, close } = useShopDialog(onClose)
  return <dialog ref={ref} className="cafe-dialog" aria-label={title} onCancel={event => { event.preventDefault(); close() }}>
    <header><h2>{title}</h2><button type="button" aria-label={t("Close")} onClick={close}><X size={20} /></button></header>
    {children}
  </dialog>
}
