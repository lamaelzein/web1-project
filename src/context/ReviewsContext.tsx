import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import { useAuth } from "./AuthContext"

export interface Review {
  reviewId: number
  userId: string
  menuItemId: number
  customerName: string
  rating: number
  comment: string
  createdAt: string
}

export const REVIEW_COMMENT_LIMIT = 500

interface ReviewsContextValue {
  currentCustomerId: string | null
  addReview: (menuItemId: number, rating: number, comment: string) => void
  editReview: (reviewId: number, rating: number, comment: string) => void
  deleteReview: (reviewId: number) => void
  getReviews: (menuItemId: number) => Review[]
  getAverageRating: (menuItemId: number) => number
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null)

function validateReview(rating: number, comment: string) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Select a rating from 1 to 5 stars.")
  }
  if (comment.length > REVIEW_COMMENT_LIMIT) {
    throw new Error(`Use ${REVIEW_COMMENT_LIMIT} characters or fewer.`)
  }
}

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const { getCurrentCustomer } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const nextReviewId = useRef(1)
  const currentCustomerId = getCurrentCustomer()?.email ?? null

  function addReview(menuItemId: number, rating: number, comment: string) {
    const customer = getCurrentCustomer()
    if (!customer) throw new Error("Sign in to leave a review.")
    validateReview(rating, comment)

    const review: Review = {
      reviewId: nextReviewId.current++,
      userId: customer.email,
      menuItemId,
      customerName: customer.name,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    }
    setReviews(previous => previous.some(entry =>
      entry.userId === review.userId && entry.menuItemId === menuItemId
    ) ? previous : [...previous, review])
  }

  function editReview(reviewId: number, rating: number, comment: string) {
    const customer = getCurrentCustomer()
    if (!customer) throw new Error("Sign in to edit your review.")
    validateReview(rating, comment)
    setReviews(previous => previous.map(review =>
      review.reviewId === reviewId && review.userId === customer.email
        ? { ...review, rating, comment: comment.trim() }
        : review
    ))
  }

  function deleteReview(reviewId: number) {
    const customer = getCurrentCustomer()
    if (!customer) return
    setReviews(previous => previous.filter(review =>
      review.reviewId !== reviewId || review.userId !== customer.email
    ))
  }

  function getReviews(menuItemId: number) {
    return reviews.filter(review => review.menuItemId === menuItemId)
  }

  function getAverageRating(menuItemId: number) {
    const productReviews = getReviews(menuItemId)
    if (productReviews.length === 0) return 0
    return productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length
  }

  return (
    <ReviewsContext.Provider value={{
      currentCustomerId, addReview, editReview, deleteReview, getReviews, getAverageRating,
    }}>
      {children}
    </ReviewsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReviews() {
  const context = useContext(ReviewsContext)
  if (!context) throw new Error("useReviews must be used within ReviewsProvider")
  return context
}
