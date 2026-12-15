import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Minus, Plus, Sprout } from "lucide-react";
import { MealRecommendations } from "../components/MealRecommendations";
import { CountUp } from "../components/CountUp";
import { products } from "../data";
import { calculateNeeds, minerals, type Inputs } from "../nutrition/model";

const initial: Inputs = {
  weight: 70,
  height: 175,
  age: 22,
  sex: "male",
  activity: "moderate",
  goal: "maintain",
};

export default function NutritionPage() {
  const [input, setInput] = useState(initial);
  const [result, setResult] = useState<ReturnType<
    typeof calculateNeeds
  > | null>(null);
  const [needsCalculation, setNeedsCalculation] = useState(false);
  const [error, setError] = useState("");
  const [food, setFood] = useState(products[0].id);
  const [log, setLog] = useState<Record<string, number>>({});
  const totals = products.reduce(
    (sum, p) => {
      const amount = log[p.id] || 0;
      const n = p.nutrition;
      sum.calories += n.calories * amount;
      sum.protein += n.protein * amount;
      sum.carbs += n.carbs * amount;
      sum.fat += n.fat * amount;
      sum.fiber += n.fiber * amount;
      for (const [id] of minerals) sum.minerals[id] += n.minerals[id] * amount;
      return sum;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      minerals: {
        calcium: 0,
        iron: 0,
        magnesium: 0,
        potassium: 0,
        zinc: 0,
        sodium: 0,
      },
    },
  );
  function update(patch: Partial<Inputs>) {
    setInput((current) => ({ ...current, ...patch }));
    if (result) setNeedsCalculation(true);
    setError("");
  }
  function calculate(event: FormEvent) {
    event.preventDefault();
    if (
      !Number.isFinite(input.weight) ||
      input.weight < 30 ||
      input.weight > 250 ||
      !Number.isFinite(input.height) ||
      input.height < 120 ||
      input.height > 230 ||
      !Number.isInteger(input.age) ||
      input.age < 17 ||
      input.age > 100
    ) {
      setError(
        "Enter a weight of 30–250 kg, height of 120–230 cm and a whole-number age of 17–100.",
      );
      return;
    }
    const next = calculateNeeds(input);
    if (next.bmr <= 0 || next.carbs <= 0) {
      setError(
        "These inputs give incompatible energy and macro estimates. Check your details and discuss individual targets with a dietitian.",
      );
      return;
    }
    setResult(next);
    setNeedsCalculation(false);
  }
  function change(id: string, delta: number) {
    setLog((current) => ({
      ...current,
      [id]: Math.max(0, Math.min(20, (current[id] || 0) + delta)),
    }));
  }
  const macroRows = result
    ? ([
        ["Energy", result.calories, totals.calories, "kcal"],
        ["Protein", result.protein, totals.protein, "g"],
        ["Carbohydrates", result.carbs, totals.carbs, "g"],
        ["Fat", result.fat, totals.fat, "g"],
        ["Fiber", result.fiber, totals.fiber, "g"],
      ] as const)
    : [];

  return (
    <div className="wrap nutrition-page">
      <div className="nutrition-intro">
        <p className="eyebrow">A little knowledge. Better everyday choices.</p>
        <h1>
          Find your
          <br />
          everyday balance.
        </h1>
        <p>
          Estimate your daily energy, protein and mineral needs.
          <br />
          Then see how your favourite UniFest meals fit in.
        </p>
      </div>
      <div className="nutrition-layout">
        <form className="nutrition-form" onSubmit={calculate} noValidate>
          <div className="nutrition-section-title">
            <Sprout size={23} />
            <h2>Start with you.</h2>
          </div>
          <p>
            Estimates for ages 17–100. Your entries stay in this page and clear
            when you leave.
          </p>
          <div className="form-grid">
            {(
              [
                ["weight", "Weight", "kg"],
                ["height", "Height", "cm"],
                ["age", "Age", "years"],
              ] as const
            ).map(([key, label, unit]) => (
              <label className="field" key={key}>
                {label} ({unit})
                <input
                  required
                  type="number"
                  step={key === "age" ? 1 : "any"}
                  min={key === "weight" ? 30 : key === "height" ? 120 : 17}
                  max={key === "weight" ? 250 : key === "height" ? 230 : 100}
                  value={Number.isNaN(input[key]) ? "" : input[key]}
                  onChange={(e) =>
                    update({
                      [key]:
                        e.target.value === "" ? NaN : Number(e.target.value),
                    })
                  }
                />
              </label>
            ))}
            <label className="field">
              Sex used for the formula
              <select
                value={input.sex}
                onChange={(e) =>
                  update({ sex: e.target.value as Inputs["sex"] })
                }
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label className="field full">
              Activity level
              <select
                value={input.activity}
                onChange={(e) =>
                  update({ activity: e.target.value as Inputs["activity"] })
                }
              >
                <option value="sedentary">Sedentary · mostly sitting</option>
                <option value="moderate">Moderate · regular exercise</option>
                <option value="active">
                  Active · frequent intense exercise
                </option>
              </select>
            </label>
            <label className="field full">
              Your goal
              <select
                value={input.goal}
                onChange={(e) =>
                  update({ goal: e.target.value as Inputs["goal"] })
                }
              >
                <option value="maintain">Maintain weight</option>
                <option value="muscleGain">Muscle gain</option>
                <option value="weightLoss">Weight loss</option>
              </select>
            </label>
          </div>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button className="button" type="submit">
            Calculate my estimates <ArrowRight size={17} />
          </button>
          <p className="nutrition-caution">
            General education. For ages 17–18, growth can change energy needs;
            use these estimates with a qualified nutrition professional.
            Pregnancy, breastfeeding, medical conditions and individual needs
            require professional guidance. BMI is a screening measure and does
            not measure body composition.
          </p>
        </form>
        <section className="nutrition-results" aria-label="Daily estimates">
          {result ? (
            <>
              <p className="eyebrow">Your daily estimates</p>
              <p className="nutrition-recalculate" role="status">
                {needsCalculation
                  ? "Showing your previous estimates. Recalculate to update them."
                  : ""}
              </p>
              <div className="energy-result">
                <strong>
                  <CountUp value={result.calories} format="grouped" from={0} />
                </strong>
                <span>kcal / day</span>
              </div>
              <div className="nutrition-metrics">
                <div>
                  <strong>
                    <CountUp value={result.protein} from={0} />
                    <small> g</small>
                  </strong>
                  <span>Protein</span>
                </div>
                <div>
                  <strong>
                    <CountUp value={result.carbs} from={0} />
                    <small> g</small>
                  </strong>
                  <span>Carbs</span>
                </div>
                <div>
                  <strong>
                    <CountUp value={result.fat} from={0} />
                    <small> g</small>
                  </strong>
                  <span>Fat</span>
                </div>
                <div>
                  <strong>
                    <CountUp value={result.fiber} from={0} />
                    <small> g</small>
                  </strong>
                  <span>Fiber</span>
                </div>
              </div>
              <div className="nutrition-baseline">
                <span>
                  BMR{" "}
                  <strong>
                    <CountUp value={result.bmr} /> kcal
                  </strong>
                </span>
                <span>
                  TDEE{" "}
                  <strong>
                    <CountUp value={result.tdee} /> kcal
                  </strong>
                </span>
                <span>
                  BMI{" "}
                  <strong>
                    <CountUp value={result.bmi} format="decimal" />
                  </strong>
                </span>
              </div>
              <p>
                {result.proteinFactor} g protein per kg · Activity ×
                {result.activityFactor} · Goal ×{result.goalFactor}
              </p>
              {result.calories < 1200 && (
                <p className="nutrition-caution">
                  This calculation gives a low energy estimate. Seek
                  personalised advice before using it as an eating target.
                </p>
              )}
            </>
          ) : (
            <div className="nutrition-placeholder">
              <Sprout size={38} strokeWidth={1} />
              <h2>
                A clearer picture
                <br />
                of your day.
              </h2>
              <p>Enter your details and calculate to see your estimates.</p>
            </div>
          )}
        </section>
      </div>
      {result && (
        <MealRecommendations
          targets={result}
          consumed={totals}
          stale={needsCalculation}
        />
      )}
      <section className="nutrition-log">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Your food, in perspective</p>
            <h2>Your daily food log</h2>
            <p>
              Add whole portions you have eaten to compare with your estimates.
            </p>
          </div>
          <Link to="/#shop" className="text-link">
            Explore meals <ArrowRight size={16} />
          </Link>
        </div>
        <div className="nutrition-log-controls">
          <label className="field">
            Choose a UniFest product
            <select value={food} onChange={(e) => setFood(e.target.value)}>
              {products.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name} · ≈ {p.nutrition.calories} kcal
                </option>
              ))}
            </select>
          </label>
          <button className="button" onClick={() => change(food, 1)}>
            Log one portion <Plus size={16} />
          </button>
        </div>
        <p className="demo-note">
          Food log entries represent what you record as eaten. Each portion uses
          illustrative recipe estimates. The shopping bag is separate.
        </p>
        {products
          .filter((p) => log[p.id] > 0)
          .map((p) => (
            <div className="nutrition-log-item" key={p.id}>
              <img src={p.image} alt="" />
              <div>
                <Link to={"/product/" + p.slug}>{p.name}</Link>
                <p>
                  {p.portion} · ≈ {p.nutrition.calories} kcal per portion
                </p>
              </div>
              <div className="quantity">
                <button
                  aria-label={"Remove one " + p.name}
                  onClick={() => change(p.id, -1)}
                >
                  <Minus size={14} />
                </button>
                <span>{log[p.id]}</span>
                <button
                  disabled={log[p.id] >= 20}
                  aria-label={"Log another " + p.name}
                  onClick={() => change(p.id, 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          ))}
        {!Object.values(log).some(Boolean) && (
          <p className="nutrition-empty">
            Your log is ready for your first meal.
          </p>
        )}
        {Object.values(log).some(Boolean) && (
          <button className="text-link" onClick={() => setLog({})}>
            Clear food log
          </button>
        )}
        <p className="nutrition-log-total">
          Logged energy{" "}
          <strong>
            <CountUp value={totals.calories} /> kcal
          </strong>{" "}
          · <CountUp value={totals.protein} format="decimal" /> g protein
        </p>
        {result && (
          <>
            <div className="nutrition-table-wrap">
              <table>
                <caption>Daily macro comparison · approximate</caption>
                <thead>
                  <tr>
                    <th>Nutrient</th>
                    <th>Daily estimate</th>
                    <th>Logged</th>
                    <th>Daily intake</th>
                    <th>Remaining / over</th>
                  </tr>
                </thead>
                <tbody>
                  {macroRows.map(([label, target, consumed, unit]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>
                        <CountUp value={target} format="decimal" /> {unit}
                      </td>
                      <td>
                        <CountUp value={consumed} format="decimal" /> {unit}
                      </td>
                      <td>
                        <progress
                          max={100}
                          value={Math.min(100, (consumed / target) * 100)}
                        />
                        <CountUp value={(consumed / target) * 100} />%
                      </td>
                      <td>
                        <CountUp
                          value={Math.abs(target - consumed)}
                          format="decimal"
                        />{" "}
                        {unit}
                        {consumed > target ? " over" : " remaining"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="section-heading mineral-heading">
              <div>
                <h2>Your mineral reference</h2>
                <p>
                  Reference intakes vary with age and sex. Sodium is an upper
                  limit.
                </p>
              </div>
            </div>
            <div className="mineral-reference">
              {minerals.map(([id, label, unit]) => (
                <div key={id}>
                  <span>
                    {label}
                    {id === "sodium" ? " · limit" : ""}
                  </span>
                  <strong>
                    <CountUp value={result.minerals[id]} format="grouped" />{" "}
                    <small>{unit}/day</small>
                  </strong>
                  <p>
                    <CountUp value={totals.minerals[id]} format="decimal" />{" "}
                    {unit} logged ·{" "}
                    <CountUp
                      value={(totals.minerals[id] / result.minerals[id]) * 100}
                    />
                    %
                  </p>
                  <p>
                    <CountUp
                      value={Math.abs(
                        result.minerals[id] - totals.minerals[id],
                      )}
                      format="decimal"
                    />{" "}
                    {unit}{" "}
                    {totals.minerals[id] > result.minerals[id]
                      ? "over"
                      : "remaining"}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      <details className="nutrition-method">
        <summary>How the estimates work</summary>
        <p>
          Energy uses the Mifflin–St Jeor formula. BMR = 10 × weight (kg) + 6.25
          × height (cm) − 5 × age + 5 for male or −161 for female. TDEE = BMR ×
          activity factor (1.2, 1.55 or 1.725). Energy = TDEE × goal factor (1
          for maintenance, 1.10 for gain, 0.85 for loss). Goal factors are
          illustrative assumptions. The energy equation was developed for
          adults; results for ages 17–18 are approximate educational estimates.
        </p>
        <p>
          Protein = rounded weight × 0.9, 1.3 or 1.7 g/kg for sedentary,
          moderate or active maintenance, and ×1.9 for either gain or loss,
          following this project's requested coefficients. Fat = 30% of energy ÷
          9. Carbohydrate = (energy − 4 × protein − 9 × fat) ÷ 4. Fiber = energy
          × 0.014. BMI = weight ÷ height in metres squared.
        </p>
        <p>
          Logged energy = 4 × protein + 4 × carbohydrate + 9 × fat. Percentage =
          logged ÷ daily estimate × 100. Remaining = estimate − logged. Negative
          balances are shown as “over”. Minerals use age-specific reference
          values rather than a body-weight multiplier. These estimates do not
          establish a deficiency or a supplement dose.
        </p>
        <p>
          Mineral references use US NIH/National Academies RDA or AI values.
          They are general reference values for this English-language prototype,
          not China-specific personalised recommendations.
        </p>
        <div className="nutrition-sources">
          <a
            href="https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx"
            target="_blank"
            rel="noreferrer"
          >
            NIH dietary reference intakes ↗
          </a>
          <a
            href="https://ods.od.nih.gov/factsheets/list-all/"
            target="_blank"
            rel="noreferrer"
          >
            NIH mineral fact sheets ↗
          </a>
          <a
            href="https://pubmed.ncbi.nlm.nih.gov/2305711/"
            target="_blank"
            rel="noreferrer"
          >
            Mifflin–St Jeor equation ↗
          </a>
        </div>
      </details>
    </div>
  );
}
