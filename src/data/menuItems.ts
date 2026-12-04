import croissant from "../assets/croissant.jpg"
import shake from "../assets/shake.jpg"
import nescafe from "../assets/nescafe.jpg"
import cupcake from "../assets/cupcake.jpg"
import cookies from "../assets/cookies.jpg"
import icedcoffee from "../assets/icedcoffee.jpg"
import strawberry from "../assets/stawberry.jpg"
import cheesecake from "../assets/cheesecake.jpg"
import chocolatecake from "../assets/chocolatcake.jpg"
import chickenAlfredo from "../assets/chickenalfredo.jpg"
import caeserSalad from "../assets/caeserSalad.jpg"
import avocadoToast from "../assets/avocadoToast.jpg"
import cheeseSAndwich from "../assets/grilledSandwich.jpg"
import chickenSandwich from "../assets/chickenSandwich.jpg"

export type ProductCategory = "drinks" | "food" | "desserts"
export type Category = "all" | ProductCategory

export interface MenuItem {
  id: number
  name: string
  price: number
  image: string
  category: ProductCategory
}

export const items: MenuItem[] = [
  { id: 1,  name: "Croissant",               price: 4,  image: croissant,       category: "desserts" },
  { id: 2,  name: "Nescafe",                 price: 3,  image: nescafe,         category: "drinks"   },
  { id: 3,  name: "Iced Coffee",             price: 5,  image: icedcoffee,      category: "drinks"   },
  { id: 4,  name: "Chocolate Shake",         price: 6,  image: shake,           category: "drinks"   },
  { id: 5,  name: "Vanilla Cupcake",         price: 4,  image: cupcake,         category: "desserts" },
  { id: 6,  name: "Cookies",                 price: 3,  image: cookies,         category: "desserts" },
  { id: 7,  name: "Cheesecake",              price: 5,  image: cheesecake,      category: "desserts" },
  { id: 8,  name: "Strawberry Tart",         price: 6,  image: strawberry,      category: "desserts" },
  { id: 9,  name: "Chocolate Cake",          price: 5,  image: chocolatecake,   category: "desserts" },
  { id: 10, name: "Chicken Alfredo",         price: 12, image: chickenAlfredo,  category: "food"     },
  { id: 11, name: "Caesar Salad",            price: 8,  image: caeserSalad,     category: "food"     },
  { id: 12, name: "Avocado Toast",           price: 7,  image: avocadoToast,    category: "food"     },
  { id: 13, name: "Grilled Cheese Sandwich", price: 9,  image: cheeseSAndwich,  category: "food"     },
  { id: 14, name: "Chicken Sandwich",        price: 10, image: chickenSandwich, category: "food"     },
]
