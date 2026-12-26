import { useState } from "react";
import { api } from "@week2/shared/api";

const starterCriteria = [
  { name: "Functionality", description: "The required features work as described." },
  { name: "Validation", description: "Bad input is checked and rejected with a clear message." },
  { name: "Error handling", description: "Failures are caught and do not crash the app." },
  { name: "Code organization", description: "Files and functions have one clear job." },
];

export default function RubricForm({ onSaved }) {
  const [title, setTitle] = useState("");
  const [assignmentInstructions, setInstructions] = useState("");
  const [criteria, setCriteria] = useState(starterCriteria);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setCriterion = (index, field, value) =>
    setCriteria(criteria.map((item, i) => (i === index ? { ...item, [field]: value } : item)));

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/rubrics", { method: "POST", body: { title, assignmentInstructions, criteria } });
      await onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>New rubric</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={save}>
        <label>
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={150} />
        </label>
        <label>
          Assignment instructions
          <textarea value={assignmentInstructions} onChange={(event) => setInstructions(event.target.value)} required maxLength={5000} />
        </label>
        {criteria.map((criterion, index) => (
          <div className="row" key={index}>
            <label>
              Criterion {index + 1}
              <input value={criterion.name} onChange={(event) => setCriterion(index, "name", event.target.value)} required maxLength={100} />
            </label>
            <label>
              Description
              <input value={criterion.description} onChange={(event) => setCriterion(index, "description", event.target.value)} required maxLength={500} />
            </label>
          </div>
        ))}
        <div className="actions">
          <button type="button" disabled={criteria.length >= 12} onClick={() => setCriteria([...criteria, { name: "", description: "" }])}>
            Add criterion
          </button>
          <button type="button" disabled={criteria.length === 1} onClick={() => setCriteria(criteria.slice(0, -1))}>
            Remove last
          </button>
          <button className="primary" disabled={busy}>{busy ? "Saving..." : "Save rubric"}</button>
        </div>
      </form>
    </section>
  );
}
