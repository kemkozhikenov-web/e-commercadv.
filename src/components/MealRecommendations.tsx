import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { recommendMeals } from "../nutrition/recommend";
import { calculateNeeds, type Nutrition } from "../nutrition/model";
import { useCart } from "../cart";
import { money } from "../data";

export function MealRecommendations({
  targets,
  consumed,
  stale,
}: {
  targets: ReturnType<typeof calculateNeeds>;
  consumed: Omit<Nutrition, "weight">;
  stale: boolean;
}) {
  const { add } = useCart();
  const choices = recommendMeals(targets, consumed);
  return (
    <section className="meal-recommendations" aria-label="Meal suggestions">
      <p className="eyebrow">Make your next meal count</p>
      <h2>Food that fits your day.</h2>
      <p>
        Options ranked against your remaining protein, carbs, fat, fiber and
        five mineral reference values. Each option fits your remaining energy
        estimate and sodium allowance.
      </p>
      {stale ? (
        <p className="nutrition-caution" role="status">
          Recalculate your updated details to refresh suggestions.
        </p>
      ) : (
        <>
          <div className="meal-recommendation-grid">
            {choices.map(({ items, nutrition }, index) => (
              <article
                className="meal-recommendation"
                key={items.map((p) => p.id).join("-")}
              >
                <span className="meal-fit-label">
                  {index === 0
                    ? "Closest fit in this sample menu"
                    : "Alternative menu fit"}{" "}
                  · {items.length === 2 ? "meal + drink" : "one portion"}
                </span>
                <div className="meal-recommendation-products">
                  {items.map((p) => (
                    <Link key={p.id} to={"/product/" + p.slug}>
                      <img src={p.image} alt={p.name} loading="lazy" />
                      <span>
                        {p.name} <ArrowUpRight size={13} />
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="meal-fit-numbers">
                  <span>≈ {nutrition.calories} kcal</span>
                  <span>{nutrition.protein} g protein</span>
                  <span>{nutrition.fiber} g fiber</span>
                </div>
                <p>
                  Provides{" "}
                  {Math.round(
                    (Math.min(
                      nutrition.protein,
                      Math.max(0, targets.protein - consumed.protein),
                    ) /
                      targets.protein) *
                      100,
                  )}
                  % of your daily protein estimate toward the remaining gap.
                  Contains {nutrition.sodium} mg sodium.
                </p>
                <button
                  type="button"
                  className="button"
                  onClick={() => items.forEach((p) => add(p.id))}
                >
                  Add option to bag ·{" "}
                  {money(items.reduce((sum, p) => sum + p.price, 0))}{" "}
                  <Plus size={16} />
                </button>
              </article>
            ))}
          </div>
          {!choices.length && (
            <p className="nutrition-caution">
              No full meal or meal-and-drink option in this sample menu fits
              your remaining energy and sodium allowance. Review your log and
              individual needs.
            </p>
          )}
        </>
      )}
      <details className="meal-ranking">
        <summary>Why these options?</summary>
        <p>
          Ranking weights protein ×3, fiber ×2, carbs ×1 and fat ×1, based on
          the fraction of each daily estimate still remaining. It adds average
          coverage of calcium, iron, magnesium, potassium and zinc, and
          penalises macro amounts above the remaining estimate. Scores compare
          sample menu options, with one whole portion per item.
        </p>
        <p>
          Nutrition is illustrative and approximate. Suggestions are not a
          complete daily diet or evidence of a deficiency. Review ingredients
          and allergens before ordering. Logging food and adding food to the bag
          are separate actions.
        </p>
      </details>
    </section>
  );
}
