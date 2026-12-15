export const minerals = [
  ["calcium", "Calcium", "mg"],
  ["iron", "Iron", "mg"],
  ["magnesium", "Magnesium", "mg"],
  ["potassium", "Potassium", "mg"],
  ["zinc", "Zinc", "mg"],
  ["sodium", "Sodium", "mg"],
] as const;
export type Mineral = (typeof minerals)[number][0];
export type Nutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  weight: number;
  minerals: Record<Mineral, number>;
};
// Illustrative recipe estimates per whole listed portion, not laboratory measurements.
// Order matches the seed catalogue. Energy is calculated consistently from macros.
const rows = [
  [32, 55, 23, 8, 450, 100, 3, 110, 1050, 2.5, 680],
  [40, 49, 14, 7, 450, 90, 3.5, 125, 1000, 3, 540],
  [35, 54, 16, 4, 430, 80, 3, 85, 700, 2, 610],
  [22, 58, 17, 10, 450, 300, 5, 150, 1100, 3, 650],
  [18, 31, 7, 4, 250, 240, 1, 45, 420, 1.4, 85],
  [17, 47, 12, 8, 300, 260, 3, 115, 650, 2.2, 100],
  [10, 30, 12, 9, 250, 250, 2, 100, 470, 1.4, 75],
  [18, 35, 23, 8, 230, 140, 3, 80, 650, 2, 440],
  [13, 1, 11, 0, 100, 55, 1.8, 12, 125, 1.3, 125],
  [2, 32, 1, 4, 250, 35, 0.6, 30, 430, 0.3, 5],
  [28, 40, 15, 5, 280, 130, 2.5, 65, 650, 2, 620],
  [9, 38, 4, 4, 350, 220, 0.8, 45, 600, 1, 90],
  [3, 32, 1, 5, 350, 70, 1.5, 55, 720, 0.5, 25],
  [16, 40, 5, 3, 350, 300, 0.7, 55, 650, 1.5, 120],
  [18, 65, 3, 22, 1000, 350, 6, 180, 2800, 3, 170],
  [30, 85, 22, 12, 650, 450, 5, 170, 1400, 4, 300],
];
export const catalogueNutrition: Nutrition[] = rows.map(
  ([
    protein,
    carbs,
    fat,
    fiber,
    weight,
    calcium,
    iron,
    magnesium,
    potassium,
    zinc,
    sodium,
  ]) => ({
    calories: 4 * protein + 4 * carbs + 9 * fat,
    protein,
    carbs,
    fat,
    fiber,
    weight,
    minerals: { calcium, iron, magnesium, potassium, zinc, sodium },
  }),
);
export const proteinCoefficients = {
  sedentary: 0.9,
  moderate: 1.3,
  active: 1.7,
  muscleGain: 1.9,
  weightLoss: 1.9,
};
export type Activity = "sedentary" | "moderate" | "active";
export type Goal = "maintain" | "muscleGain" | "weightLoss";
export type Inputs = {
  weight: number;
  height: number;
  age: number;
  sex: "male" | "female";
  activity: Activity;
  goal: Goal;
};
export function calculateNeeds(input: Inputs) {
  const { weight, height, age, sex, activity, goal } = input;
  const bmr =
    10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
  const activityFactor = { sedentary: 1.2, moderate: 1.55, active: 1.725 }[
    activity
  ];
  const goalFactor = { maintain: 1, muscleGain: 1.1, weightLoss: 0.85 }[goal];
  const tdee = bmr * activityFactor;
  const calories = tdee * goalFactor;
  const proteinFactor =
    goal === "maintain"
      ? proteinCoefficients[activity]
      : proteinCoefficients[goal];
  const protein = Math.round(weight * proteinFactor);
  const fat = (0.3 * calories) / 9;
  const carbs = (calories - 4 * protein - 9 * fat) / 4;
  return {
    bmr,
    tdee,
    calories,
    protein,
    fat,
    carbs,
    fiber: 0.014 * calories,
    bmi: weight / (height / 100) ** 2,
    activityFactor,
    goalFactor,
    proteinFactor,
    minerals: {
      calcium:
        age < 19
          ? 1300
          : age > 70 || (sex === "female" && age > 50)
            ? 1200
            : 1000,
      iron:
        age < 19
          ? sex === "male"
            ? 11
            : 15
          : sex === "female" && age <= 50
            ? 18
            : 8,
      magnesium:
        age < 19
          ? sex === "male"
            ? 410
            : 360
          : sex === "male"
            ? age >= 31
              ? 420
              : 400
            : age >= 31
              ? 320
              : 310,
      potassium:
        age < 19
          ? sex === "male"
            ? 3000
            : 2300
          : sex === "male"
            ? 3400
            : 2600,
      zinc: sex === "male" ? 11 : age < 19 ? 9 : 8,
      sodium: 2300,
    },
  };
}
