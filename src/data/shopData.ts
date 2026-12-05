import { items, menuCategories } from "./menuItems"
import painting from "../assets/painting.jpg"
import pottery from "../assets/pottery.jpg"
import candle from "../assets/candle.jpg"
import embroidery from "../assets/embroidery.jpg"
import photo from "../assets/photoSession.jpg"
import tea from "../assets/tea.jpg"
import coffee from "../assets/coffee1.jpg"
import latte from "../assets/coffee2.jpg"
import activitiesPhoto from "../assets/activities.jpg"
import reading from "../assets/reading.jpg"
import flowers from "../assets/floral.jpg"
import craft from "../assets/craft.jpg"
import croissant from "../assets/croissant.jpg"

export type Status = "Pending" | "Confirmed" | "Completed" | "Cancelled"
export interface CategoryRecord { id: number; name: string; nameAr?: string }
export interface Activity { id: number; name: string; nameAr?: string; description: string; descriptionAr?: string; price: number; duration: string; durationAr?: string; image?: string; categoryId: number; active?: boolean }
export interface ActivitySession { id: number; activityId: number; startAt: string; capacity: number; cancelled: boolean }
export interface Booking { id: number; userId: string; activityId?: number; sessionId?: number; name: string; nameAr?: string; image?: string; startAt: string; participants: number; price: number; status: Status }
export interface CoffeeTable { tableId: number; tableNumber: number; capacity: number; name: string; nameAr?: string; active: boolean }
export interface TableReservation { reservationId: number; userId: string; tableId: number; startAt: string; endAt: string; numberOfGuests: number; status: Status }
export interface Announcement { id: number; title: string; titleAr?: string; description: string; descriptionAr?: string; startDate: string; endDate?: string; active: boolean; image: string }
export interface FAQ { id: number; question: string; questionAr?: string; answer: string; answerAr?: string }
export interface OpeningHour { id: number; day: string; opens: string; closes: string; closed: boolean }
export interface GalleryImage { id: number; src: string; label: string; labelAr?: string; categoryId: number }
export interface ContactMessage { id: number; userId: string; name: string; email: string; subject: string; message: string; read: boolean }
export interface Ingredient { id: number; name: string; nameAr?: string; unit: string; unitAr?: string }
export interface RecipeLine { menuItemId: number; ingredientId: number; quantity: number }
export interface Supplier { id: number; name: string; nameAr?: string; phone: string; email: string; address: string; addressAr?: string }
export interface PurchaseLine { ingredientId: number; quantity: number; unitCost: number }
export interface StockPurchase { id: number; supplierId: number; date: string; lines: PurchaseLine[] }

export function sampleDate(days: number, hour = 15) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

const activities: Activity[] = [
  { id: 1, name: "Painting", description: "Express yourself on canvas in a relaxed atmosphere.", price: 15, duration: "2h", image: painting, categoryId: 1 },
  { id: 2, name: "Pottery", description: "Shape clay into something beautiful with your hands.", price: 18, duration: "2.5h", image: pottery, categoryId: 2 },
  { id: 3, name: "Candle Making", description: "Create your own scented candles to take home.", price: 12, duration: "1.5h", image: candle, categoryId: 2 },
  { id: 4, name: "Embroidery", description: "Learn the art of needlework in a cozy setting.", price: 10, duration: "2h", image: embroidery, categoryId: 2 },
  { id: 5, name: "Photo Walk", description: "A guided walk around the café with photography tips.", price: 8, duration: "1h", image: photo, categoryId: 1 },
  { id: 6, name: "Tea Ceremony", description: "A calming guided tea ritual, just for you.", price: 10, duration: "1h", image: tea, categoryId: 3 },
  { id: 7, name: "Flower Arrangement", description: "Make a seasonal bouquet to take home.", price: 18, duration: "1.5h", image: flowers, categoryId: 2 },
  { id: 8, name: "Crochet Workshop", description: "Learn two simple stitches and start your first piece.", price: 14, duration: "2h", image: embroidery, categoryId: 2 },
  { id: 9, name: "Jewelry Making", description: "Design a bracelet using beads and simple tools.", price: 17, duration: "2h", image: craft, categoryId: 2 },
  { id: 10, name: "Coffee Tasting", description: "Taste different roasts with a guided coffee flight.", price: 12, duration: "1h", image: latte, categoryId: 3 },
  { id: 11, name: "Journaling and Coffee", description: "Slow down with a cup and gentle writing prompts.", price: 9, duration: "1h", image: reading, categoryId: 3 },
]

