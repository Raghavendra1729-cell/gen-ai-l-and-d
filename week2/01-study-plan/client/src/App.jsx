import { useCallback, useEffect, useState } from "react";
import { api } from "@week2/shared/api";
import Goals from "./Goals.jsx";
import Plans from "./Plans.jsx";

export default function App() {
  const [page, setPage] = useState("Goals");
  const [goals, setGoals] = useState([]);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [goalList, planList] = await Promise.all([api("/goals"), api("/plans")]);
      setGoals(goalList);
      setPlans(planList);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <main>
      <h1>StudyPilot</h1>
      <p className="intro">Save a study goal, preview an AI plan, and keep it only if you like it.</p>
      <nav>
        {["Goals", "Plans"].map((name) => (
          <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>
            {name}
          </button>
        ))}
      </nav>
      {error && (
        <p className="error" role="alert">
          {error} <button onClick={reload}>Retry</button>
        </p>
      )}
      {page === "Goals" ? (
        <Goals goals={goals} reload={reload} />
      ) : (
        <Plans goals={goals} plans={plans} reload={reload} />
      )}
    </main>
  );
}
