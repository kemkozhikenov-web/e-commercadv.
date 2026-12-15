import { catalogueNutrition, type Nutrition } from "./nutrition/model";
export const categories = [
  "Bowls",
  "Breakfast",
  "Snacks",
  "Smoothies",
  "Fresh Essentials",
] as const;
export type Category = (typeof categories)[number];
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  images?: string[];
  shortDescription: string;
  description: string;
  ingredients: string[];
  allergens: string;
  portion: string;
  nutrition: Nutrition;
  available: boolean;
  featured: boolean;
}
const entries: [string, Category, number, string[], string, string][] = [
  [
    "Salmon Bowl",
    "Bowls",
    39,
    [
      "Salmon",
      "Avocado",
      "Brown rice",
      "Edamame",
      "Cucumber",
      "Cherry tomatoes",
      "Sesame",
      "Lemon dressing",
    ],
    "Fish, soy, sesame",
    "450 g",
  ],
  [
    "Chicken Power Bowl",
    "Bowls",
    29,
    ["Grilled chicken", "Quinoa", "Broccoli", "Mixed leaves", "Lemon dressing"],
    "Prepared in a kitchen handling all major allergens",
    "450 g",
  ],
  [
    "Tuna Bowl",
    "Bowls",
    32,
    ["Tuna", "Rice", "Cucumber", "Egg", "Lettuce", "Sesame"],
    "Fish, egg, sesame",
    "430 g",
  ],
  [
    "Tofu Veggie Bowl",
    "Bowls",
    25,
    ["Tofu", "Mixed grains", "Seasonal vegetables", "Soy dressing"],
    "Soy, wheat",
    "450 g",
  ],
  [
    "Berry Greek Yogurt",
    "Breakfast",
    16,
    ["Greek yogurt", "Strawberries", "Blueberries", "Granola"],
    "Milk, wheat, nuts",
    "250 g",
  ],
  [
    "Protein Overnight Oats",
    "Breakfast",
    18,
    ["Oats", "Banana", "Milk", "Chia seeds"],
    "Milk, oats (may contain gluten)",
    "300 g",
  ],
  [
    "Mango Chia Pudding",
    "Breakfast",
    18,
    ["Mango", "Chia seeds", "Yogurt"],
    "Milk",
    "250 g",
  ],
  [
    "Avocado Egg Toast",
    "Breakfast",
    22,
    ["Avocado", "Eggs", "Wholegrain bread", "Sesame"],
    "Egg, wheat, sesame",
    "2 slices",
  ],
  ["Boiled Egg Pack", "Snacks", 8, ["Two boiled eggs"], "Egg", "2 eggs"],
  [
    "Fresh Fruit Cup",
    "Snacks",
    12,
    ["Seasonal sliced fruits"],
    "Prepared in a kitchen handling all major allergens",
    "250 g",
  ],
  [
    "Chicken Wrap",
    "Snacks",
    22,
    ["Chicken", "Mixed vegetables", "Wholegrain wrap", "Yogurt dressing"],
    "Wheat, milk",
    "1 wrap",
  ],
  [
    "Strawberry Banana Smoothie",
    "Smoothies",
    15,
    ["Strawberries", "Banana", "Yogurt"],
    "Milk",
    "350 ml",
  ],
  [
    "Green Smoothie",
    "Smoothies",
    15,
    ["Spinach", "Apple", "Kiwi"],
    "Prepared in a kitchen handling all major allergens",
    "350 ml",
  ],
  [
    "Mango Protein Smoothie",
    "Smoothies",
    19,
    ["Mango", "Yogurt", "Milk"],
    "Milk",
    "350 ml",
  ],
  [
    "Farm Fresh Vegetable Box",
    "Fresh Essentials",
    35,
    ["Assorted seasonal vegetables"],
    "Prepared in a kitchen handling all major allergens",
    "1 kg",
  ],
  [
    "Student Breakfast Pack",
    "Fresh Essentials",
    45,
    ["Oats", "Eggs", "Yogurt", "Seasonal fruit"],
    "Milk, egg, oats (may contain gluten)",
    "1 breakfast pack",
  ],
];
export const products: Product[] = entries.map(
  ([name, category, price, ingredients, allergens, portion], i) => {
    const slug = name.toLowerCase().replaceAll(" ", "-");
    return {
      id: slug,
      slug,
      name,
      category,
      price,
      ingredients,
      allergens,
      portion,
      nutrition: catalogueNutrition[i],
      image: `/images/${slug}.webp`,
      images: i === 0 ? ["/images/hero.webp"] : undefined,
      shortDescription: ingredients.slice(0, 4).join(", ") + ".",
      description: `A little good food for your everyday. Our ${name.toLowerCase()} brings together ${ingredients
        .slice(0, 3)
        .map((s) => s.toLowerCase())
        .join(
          ", ",
        )} in a satisfying ${category === "Smoothies" ? "blend" : "portion"} made for busy campus days.`,
      available: true,
      featured: [0, 1, 4, 12].includes(i),
    };
  },
);
export const brandImages = {
  hero: "/images/hero.webp",
  story: "/images/story.webp",
};
export const money = (n: number) => `¥${n.toFixed(n % 1 ? 2 : 0)}`;
export const deliveryFee = (subtotal: number) =>
  subtotal === 0 || subtotal >= 60 ? 0 : 5;
