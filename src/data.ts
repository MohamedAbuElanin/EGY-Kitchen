import expandedMenu from './expanded-menu.json'

export const categories = ['Egyptian Classics', 'Grills & Meats', 'Chicken Meals', 'Mahashi & Casseroles', 'Egyptian Street Food', 'Rice & Sides', 'Desserts', 'Drinks', 'Breakfast & Ful', 'Fish & Seafood', 'Regional Dishes', 'Egyptian Bakery'] as const
export type Category = typeof categories[number]
export type Addon = { name: string; price: number }
export type Product = { id: string; name: string; category: Category; description: string; price: number; addons: Addon[]; available: boolean }
const koshariAddons = [
  { name: 'Extra Crispy Onions', price: 15 }, { name: 'Extra Tomato Sauce', price: 10 },
  { name: 'Extra Chickpeas', price: 15 }, { name: 'Extra Fried Onions', price: 15 },
  { name: 'Extra Spicy Sauce', price: 10 }, { name: 'Extra Garlic Vinegar', price: 10 },
]
const chickenAddons = [
  { name: 'Extra Tahini', price: 15 }, { name: 'Extra Rice', price: 35 },
  { name: 'Extra Salad', price: 25 }, { name: 'Extra Baladi Bread', price: 15 },
]
type Row = [string, string, number, string]
const rows: Row[][] = [
  [
    ['koshari','Egyptian Koshari',95,'Rice, pasta, lentils, chickpeas, crispy onions and signature tomato sauce.'],
    ['molokhia','Classic Molokhia',85,'Traditional Egyptian molokhia with garlic and coriander.'],
    ['molokhia-chicken','Molokhia Chicken Meal',195,'Molokhia, rice, chicken and traditional sides.'],
    ['fattah','Egyptian Fattah',285,'Rice, toasted bread, garlic vinegar sauce and beef.'],
  ],
  [
    ['kofta','Egyptian Kofta',260,'Charcoal-grilled Egyptian beef kofta.'],
    ['kebab','Grilled Kebab',340,'Traditional Egyptian grilled meat.'],
    ['sausage','Grilled Oriental Sausage',195,'Egyptian-style spicy sausage.'],
  ],
  [
    ['half-chicken','Half Grilled Chicken',225,'Charcoal-grilled chicken with traditional sides.'],
    ['quarter-chicken','Quarter Chicken Meal',195,'Chicken, rice, salad and bread.'],
    ['tawook','Shish Tawook',215,'Grilled chicken cubes with Egyptian spices.'],
    ['pane','Chicken Pane',185,'Crispy Egyptian-style breaded chicken.'],
  ],
  [
    ['mahshi','Mixed Mahashi',145,'Zucchini, eggplant, peppers and vine leaves.'],
    ['vine','Stuffed Vine Leaves',125,'Traditional Egyptian rice-stuffed vine leaves.'],
    ['zucchini','Stuffed Zucchini',110,'Egyptian rice-stuffed zucchini.'],
    ['mombar','Mombar',185,'Traditional Egyptian stuffed sausage casing.'],
    ['bechamel','Baked Béchamel Pasta',195,'Egyptian macaroni with minced meat and béchamel.'],
    ['casserole','Meat & Onion Casserole',275,'Traditional Egyptian oven-baked beef casserole.'],
  ],
  [
    ['liver','Alexandrian Liver',165,'Egyptian-style spiced liver with baladi bread.'],
    ['hawawshi','Grilled Hawawshi',135,'Baladi bread stuffed with seasoned minced beef.'],
    ['cheese-hawawshi','Cheese Hawawshi',155,'Egyptian hawawshi with melted cheese.'],
  ],
  [
    ['rice','Egyptian White Rice',60,'Fluffy Egyptian white rice.'],
    ['vermicelli','Vermicelli Rice',65,'Rice with toasted vermicelli.'],
    ['orzo','Orzo Soup',55,'A warming bowl of traditional orzo soup.'],
    ['tahini','Tahini Salad',45,'Creamy sesame tahini with lemon.'],
    ['salad','Green Salad',40,'Fresh seasonal vegetables.'],
    ['bread','Baladi Bread',15,'Traditional round Egyptian bread.'],
    ['fries','French Fries',65,'Golden crispy potato fries.'],
  ],
  [
    ['om-ali','Om Ali',95,'Egyptian baked pastry pudding with milk and nuts.'],
    ['pudding','Rice Pudding',65,'Creamy traditional milk rice pudding.'],
    ['basbousa','Egyptian Basbousa',75,'Semolina cake soaked in syrup.'],
    ['konafa','Konafa',90,'Crisp shredded pastry with a sweet filling.'],
    ['mahalabia','Mahalabia',65,'Silky milk pudding with fragrant toppings.'],
  ],
  [
    ['mango','Fresh Mango Juice',85,'Freshly blended mango.'],
    ['guava','Fresh Guava Juice',75,'Refreshing guava juice.'],
    ['hibiscus','Hibiscus Drink (Karkadeh)',55,'Chilled deep-red hibiscus infusion.'],
    ['tamarind','Tamarind Drink',55,'Sweet and tangy tamarind drink.'],
    ['lemon','Lemon Mint',65,'Fresh lemon blended with mint.'],
    ['water','Bottled Water',20,'Still bottled water.'],
  ],
]
const classicProducts: Product[] = rows.flatMap((group, i) => group.map(([id,name,price,description]) => ({
  id, name, price, description, category: categories[i], available: true,
  addons: id === 'koshari' ? koshariAddons : i === 2 ? chickenAddons : [],
})))
const regionalProducts: Product[] = expandedMenu.map(({id,name,price,category,description}) => ({
  id, name, price, description, category: category as Category, available: true,
  addons: category === 'Chicken Meals' ? chickenAddons : [],
}))
export const products: Product[] = [...classicProducts, ...regionalProducts]
export const config = {
  whatsapp: '', // Set an international number, digits only, to enable direct chat.
  social: { instagram: '', facebook: '' },
  deliveryFee: 35, freeDeliveryAbove: 750, deliveryTime: '45–60 minutes',
  areas: ['Cairo', 'Giza', 'New Cairo', 'Maadi', 'Heliopolis', 'Nasr City'],
}
export const offers = [
  { id:'feast', name:'Family Egyptian Feast', price:899, description:'Half grilled chicken, kofta, mixed mahashi, rice, salad and bread.' },
  { id:'street-box', name:'Egyptian Street Food Box', price:349, description:'Koshari, hawawshi, fries, tahini and pickles.' },
  { id:'family-lunch', name:'Traditional Family Lunch', price:699, description:'Molokhia, chicken, Egyptian rice, mixed salad and bread.' },
]
export const allProducts: Product[] = [...products, ...offers.map(o => ({ ...o, category: categories[0], addons: [], available: true }))]
export const money = (n: number) => `${n.toLocaleString('en-EG')} EGP`
export const image = (id: string) => `/images/${id}.webp`
