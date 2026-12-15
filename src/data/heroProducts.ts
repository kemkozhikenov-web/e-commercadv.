export type Ingredient = {
  id: string;
  name: string;
  image: string;
  origin: [number, number];
  destination: [number, number];
  width: number;
  rotation: number;
  depth: number;
  delay: number;
  period: number;
  phase: number;
  amplitude: number;
  hover: number;
  initialScale: number;
  expandedScale: number;
  initialRotation: number;
};

export type HeroProduct = {
  id: string;
  name: string;
  category: string;
  description: string;
  theme: "olive" | "rose";
  image: string;
  detailImage: string;
  imageSize: [number, number];
  base: string;
  link?: string;
  width: number;
  ingredients: Ingredient[];
};

type Layer = [
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  rotation: number,
];
function layers(folder: string, items: Layer[]): Ingredient[] {
  return items.map(([id, name, x, y, width, rotation], index) => ({
    id,
    name,
    width,
    rotation,
    image: `/images/hero/${folder}/${id}.webp`,
    origin: [44 + (index % 4) * 4, 60 + (index % 3) * 2],
    destination: [x, y],
    depth: 2 + (index % 4),
    delay: index * 0.027,
    period: 3.4 + index * 0.29,
    phase: index * 0.83,
    amplitude: 3 + (index % 6),
    hover: 5 + (index % 4),
    initialScale: 0.35,
    expandedScale: 1,
    initialRotation: 0,
  }));
}

export const heroProducts: HeroProduct[] = [
  {
    id: "salmon-bowl",
    name: "Salmon Poke Bowl",
    category: "Bowls",
    description:
      "Silky salmon, creamy avocado and crisp vegetables with a glossy poke dressing.",
    theme: "olive",
    image: "/images/hero/salmon-bowl/assembled-small.webp",
    detailImage: "/images/hero/salmon-bowl/assembled-detail.webp",
    imageSize: [868, 661],
    base: "/images/hero/salmon-bowl/base.webp",
    link: "/product/salmon-bowl",
    width: 79,
    ingredients: layers("salmon-bowl", [
      ["avocado", "Avocado", 29, 29, 23, -12],
      ["salmon", "Salmon", 53, 40, 30, -9],
      ["rice", "Sushi rice", 53, 56, 20, 2],
      ["edamame", "Edamame", 76, 53, 15, 8],
      ["mango", "Mango", 77, 35, 19, 6],
      ["carrots", "Carrots", 64, 22, 20, -12],
      ["cucumber-radish", "Cucumber & radish", 40, 15, 25, -10],
      ["sauce", "Poke dressing", 29, 50, 18, -16],
      ["sesame", "Sesame", 51, 24, 13, -12],
    ]),
  },
  {
    id: "strawberry-matcha",
    name: "Strawberry Matcha Latte",
    category: "Drinks",
    description:
      "A featured concept with strawberry compote, chilled milk and earthy matcha over ice.",
    theme: "rose",
    image: "/images/hero/strawberry-matcha/assembled-small.webp",
    detailImage: "/images/hero/strawberry-matcha/assembled-detail.webp",
    imageSize: [504, 693],
    base: "/images/hero/strawberry-matcha/base.webp",
    width: 43,
    ingredients: layers("strawberry-matcha", [
      ["strawberries", "Fresh strawberries", 29, 43, 23, -11],
      ["strawberry-splash", "Strawberry compote", 55, 61, 31, 0],
      ["matcha", "Matcha powder", 59, 17, 29, 2],
      ["ice", "Ice", 73, 33, 21, 7],
      ["milk-splash", "Milk", 53, 42, 36, -9],
      ["leaves", "Tea leaves", 28, 23, 18, -5],
      ["droplets", "Suspended droplets", 78, 55, 14, 12],
    ]),
  },
];
