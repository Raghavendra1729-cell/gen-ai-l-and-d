import { useEffect, useState } from "react";
import { api } from "@week2/shared/api";

export default function History({ profileId }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api(`/profiles/${profileId}/reviews`)
      .then((list) => active && setReviews(list))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [profileId]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!reviews) return <p role="status">Loading...</p>;
  if (reviews.length === 0) return <p>No feedback for this profile yet.</p>;

  return reviews.map((review) => (
    <article className="card" key={review._id}>
      <h3>{review.question}</h3>
      <p className="meta">
        {new Date(review.createdAt).toLocaleString()}, {review.rubric} rubric
      </p>
      <p>Your answer: {review.answer}</p>
      <div className="output">{review.feedback}</div>
    </article>
  ));
}
