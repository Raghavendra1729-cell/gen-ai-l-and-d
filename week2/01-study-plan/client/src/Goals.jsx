import { useState } from "react";
import { api } from "@week2/shared/api";

const emptyForm = {
  subject: "",
  topics: "",
  deadline: "",
  hoursPerDay: "1.5",
  proficiency: "Beginner",
};

export default function Goals({ goals, reload }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function stopEditing() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function save(event) {
    event.preventDefault();
    const body = {
      ...form,
      topics: form.topics.split(",").map((topic) => topic.trim()).filter(Boolean),
      hoursPerDay: Number(form.hoursPerDay),
    };
    run(async () => {
      await api(editingId ? `/goals/${editingId}` : "/goals", {
        method: editingId ? "PUT" : "POST",
        body,
      });
      stopEditing();
    });
  }

  function startEditing(goal) {
    setEditingId(goal._id);
    setForm({
      subject: goal.subject,
      topics: goal.topics.join(", "),
      deadline: goal.deadline.slice(0, 10),
      hoursPerDay: String(goal.hoursPerDay),
      proficiency: goal.proficiency,
    });
  }

  return (
    <>
      <section>
        <h2>{editingId ? "Edit goal" : "New goal"}</h2>
        {error && <p className="error" role="alert">{error}</p>}
        <form onSubmit={save}>
          <div className="row">
            <label>
              Subject
              <input name="subject" value={form.subject} onChange={setField} required maxLength={120} />
            </label>
            <label>
              Topics (comma separated)
              <input name="topics" value={form.topics} onChange={setField} required />
            </label>
            <label>
              Deadline
              <input name="deadline" type="date" value={form.deadline} onChange={setField} required />
            </label>
            <label>
              Hours per day
              <input name="hoursPerDay" type="number" min="0.5" max="24" step="0.5" value={form.hoursPerDay} onChange={setField} required />
            </label>
            <label>
              Proficiency
              <select name="proficiency" value={form.proficiency} onChange={setField}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
          </div>
          <div className="actions">
            <button className="primary" disabled={busy}>{editingId ? "Save changes" : "Add goal"}</button>
            {editingId && <button type="button" onClick={stopEditing}>Cancel</button>}
          </div>
        </form>
      </section>

      {goals.length === 0 && <p>No goals yet. Add your first one above.</p>}
      {goals.map((goal) => (
        <article className="card" key={goal._id}>
          <h3>{goal.subject}</h3>
          <p>{goal.topics.join(", ")}</p>
          <p className="meta">
            Due {goal.deadline.slice(0, 10)}, {goal.hoursPerDay} hours a day, {goal.proficiency}
          </p>
          <div className="actions">
            <button disabled={busy} onClick={() => startEditing(goal)}>Edit</button>
            <button disabled={busy} onClick={() => run(() => api(`/goals/${goal._id}`, { method: "DELETE" }))}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </>
  );
}
