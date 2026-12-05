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
import mintLemonade from "../assets/menu/mint-lemonade.jpg"
import cappuccino from "../assets/menu/cappuccino.jpg"
import hibiscusIcedTea from "../assets/menu/hibiscus-iced-tea.jpg"
import hotChocolate from "../assets/menu/hot-chocolate.jpg"
import mangoLassi from "../assets/menu/mango-lassi.jpg"
import orangeJuice from "../assets/menu/orange-juice.jpg"
import sparklingPeach from "../assets/menu/sparkling-peach.jpg"
import halloumiSkewers from "../assets/menu/halloumi-skewers.jpg"
import lentilSoup from "../assets/menu/lentil-soup.jpg"
import shakshuka from "../assets/menu/shakshuka.jpg"
import spinachFatayer from "../assets/menu/spinach-fatayer.jpg"
import falafelBowl from "../assets/menu/falafel-bowl.jpg"
import cinnamonRoll from "../assets/menu/cinnamon-roll.jpg"
import brownies from "../assets/menu/brownies.jpg"
import pistachioBaklava from "../assets/menu/pistachio-baklava.jpg"
import mangoSorbet from "../assets/menu/mango-sorbet.jpg"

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
  { id: 34, name: "Iced Mint Lemonade", nameAr: "ليموناضة بالنعناع", price: 5.5, image: mintLemonade, categoryId: 1, description: "Fresh lemon blended with mint and crushed ice.", descriptionAr: "ليمون طازج ممزوج بالنعناع والثلج المجروش.", featured: "Bestseller", sampleImage: true },
  { id: 16, name: "Matcha Latte", price: 5.75, image: matchaLatte, categoryId: 1, description: "Whisked green tea with your choice of milk.", sampleImage: true },
  { id: 17, name: "Cappuccino", price: 4.5, image: cappuccino, categoryId: 1, description: "Espresso under a thick layer of steamed milk foam.", featured: "Recommended", sampleImage: true },
  { id: 35, name: "Hibiscus Iced Tea", nameAr: "شاي الكركديه المثلج", price: 5.75, image: hibiscusIcedTea, categoryId: 1, description: "Ruby-red hibiscus tea served chilled over ice.", descriptionAr: "شاي كركديه أحمر يقدم باردًا مع الثلج.", sampleImage: true },
  { id: 19, name: "Hot Chocolate", price: 4.75, image: hotChocolate, categoryId: 1, description: "Dark chocolate melted into warm milk.", sampleImage: true },
  { id: 36, name: "Mango Lassi", nameAr: "لاسي المانجو", price: 6.5, image: mangoLassi, categoryId: 1, description: "A chilled blend of ripe mango and yogurt.", descriptionAr: "مزيج بارد من المانجو الناضجة واللبن الزبادي.", sampleImage: true },
  { id: 21, name: "Fresh Orange Juice", price: 4.5, image: orangeJuice, categoryId: 1, description: "Freshly pressed oranges served over ice.", sampleImage: true },
  { id: 37, name: "Sparkling Peach", nameAr: "خوخ فوار", price: 5.5, image: sparklingPeach, categoryId: 1, description: "Peach and sparkling water served over ice.", descriptionAr: "خوخ ومياه فوارة يقدمان مع الثلج.", sampleImage: true },
  { id: 38, name: "Halloumi Skewers", nameAr: "أسياخ الحلوم", price: 8.5, image: halloumiSkewers, categoryId: 2, description: "Grilled halloumi, zucchini and peppers on skewers.", descriptionAr: "أسياخ حلوم مشوي مع الكوسا والفلفل.", sampleImage: true },
  { id: 39, name: "Red Lentil Soup", nameAr: "شوربة العدس الأحمر", price: 9, image: lentilSoup, categoryId: 2, description: "Red lentils simmered with cumin and served with lemon.", descriptionAr: "عدس أحمر مطهو بالكمون ويقدم مع الليمون.", sampleImage: true },
  { id: 40, name: "Shakshuka", nameAr: "شكشوكة", price: 8.5, image: shakshuka, categoryId: 2, description: "Eggs poached in a spiced tomato and pepper sauce.", descriptionAr: "بيض مطهو في صلصة الطماطم والفلفل المتبلة.", sampleImage: true },
  { id: 41, name: "Spinach Fatayer", nameAr: "فطاير السبانخ", price: 7, image: spinachFatayer, categoryId: 2, description: "Baked pastries filled with spinach, onion and sumac.", descriptionAr: "فطاير مخبوزة محشوة بالسبانخ والبصل والسماق.", sampleImage: true },
  { id: 42, name: "Falafel Bowl", nameAr: "طبق الفلافل", price: 9.5, image: falafelBowl, categoryId: 2, description: "Crisp falafel with cucumber, tomato, pickled turnips and tahini.", descriptionAr: "فلافل مقرمشة مع الخيار والطماطم واللفت المخلل والطحينة.", sampleImage: true },
  { id: 28, name: "Pancakes", price: 8, image: pancakeStack, categoryId: 2, description: "Fluffy buttermilk pancakes with berries.", sampleImage: true },
  { id: 29, name: "Tiramisu", price: 6.5, image: tiramisu, categoryId: 3, description: "Espresso-soaked sponge, mascarpone and cocoa.", featured: "Recommended", sampleImage: true },
  { id: 30, name: "Cinnamon Roll", price: 4.5, image: cinnamonRoll, categoryId: 3, description: "Warm cinnamon swirl with vanilla glaze.", sampleImage: true },
  { id: 31, name: "Brownies", price: 4.5, image: brownies, categoryId: 3, description: "Fudgy dark chocolate brownie squares.", sampleImage: true },
  { id: 43, name: "Pistachio Baklava", nameAr: "بقلاوة بالفستق", price: 6.5, image: pistachioBaklava, categoryId: 3, description: "Flaky layers of filo with chopped pistachios and syrup.", descriptionAr: "طبقات هشة من عجينة الفيلو مع الفستق المفروم والقطر.", featured: "Bestseller", sampleImage: true },
  { id: 44, name: "Mango Sorbet", nameAr: "سوربيه المانجو", price: 3.5, image: mangoSorbet, categoryId: 3, description: "Scoops of frozen mango sorbet with a squeeze of lime.", descriptionAr: "كرات سوربيه المانجو المثلجة مع عصرة ليمون أخضر.", sampleImage: true },
]
