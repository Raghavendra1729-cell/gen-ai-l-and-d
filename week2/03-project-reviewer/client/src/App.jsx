import { useCallback, useEffect, useState } from "react";
import { api } from "@week2/shared/api";
import Reviews from "./Reviews.jsx";
import RubricForm from "./RubricForm.jsx";
import SubmissionForm from "./SubmissionForm.jsx";

const pages = ["Submissions", "New submission", "New rubric"];

export default function App() {
  const [page, setPage] = useState("Submissions");
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [rubricList, submissionList] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(rubricList);
      setSubmissions(submissionList);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const selected = submissions.find((submission) => submission._id === selectedId);

  async function afterSave() {
    await reload();
    setPage("Submissions");
  }

  return (
    <main>
      <h1>Project Reviewer</h1>
      <p className="intro">The AI writes a draft. You edit it and approve it.</p>
      <nav>
        {pages.map((name) => (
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

      {loading && <p role="status">Loading...</p>}
      {page === "New rubric" && <RubricForm onSaved={afterSave} />}
      {page === "New submission" && <SubmissionForm rubrics={rubrics} onSaved={afterSave} />}
      {page === "Submissions" && !loading && (
        <>
          {submissions.length === 0 && <p>No submissions yet. Add a rubric first, then a submission.</p>}
          {submissions.map((submission) => (
            <article className="card" key={submission._id}>
              <h3>{submission.projectName}</h3>
              <p className="meta">
                {submission.rubricId?.title ?? "Rubric missing"}{" "}
                <span className={submission.status === "reviewed" ? "tag done" : "tag"}>{submission.status}</span>
              </p>
              <button
                aria-expanded={selectedId === submission._id}
                onClick={() => setSelectedId(selectedId === submission._id ? "" : submission._id)}
              >
                {selectedId === submission._id ? "Close" : "Open"}
              </button>
              {selected?._id === submission._id && <Reviews submission={submission} onChange={reload} />}
            </article>
          ))}
        </>
      )}
    </main>
  );
}
