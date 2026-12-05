import { useLanguage } from "../context/LanguageContext"
import { useId, useState, type FormEvent } from "react"
import { MessageCircle, Star, X } from "lucide-react"
import { REVIEW_COMMENT_LIMIT, useReviews } from "../context/ReviewsContext"
import type { MenuItem } from "../data/menuItems"
import "./ProductReviews.css"
import { useAccountAccess } from "../layouts/AccessPrompt"
import { useShopDialog } from "./ShopUI"

const ratings = [1, 2, 3, 4, 5]

function RatingStars({ value }: { value: number }) {
  return (
    <span className="product-review-stars" aria-hidden="true">
      {ratings.map(star => (
        <Star key={star} size={15} fill={star <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  )
}

export function ProductRating({ menuItemId }: { menuItemId: number }) {
  const { t } = useLanguage()
  const { getReviews, getAverageRating } = useReviews()
  const count = getReviews(menuItemId).length
  const average = getAverageRating(menuItemId)

  return (
    <div className="product-review-summary">
      <RatingStars value={average} />
      <span>{count === 0 ? t("No reviews yet") : `${average.toFixed(1)}/5 · ${count} ${t(count === 1 ? "review" : "reviews")}`}</span>
    </div>
  )
}

export default function ProductReviews({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { t, language } = useLanguage()
  const requireAccount = useAccountAccess()
  const { currentCustomerId, getReviews, addReview, editReview, deleteReview } = useReviews()
  const productReviews = getReviews(item.id)
  const ownReview = productReviews.find(review => review.userId === currentCustomerId)
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [error, setError] = useState("")
  const { ref: dialogRef, close: closeDialog } = useShopDialog(onClose)
  const id = useId()

  function resetForm() {
    setEditing(false)
    setRating(0)
    setComment("")
    setError("")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      if (editing && ownReview) editReview(ownReview.reviewId, rating, comment)
      else addReview(item.id, rating, comment)
      resetForm()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save your review.")
    }
  }

  return (
    <dialog
      className="product-review-dialog"
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={event => {
        event.preventDefault()
        closeDialog()
      }}
    >
      <header className="product-review-header">
        <img src={item.image} alt="" />
        <div>
          <h2 id={`${id}-title`}>{t(item.name, item.nameAr)}</h2>
          <ProductRating menuItemId={item.id} />
        </div>
        <button type="button" className="product-review-close" aria-label={t("Close reviews")} onClick={closeDialog}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <section className="product-review-list" aria-labelledby={`${id}-list`}>
        <h3 id={`${id}-list`}>{t("Customer reviews")}</h3>
        {productReviews.length === 0 && (
          <div className="product-review-empty">
            <MessageCircle size={24} aria-hidden="true" />
            <p>{t("Be the first to share what you thought.")}</p>
          </div>
        )}
        {productReviews.map(review => (
          <article className="product-review-entry" key={review.reviewId}>
            <strong>{review.customerName}</strong>
            <time dateTime={review.createdAt}>
              {new Date(review.createdAt).toLocaleDateString(language, { dateStyle: "medium" })}
            </time>
            <div className="product-review-summary">
              <RatingStars value={review.rating} />
              <span>{review.rating}/5</span>
            </div>
            {review.comment && <p>{review.comment}</p>}
            {review.userId === currentCustomerId && (
              <div className="product-review-actions">
                <button type="button" onClick={() => {
                  setRating(review.rating)
                  setComment(review.comment)
                  setError("")
                  setEditing(true)
                }}>{t("Edit")}</button>
                <button type="button" onClick={() => {
                  if (window.confirm(t("Delete your review for this product?"))) {
                    deleteReview(review.reviewId)
                    resetForm()
                  }
                }}>{t("Delete")}</button>
              </div>
            )}
          </article>
        ))}
      </section>

      {currentCustomerId && (!ownReview || editing) && (
        <form className="product-review-form" onSubmit={handleSubmit}>
          <h3>{editing ? t("Edit your review") : t("Write a review")}</h3>
          <fieldset>
            <legend>{t("Your rating")}</legend>
            <div className="product-review-picker">
              {ratings.map(value => (
                <label key={value}>
                  <input
                    type="radio"
                    name={`${id}-rating`}
                    value={value}
                    checked={rating === value}
                    aria-label={`${value} ${t(value === 1 ? "star" : "stars")}`}
                    onChange={() => { setRating(value); setError("") }}
                  />
                  <Star size={25} fill={value <= rating ? "currentColor" : "none"} aria-hidden="true" />
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor={`${id}-comment`}>{t("Comment (optional)")}</label>
          <textarea
            id={`${id}-comment`}
            rows={3}
            maxLength={REVIEW_COMMENT_LIMIT}
            value={comment}
            onChange={event => setComment(event.target.value)}
          />
          <small>{comment.length}/{REVIEW_COMMENT_LIMIT} {" "}{t("characters")}</small>
          {error && <p role="alert">{t(error)}</p>}
          <div className="product-review-actions">
            <button type="submit" className="product-review-primary">
              {editing ? t("Save changes") : t("Submit Review")}
            </button>
            {editing && <button type="button" onClick={resetForm}>{t("Cancel")}</button>}
          </div>
        </form>
      )}
      {!currentCustomerId && <button className="product-review-primary" type="button" onClick={() => requireAccount("leave a review")}>{t("Sign in to leave a review")}</button>}
    </dialog>
  )
}
