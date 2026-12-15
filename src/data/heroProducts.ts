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
  tint: string;
  image: string;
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
    tint: "#f1e8da",
    image: "/images/hero/salmon-bowl/assembled.webp",
    base: "/images/hero/salmon-bowl/base.webp",
    link: "/product/salmon-bowl",
    width: 86,
    ingredients: layers("salmon-bowl", [
      ["avocado", "Avocado", 22, 35, 27, -12],
      ["salmon", "Salmon", 49, 43, 37, -8],
      ["rice", "Sushi rice", 48, 61, 27, 2],
      ["edamame", "Edamame", 78, 53, 20, 8],
      ["mango", "Mango", 79, 31, 23, 6],
      ["carrots", "Carrots", 63, 22, 26, -12],
      ["cucumber-radish", "Cucumber & radish", 38, 18, 32, -10],
      ["sauce", "Poke dressing", 27, 52, 18, -16],
      ["sesame", "Sesame", 55, 31, 14, -12],
    ]),
  },
  {
    id: "strawberry-matcha",
    name: "Strawberry Matcha Latte",
    category: "Drinks",
    description:
      "A featured concept with strawberry compote, chilled milk and earthy matcha over ice.",
    tint: "#e8ecdf",
    image: "/images/hero/strawberry-matcha/assembled.webp",
    base: "/images/hero/strawberry-matcha/base.webp",
    width: 47,
    ingredients: layers("strawberry-matcha", [
      ["strawberries", "Fresh strawberries", 37, 52, 26, -11],
      ["strawberry-splash", "Strawberry compote", 53, 63, 38, 0],
      ["matcha", "Matcha powder", 60, 17, 34, 2],
      ["ice", "Ice", 67, 40, 24, 7],
      ["milk-splash", "Milk", 47, 36, 43, -9],
      ["leaves", "Tea leaves", 24, 25, 23, -5],
      ["droplets", "Suspended droplets", 78, 55, 14, 12],
    ]),
  },
];
