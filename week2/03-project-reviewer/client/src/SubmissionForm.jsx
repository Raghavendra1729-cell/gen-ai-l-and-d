import { useState } from "react";
import { api } from "@week2/shared/api";

export default function SubmissionForm({ rubrics, onSaved }) {
  const [form, setForm] = useState({
    rubricId: rubrics[0]?._id ?? "",
    projectName: "",
    summary: "",
    codeExcerpt: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/submissions", { method: "POST", body: form });
      await onSaved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (rubrics.length === 0) return <p>Save a rubric first.</p>;

  return (
    <section>
      <h2>New submission</h2>
      <p className="meta">Use made-up data only, no real student records.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <form onSubmit={save}>
        <label>
          Rubric
          <select name="rubricId" value={form.rubricId} onChange={setField} required>
            {rubrics.map((rubric) => (
              <option key={rubric._id} value={rubric._id}>{rubric.title}</option>
            ))}
          </select>
        </label>
        <label>
          Project name
          <input name="projectName" value={form.projectName} onChange={setField} required maxLength={150} />
        </label>
        <label>
          Summary
          <textarea name="summary" value={form.summary} onChange={setField} required maxLength={5000} />
        </label>
        <label>
          Code excerpt (optional)
          <textarea name="codeExcerpt" value={form.codeExcerpt} onChange={setField} maxLength={20000} rows={8} style={{ fontFamily: "ui-monospace, monospace" }} />
        </label>
        <button className="primary" disabled={busy}>{busy ? "Saving..." : "Save submission"}</button>
      </form>
    </section>
  );
}
