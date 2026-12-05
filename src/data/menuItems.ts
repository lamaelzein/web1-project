import croissant from "../assets/croissant.jpg"
import shake from "../assets/shake.jpg"
import nescafe from "../assets/nescafe.jpg"
import cupcake from "../assets/cupcake.jpg"
import cookies from "../assets/cookies.jpg"
import icedcoffee from "../assets/icedcoffee.jpg"
import strawberry from "../assets/stawberry.jpg"
import cheesecake from "../assets/cheesecake.jpg"
import chocolatecake from "../assets/chocolatcake.jpg"
import chickenAlfredo from "../assets/chickenAlfredo.jpg"
import caeserSalad from "../assets/caeserSalad.jpg"
import avocadoToast from "../assets/avocadoToast.jpg"
import cheeseSAndwich from "../assets/grilledSandwich.jpg"
import chickenSandwich from "../assets/chickenSandwich.jpg"
import matchaLatte from "../assets/matcha-latte.jpg"
import pancakeStack from "../assets/pancake-stack.jpg"
import tiramisu from "../assets/tiramisu.jpg"

export const menuCategories: { id: number; name: string; nameAr?: string }[] = [{ id: 1, name: "drinks" }, { id: 2, name: "food" }, { id: 3, name: "desserts" }]

export interface MenuItem {
  id: number
  name: string
  nameAr?: string
  price: number
  image: string
  categoryId: number
  description?: string
  descriptionAr?: string
  available?: boolean
  featured?: "Recommended" | "Bestseller"
  sampleImage?: boolean
}

export const items: MenuItem[] = [
  { id: 1, name: "Croissant", price: 4, image: croissant, categoryId: 3, description: "A golden pastry with light, flaky layers." },
  { id: 2, name: "Nescafe", price: 3, image: nescafe, categoryId: 1, description: "A familiar hot coffee for a quiet moment." },
  { id: 3, name: "Iced Coffee", price: 5, image: icedcoffee, categoryId: 1, description: "Chilled coffee served over ice." },
  { id: 4, name: "Chocolate Shake", price: 6, image: shake, categoryId: 1, description: "A thick, chilled chocolate shake." },
  { id: 5, name: "Vanilla Cupcake", price: 4, image: cupcake, categoryId: 3, description: "Soft vanilla cake with a swirl of frosting." },
  { id: 6, name: "Cookies", price: 3, image: cookies, categoryId: 3, description: "A sweet bite to pair with your favorite coffee." },
  { id: 7, name: "Cheesecake", price: 5, image: cheesecake, categoryId: 3, description: "A creamy cheesecake slice on a biscuit base." },
  { id: 8, name: "Strawberry Tart", price: 6, image: strawberry, categoryId: 3, description: "Strawberries over a crisp tart shell." },
  { id: 9, name: "Chocolate Cake", price: 5, image: chocolatecake, categoryId: 3, description: "A rich slice of layered chocolate cake." },
  { id: 10, name: "Chicken Alfredo", price: 12, image: chickenAlfredo, categoryId: 2, description: "Pasta with chicken and a creamy Alfredo sauce." },
  { id: 11, name: "Caesar Salad", price: 8, image: caeserSalad, categoryId: 2, description: "Crisp greens dressed in classic Caesar style." },
  { id: 12, name: "Avocado Toast", price: 7, image: avocadoToast, categoryId: 2, description: "Creamy avocado on toasted bread." },
  { id: 13, name: "Grilled Cheese Sandwich", price: 9, image: cheeseSAndwich, categoryId: 2, description: "Toasted bread with a warm, melted cheese center." },
  { id: 14, name: "Chicken Sandwich", price: 10, image: chickenSandwich, categoryId: 2, description: "A comforting chicken sandwich for lunch." },
  { id: 15, name: "Spanish Latte", price: 5.5, image: icedcoffee, categoryId: 1, description: "Espresso, milk and a silky touch of condensed milk.", featured: "Bestseller", sampleImage: true },
  { id: 16, name: "Matcha Latte", price: 5.75, image: matchaLatte, categoryId: 1, description: "Whisked green tea with your choice of milk.", sampleImage: true },
  { id: 17, name: "Cappuccino", price: 4.5, image: nescafe, categoryId: 1, description: "Espresso under a thick layer of steamed milk foam.", featured: "Recommended", sampleImage: true },
  { id: 18, name: "Caramel Macchiato", price: 5.75, image: icedcoffee, categoryId: 1, description: "Vanilla milk layered with espresso and caramel.", sampleImage: true },
  { id: 19, name: "Hot Chocolate", price: 4.75, image: nescafe, categoryId: 1, description: "Dark chocolate melted into warm milk.", sampleImage: true },
  { id: 20, name: "Strawberry Matcha", price: 6.5, image: shake, categoryId: 1, description: "Iced matcha over house-style strawberry purée.", sampleImage: true },
  { id: 21, name: "Fresh Orange Juice", price: 4.5, image: shake, categoryId: 1, description: "Freshly pressed oranges served over ice.", sampleImage: true },
  { id: 22, name: "Iced Vanilla Latte", price: 5.5, image: icedcoffee, categoryId: 1, description: "Chilled espresso with milk and vanilla syrup.", sampleImage: true },
  { id: 23, name: "Halloumi Sandwich", price: 8.5, image: cheeseSAndwich, categoryId: 2, description: "Grilled halloumi, tomato and mint on toasted bread.", sampleImage: true },
  { id: 24, name: "Turkey and Cheese Sandwich", price: 9, image: chickenSandwich, categoryId: 2, description: "Smoked turkey and melted cheese with mustard.", sampleImage: true },
  { id: 25, name: "French Toast", price: 8.5, image: avocadoToast, categoryId: 2, description: "Brioche with cinnamon, berries and maple syrup.", sampleImage: true },
  { id: 26, name: "Breakfast Croissant", price: 7, image: croissant, categoryId: 2, description: "Buttery croissant with egg and cheddar.", sampleImage: true },
  { id: 27, name: "Chicken Wrap", price: 9.5, image: chickenSandwich, categoryId: 2, description: "Grilled chicken, greens and lemon dressing.", sampleImage: true },
  { id: 28, name: "Pancakes", price: 8, image: pancakeStack, categoryId: 2, description: "Fluffy buttermilk pancakes with berries.", sampleImage: true },
  { id: 29, name: "Tiramisu", price: 6.5, image: tiramisu, categoryId: 3, description: "Espresso-soaked sponge, mascarpone and cocoa.", featured: "Recommended", sampleImage: true },
  { id: 30, name: "Cinnamon Roll", price: 4.5, image: croissant, categoryId: 3, description: "Warm cinnamon swirl with vanilla glaze.", sampleImage: true },
  { id: 31, name: "Brownies", price: 4.5, image: chocolatecake, categoryId: 3, description: "Fudgy dark chocolate brownie squares.", sampleImage: true },
  { id: 32, name: "Lotus Cheesecake", price: 6.5, image: cheesecake, categoryId: 3, description: "Creamy cheesecake on a caramel biscuit crust.", featured: "Bestseller", sampleImage: true },
  { id: 33, name: "Chocolate Cookies", price: 3.5, image: cookies, categoryId: 3, description: "Soft-baked cookies with dark chocolate chunks.", sampleImage: true },
]