const announcementDetails = [
  ["Seasonal coffee & pastry pairing", "Ask about our rotating coffee and pastry pairing during your visit.", croissant],
  ["Coffee tasting flight", "Explore three roasts and learn how to taste their distinct notes.", latte],
  ["Creative workshop weekend", "Spend an afternoon painting, crafting and sharing coffee.", painting],
  ["Girls’ coffee evening", "Bring a friend for an evening of slow coffee and conversation.", coffee],
  ["Celebrate at Soukoun", "Get in touch about a private gathering or a special occasion.", flowers],
  ["Holiday opening hours", "Check our sample opening hours before planning a holiday visit.", reading],
]

export const shopSeed = {
  products: items,
  menuCategories,
  activityCategories: [{ id: 1, name: "Art" }, { id: 2, name: "Crafts" }, { id: 3, name: "Wellness" }] as CategoryRecord[],
  activities,
  sessions: activities.flatMap(activity => [0, 1].map(slot => ({
    id: activity.id * 10 + slot, activityId: activity.id, startAt: sampleDate(activity.id + slot * 7, slot ? 17 : 15), capacity: 8, cancelled: false,
  }))),
  tables: [
    { tableId: 1, tableNumber: 1, capacity: 2, name: "Cozy Corner", active: true },
    { tableId: 2, tableNumber: 2, capacity: 4, name: "Friends’ Table", active: true },
    { tableId: 3, tableNumber: 3, capacity: 4, name: "Window Spot", active: true },
    { tableId: 4, tableNumber: 4, capacity: 6, name: "Gathering Table", active: true },
  ],
  announcements: announcementDetails.map(([title, description, image], index) => ({
    id: index + 1, title, description, image, startDate: sampleDate(index - 2), endDate: sampleDate(index + 14), active: true,
  })),
  faqs: [
    { id: 1, question: "How do I book an activity?", answer: "Pick an upcoming session and participant count, then finish checkout in your cart." },
    { id: 2, question: "How do table reservations work?", answer: "Choose a date, time and table with enough seats for your group." },
    { id: 3, question: "Can I cancel a booking?", answer: "Use your Bookings or Table Reservations page to cancel an eligible upcoming request." },
    { id: 4, question: "Which payments can I use?", answer: "The preview supports cash and a simulated card option. Cash stays pending until receipt is confirmed." },
    { id: 5, question: "How do loyalty points work?", answer: "Eligible completed orders earn 5 points per whole dollar paid. Every 500 points earns a $20 coupon." },
    { id: 6, question: "Can I organize a private event?", answer: "Use the contact form to describe the date, group size and occasion." },
    { id: 7, question: "Where can I ask about ingredients?", answer: "Contact the shop about specific ingredients or dietary requirements before ordering." },
  ] as FAQ[],
  hours: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, index) => ({
    id: index + 1, day, opens: index === 6 ? "12:00" : "10:00",
    closes: index === 6 ? "21:00" : index >= 4 ? "23:00" : "22:00", closed: false,
  })),
  galleryCategories: ["Coffee", "Food", "Activities", "Interior", "Flowers and Decoration"].map<CategoryRecord>((name, index) => ({ id: index + 1, name })),
  gallery: [
    { id: 1, src: coffee, label: "Morning brew", categoryId: 1 },
    { id: 2, src: latte, label: "Latte art", categoryId: 1 },
    { id: 3, src: pottery, label: "Pottery session", categoryId: 3 },
    { id: 4, src: candle, label: "Candle making", categoryId: 3 },
    { id: 5, src: activitiesPhoto, label: "Creative corner", categoryId: 3 },
    { id: 6, src: painting, label: "Painting class", categoryId: 3 },
    { id: 7, src: reading, label: "Reading nook", categoryId: 4 },
    { id: 8, src: flowers, label: "Floral details", categoryId: 5 },
    { id: 9, src: craft, label: "Craft afternoon", categoryId: 3 },
    { id: 10, src: croissant, label: "Fresh pastries", categoryId: 2 },
  ] as GalleryImage[],
}
