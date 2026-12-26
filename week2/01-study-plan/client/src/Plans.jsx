import { useRef, useState } from "react";
import { api } from "@week2/shared/api";

export default function Plans({ goals, plans, reload }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // which goal is selected right now, to drop a preview that arrives after a change
  const selectedGoal = useRef("");

  function selectGoal(id) {
    selectedGoal.current = id;
    setGoalId(id);
    setPreview(null);
    setDraft("");
    setError("");
    setNotice("");
  }

  async function createPreview() {
    setBusy("preview");
    setError("");
    setNotice("");
    try {
      const result = await api("/plans/preview", { method: "POST", body: { goalId } });
      if (selectedGoal.current !== result.goalId) return;
      setPreview(result);
      setDraft(result.generatedPlan);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function confirm() {
    setBusy("confirm");
    setError("");
    try {
      const { goalVersion, previewId, days } = preview;
      await api("/plans/confirm", {
        method: "POST",
        body: { goalId, goalVersion, previewId, days, generatedPlan: draft },
      });
      setPreview(null);
      setDraft("");
      setNotice("Plan saved.");
      await reload();
    } catch (err) {
      setError(err.message);
      // the preview is stale or already saved, so it must not be confirmed again
      if (err.status === 409) setPreview(null);
    } finally {
      setBusy("");
    }
  }

  async function remove(id) {
    try {
      await api(`/plans/${id}`, { method: "DELETE" });
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <section>
        <h2>AI plan</h2>
        <label>
          Study goal
          <select value={goalId} onChange={(event) => selectGoal(event.target.value)}>
            <option value="">Select a goal</option>
            {goals.map((goal) => (
              <option key={goal._id} value={goal._id}>{goal.subject}</option>
            ))}
          </select>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
        <button className="primary" disabled={!goalId || busy !== ""} onClick={createPreview}>
          {busy === "preview" ? "Writing your plan..." : preview ? "Regenerate" : "Preview plan"}
        </button>

        {preview && (
          <div style={{ marginTop: 16 }}>
            <p className="meta">
              {preview.days} days, {preview.availableHours} hours in total. Not saved yet, you can edit it first.
            </p>
            <label>
              Plan draft
              <textarea rows={18} value={draft} onChange={(event) => setDraft(event.target.value)} />
            </label>
            <div className="actions">
              <button className="primary" disabled={busy !== "" || !draft.trim()} onClick={confirm}>
                {busy === "confirm" ? "Saving..." : "Save this plan"}
              </button>
              <button disabled={busy !== ""} onClick={() => setPreview(null)}>Discard</button>
            </div>
          </div>
        )}
      </section>

      <h2>Saved plans</h2>
      {plans.length === 0 && <p>No saved plans yet.</p>}
      {plans.map((plan) => (
        <article className="card" key={plan._id}>
          <h3>{plan.title}</h3>
          <p className="meta">Saved {new Date(plan.createdAt).toLocaleString()}</p>
          <details>
            <summary>Show plan</summary>
            <div className="output">{plan.generatedPlan}</div>
          </details>
          <div className="actions" style={{ marginTop: 10 }}>
            <button onClick={() => remove(plan._id)}>Delete</button>
          </div>
        </article>
      ))}
    </>
  );
}
