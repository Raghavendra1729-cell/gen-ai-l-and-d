import { useState } from "react";
import { api } from "@week2/shared/api";

const emptyForm = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, reload }) {
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const topics = form.topics.split(",").map((topic) => topic.trim()).filter(Boolean);
      await api("/profiles", { method: "POST", body: { ...form, topics } });
      setForm(emptyForm);
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section>
        <h2>New profile</h2>
        {error && <p className="error" role="alert">{error}</p>}
        <form onSubmit={save}>
          <div className="row">
            <label>
              Role
              <input name="role" value={form.role} onChange={setField} required maxLength={120} placeholder="Frontend Developer" />
            </label>
            <label>
              Experience level
              <select name="experienceLevel" value={form.experienceLevel} onChange={setField}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>
              Topics (comma separated)
              <input name="topics" value={form.topics} onChange={setField} required placeholder="JavaScript, React, browser APIs" />
            </label>
          </div>
          <button className="primary" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
        </form>
      </section>
      {profiles.length === 0 && <p>No profiles yet.</p>}
      {profiles.map((profile) => (
        <article className="card" key={profile._id}>
          <h3>{profile.role}</h3>
          <p className="meta">{profile.experienceLevel}</p>
          <p style={{ margin: 0 }}>{profile.topics.join(", ")}</p>
        </article>
      ))}
    </>
  );
}
