import { useCallback, useEffect, useState } from "react";
import { api } from "@week2/shared/api";
import History from "./History.jsx";
import Practice from "./Practice.jsx";
import Profiles from "./Profiles.jsx";

const pages = ["Profiles", "Practice", "Feedback history"];

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfiles = useCallback(async () => {
    try {
      const list = await api("/profiles");
      setProfiles(list);
      setProfileId((current) => current || list[0]?._id || "");
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  return (
    <main>
      <h1>Interview Prep</h1>
      <p className="intro">Practice questions for your role, with feedback you can come back to.</p>
      <nav>
        {pages.map((name) => (
          <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>
            {name}
          </button>
        ))}
      </nav>
      {error && (
        <p className="error" role="alert">
          {error} <button onClick={loadProfiles}>Retry</button>
        </p>
      )}

      {page !== "Profiles" && profiles.length > 0 && (
        <label>
          Profile
          <select value={profileId} onChange={(event) => setProfileId(event.target.value)}>
            {profiles.map((profile) => (
              <option key={profile._id} value={profile._id}>
                {profile.role}, {profile.experienceLevel}
              </option>
            ))}
          </select>
        </label>
      )}

      {loading ? (
        <p role="status">Loading...</p>
      ) : page === "Profiles" ? (
        <Profiles profiles={profiles} reload={loadProfiles} />
      ) : !profileId ? (
        <p>Create a profile first.</p>
      ) : page === "Practice" ? (
        // key: start clean when another profile is picked
        <Practice key={profileId} profileId={profileId} />
      ) : (
        <History key={profileId} profileId={profileId} />
      )}
    </main>
  );
}
