import { useEffect, useState } from "react";
import { api } from "@week2/shared/api";

export default function Practice({ profileId }) {
  const [sets, setSets] = useState([]);
  const [count, setCount] = useState("5");
  const [form, setForm] = useState({ question: "", answer: "", rubric: "conceptual" });
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api(`/profiles/${profileId}/practice`)
      .then((list) => active && setSets(list))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [profileId]);

  const setField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function run(name, action) {
    setBusy(name);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  const generate = () =>
    run("generate", async () => {
      const created = await api("/practice/generate", {
        method: "POST",
        body: { profileId, questionCount: Number(count) },
      });
      setSets((current) => [created, ...current]);
    });

  function submitAnswer(event) {
    event.preventDefault();
    setReview(null);
    run("review", async () => {
      setReview(await api("/practice/review", { method: "POST", body: { profileId, ...form } }));
    });
  }

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <section>
        <h2>Questions</h2>
        <label>
          How many (1 to 10)
          <input type="number" min="1" max="10" value={count} onChange={(event) => setCount(event.target.value)} />
        </label>
        <button className="primary" disabled={busy !== ""} onClick={generate}>
          {busy === "generate" ? "Writing questions..." : "Generate questions"}
        </button>
        {sets.length > 0 && <div className="output">{sets[0].questionsText}</div>}
        {sets.length > 1 && (
          <details>
            <summary>Older sets ({sets.length - 1})</summary>
            {sets.slice(1).map((set) => (
              <div className="output" key={set._id}>{set.questionsText}</div>
            ))}
          </details>
        )}
      </section>

      <section>
        <h2>Get feedback on an answer</h2>
        <form onSubmit={submitAnswer}>
          <label>
            Question
            <input name="question" value={form.question} onChange={setField} required maxLength={2000} />
          </label>
          <label>
            Your answer
            <textarea name="answer" value={form.answer} onChange={setField} required maxLength={8000} />
          </label>
          <label>
            Rubric
            <select name="rubric" value={form.rubric} onChange={setField}>
              <option value="conceptual">Conceptual question</option>
              <option value="coding">Coding question</option>
            </select>
          </label>
          <button className="primary" disabled={busy !== ""}>
            {busy === "review" ? "Reviewing..." : "Review my answer"}
          </button>
        </form>
        {review && <div className="output" role="status">{review.feedback}</div>}
      </section>
    </>
  );
}
