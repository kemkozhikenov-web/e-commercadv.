import { products, type Product } from "../data";
import { type Nutrition, calculateNeeds } from "./model";

type Targets = ReturnType<typeof calculateNeeds>;
export function recommendMeals(
  targets: Targets,
  consumed: Omit<Nutrition, "weight">,
) {
  const energyLeft = Math.max(0, targets.calories - consumed.calories);
  const sodiumLeft = Math.max(
    0,
    targets.minerals.sodium - consumed.minerals.sodium,
  );
  const keys = ["protein", "carbs", "fat", "fiber"] as const;
  const remaining = Object.fromEntries(
    keys.map((key) => [key, Math.max(0, targets[key] - consumed[key])]),
  ) as Record<(typeof keys)[number], number>;
  const mineralKeys = [
    "calcium",
    "iron",
    "magnesium",
    "potassium",
    "zinc",
  ] as const;
  const meals = products.filter(
    (p) => p.available && ["Bowls", "Breakfast", "Snacks"].includes(p.category),
  );
  const drinks = products.filter(
    (p) => p.available && p.category === "Smoothies",
  );
  const candidates: Product[][] = meals.flatMap((meal) => [
    [meal],
    ...drinks.map((drink) => [meal, drink]),
  ]);
  return candidates
    .map((items) => {
      const nutrition = items.reduce(
        (sum, p) => {
          const n = p.nutrition;
          sum.calories += n.calories;
          sum.sodium += n.minerals.sodium;
          for (const key of keys) sum[key] += n[key];
          for (const key of mineralKeys) sum[key] += n.minerals[key];
          return sum;
        },
        {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sodium: 0,
          calcium: 0,
          iron: 0,
          magnesium: 0,
          potassium: 0,
          zinc: 0,
        },
      );
      // Rank options by the fraction of the remaining daily gap filled.
      // Macro overshoot is penalised. Energy and sodium are hard eligibility limits.
      const weights = { protein: 3, carbs: 1, fat: 1, fiber: 2 };
      const macroScore = keys.reduce((score, key) => {
        const gap = remaining[key];
        const coverage = Math.min(nutrition[key], gap) / targets[key];
        const excess = Math.max(0, nutrition[key] - gap) / targets[key];
        return score + weights[key] * coverage - 2 * excess;
      }, 0);
      const mineralScore =
        mineralKeys.reduce(
          (score, key) =>
            score +
            Math.min(
              nutrition[key],
              Math.max(0, targets.minerals[key] - consumed.minerals[key]),
            ) /
              targets.minerals[key],
          0,
        ) / mineralKeys.length;
      return { items, nutrition, score: macroScore + mineralScore };
    })
    .filter(
      (option) =>
        option.nutrition.calories <= energyLeft &&
        option.nutrition.sodium <= sodiumLeft,
    )
    .sort(
      (a, b) =>
        b.score - a.score || a.nutrition.calories - b.nutrition.calories,
    )
    .filter(
      (option, index, all) =>
        all.findIndex((other) => other.items[0].id === option.items[0].id) ===
        index,
    )
    .slice(0, 2);
}
