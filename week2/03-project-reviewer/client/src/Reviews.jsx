import { useCallback, useEffect, useState } from "react";
import { api } from "@week2/shared/api";

function Draft({ review, canApprove, onApproved }) {
  const [text, setText] = useState(review.draftFeedback);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setBusy(true);
    setError("");
    try {
      await api(`/reviews/${review._id}/approve`, { method: "PATCH", body: { finalFeedback: text } });
      await onApproved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <details open={!canApprove}>
        <summary>AI draft (not released)</summary>
        <div className="output">{review.draftFeedback}</div>
      </details>
      {canApprove && (
        <>
          <label style={{ marginTop: 12 }}>
            Final feedback (edit before you approve)
            <textarea rows={12} value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={busy || !text.trim()} onClick={approve}>
            {busy ? "Approving..." : "Approve feedback"}
          </button>
        </>
      )}
    </>
  );
}

export default function Reviews({ submission, onChange }) {
  const [reviews, setReviews] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setReviews(await api(`/submissions/${submission._id}/reviews`));
    } catch (err) {
      setError(err.message);
    }
  }, [submission._id]);

  useEffect(() => {
    load();
  }, [load]);

  async function createDraft() {
    setBusy(true);
    setError("");
    try {
      const draft = await api(`/submissions/${submission._id}/reviews`, { method: "POST" });
      setReviews((current) => [draft, ...(current ?? [])]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: 16 }}>
      <p style={{ whiteSpace: "pre-wrap" }}>{submission.summary}</p>
      {submission.codeExcerpt && <pre className="output">{submission.codeExcerpt}</pre>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" disabled={busy} onClick={createDraft}>
        {busy ? "Writing draft..." : reviews?.length ? "Create another draft" : "Create AI draft"}
      </button>

      {reviews?.map((review) => (
        <div className="card" style={{ marginTop: 14 }} key={review._id}>
          <p className="meta">
            <span className={review.status === "approved" ? "tag done" : "tag"}>{review.status}</span>{" "}
            {new Date(review.createdAt).toLocaleString()}
          </p>
          {review.status === "approved" && (
            <>
              <h3>Approved feedback</h3>
              <div className="output">{review.finalFeedback}</div>
            </>
          )}
          <Draft
            review={review}
            canApprove={review.status === "draft" && submission.status === "pending"}
            onApproved={async () => {
              await load();
              await onChange();
            }}
          />
        </div>
      ))}
    </div>
  );
}
