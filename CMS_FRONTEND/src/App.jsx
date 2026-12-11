import { useCallback, useEffect, useMemo, useState } from "react";
import { createApiClient, normalizeApiUrl } from "./api-client.mjs";

const defaultOrigin =
  import.meta.env.VITE_API_BASE_URL || window.location.origin;

export default function App() {
  const [apiOrigin, setApiOrigin] = useState(() => {
    try {
      return normalizeApiUrl(
        localStorage.getItem("cms-api-origin") || defaultOrigin,
      );
    } catch {
      return window.location.origin;
    }
  });
  const [originDraft, setOriginDraft] = useState(apiOrigin);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [collections, setCollections] = useState([]);
  const [slug, setSlug] = useState("");
  const [records, setRecords] = useState(null);
  const [resultTitle, setResultTitle] = useState("No request yet");
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState("");
  const api = useMemo(() => createApiClient(apiOrigin), [apiOrigin]);

  const showError = (error) => {
    setNotice({
      message: error instanceof Error ? error.message : "Something went wrong.",
      error: true,
    });
  };

  const checkHealth = useCallback(async () => {
    setBusy("health");
    setHealthError("");
    try {
      setHealth(await api.health());
    } catch (error) {
      setHealth(null);
      setHealthError(error.message);
      showError(error);
    } finally {
      setBusy("");
    }
  }, [api]);

  useEffect(() => {
    checkHealth();
    api
      .profile()
      .then(setUser)
      .catch(() => setUser(null));
  }, [api, checkHealth]);

  function applyOrigin(event) {
    event.preventDefault();
    try {
      const normalized = normalizeApiUrl(originDraft);
      localStorage.setItem("cms-api-origin", normalized);
      setApiOrigin(normalized);
      if (normalized === apiOrigin) checkHealth();
    } catch (error) {
      showError(error);
    }
  }

  async function signIn(event) {
    event.preventDefault();
    setBusy("login");
    try {
      const result = await api.login(email.trim(), password);
      setPassword("");
      setUser(result?.user || (await api.profile()));
      setNotice({
        message: "Signed in. Load your CMS collections to continue.",
      });
    } catch (error) {
      showError(error);
    } finally {
      setBusy("");
    }
  }

  async function signOut() {
    setBusy("logout");
    try {
      await api.logout();
      setUser(null);
      setCollections([]);
      setRecords(null);
      setResultTitle("No request yet");
      setNotice({ message: "Signed out." });
    } catch (error) {
      showError(error);
    } finally {
      setBusy("");
    }
  }

  async function loadCollections() {
    setBusy("collections");
    try {
      const result = await api.collections();
      setCollections(Array.isArray(result) ? result : []);
      setNotice({ message: "Collections loaded from the CMS API." });
    } catch (error) {
      showError(error);
    } finally {
      setBusy("");
    }
  }

  async function loadRecords(nextSlug) {
    const cleanSlug = nextSlug.trim();
    if (!/^[a-z0-9_]+$/.test(cleanSlug)) {
      setNotice({
        message: "Use lowercase letters, numbers, and underscores in the slug.",
        error: true,
      });
      return;
    }
    setBusy("records");
    setSlug(cleanSlug);
    try {
      const result = await api.records(cleanSlug);
      setRecords(result);
      setResultTitle(`${cleanSlug} records`);
      setNotice({ message: `Loaded records from “${cleanSlug}”.` });
    } catch (error) {
      setRecords({ error: error.message });
      setResultTitle(`${cleanSlug} request failed`);
      showError(error);
    } finally {
      setBusy("");
    }
  }

  const databaseStatus =
    health?.info?.database?.status ||
    health?.details?.database?.status ||
    "unknown";
  const healthy = health?.status === "ok" && databaseStatus === "up";
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "CMS user";

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>
            CMS <strong>API Lab</strong>
          </span>
        </div>
        <a href="http://localhost:3000" className="top-link">
          Open admin <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">
              REACT TEST WORKSPACE <span className="eyebrow-line" /> NESTJS +
              VITE
            </p>
            <h1>
              See your backend
              <br />
              <em>in action.</em>
            </h1>
            <p className="hero-copy">
              Check the API, sign in, and browse real CMS collections and
              records. Every result below comes from your running backend.
            </p>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="orbit orbit-outer" />
            <div className="orbit orbit-inner" />
            <div className="graphic-core">
              <span>{"{ }"}</span>
              <small>API</small>
            </div>
            <span className="graphic-dot dot-one" />
            <span className="graphic-dot dot-two" />
            <span className="graphic-dot dot-three" />
          </div>
        </section>

        {notice && (
          <div
            className={`notice${notice.error ? " error" : ""}`}
            role="status"
          >
            {notice.message}
          </div>
        )}

        <div className="content-grid">
          <section
            className="panel connection-panel"
            aria-labelledby="connection-title"
          >
            <div className="panel-heading">
              <span className="step">01</span>
              <div>
                <p className="section-kicker">CONNECT</p>
                <h2 id="connection-title">API connection</h2>
              </div>
            </div>
            <p className="panel-copy">
              Local requests use Vite's API proxy. Enter another API origin to
              connect directly.
            </p>
            <form className="stack" onSubmit={applyOrigin}>
              <label htmlFor="api-url">API URL</label>
              <div className="input-action">
                <input
                  id="api-url"
                  type="url"
                  value={originDraft}
                  onChange={(event) => setOriginDraft(event.target.value)}
                  required
                  spellCheck={false}
                />
                <button
                  className="button button-primary"
                  type="submit"
                  disabled={busy === "health"}
                >
                  Check API <span aria-hidden="true">↗</span>
                </button>
              </div>
            </form>
            <div className="status-row">
              <span
                className={`status-dot${health ? (healthy ? " good" : " bad") : healthError ? " bad" : ""}`}
              />
              <span>
                {healthError
                  ? "Connection failed"
                  : health
                    ? healthy
                      ? "API and database are connected"
                      : "API responded; check the database status"
                    : "Checking connection…"}
              </span>
            </div>
            {health && (
              <dl className="metric-grid">
                <div>
                  <dt>Database</dt>
                  <dd>{databaseStatus}</dd>
                </div>
                <div>
                  <dt>Uptime</dt>
                  <dd>
                    {health?.info?.system?.uptimeSeconds != null
                      ? `${health.info.system.uptimeSeconds}s`
                      : "—"}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          <section className="panel auth-panel" aria-labelledby="auth-title">
            <div className="panel-heading">
              <span className="step">02</span>
              <div>
                <p className="section-kicker">AUTHENTICATE</p>
                <h2 id="auth-title">Sign in</h2>
              </div>
            </div>
            <p className="panel-copy">
              Use a CMS account to access protected endpoints.
            </p>
            {user ? (
              <div className="account">
                <div>
                  <span className="account-avatar">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <strong>{displayName}</strong>
                    <small>{user.email}</small>
                  </div>
                </div>
                <button
                  className="text-button"
                  type="button"
                  onClick={signOut}
                  disabled={busy === "logout"}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <form className="stack" onSubmit={signIn}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  className="button button-dark"
                  type="submit"
                  disabled={busy === "login"}
                >
                  Sign in <span aria-hidden="true">→</span>
                </button>
              </form>
            )}
          </section>
        </div>

        <section
          className="panel explorer-panel"
          aria-labelledby="explorer-title"
        >
          <div className="panel-heading explorer-heading">
            <span className="step">03</span>
            <div>
              <p className="section-kicker">EXPLORE</p>
              <h2 id="explorer-title">Your content</h2>
            </div>
            <button
              className="button button-outline"
              type="button"
              onClick={loadCollections}
              disabled={busy === "collections"}
            >
              Load collections <span aria-hidden="true">↻</span>
            </button>
          </div>
          <p className="panel-copy">
            Select a collection or enter its slug to fetch the first 10 records.
          </p>
          <div className="collection-list" aria-label="Available collections">
            {collections.length ? (
              collections
                .filter((collection) => typeof collection.slug === "string")
                .map((collection) => (
                  <button
                    key={collection.id || collection.slug}
                    type="button"
                    className="collection-chip"
                    title={collection.slug}
                    onClick={() => loadRecords(collection.slug)}
                  >
                    {collection.name || collection.slug}
                  </button>
                ))
            ) : (
              <span className="empty-inline">
                Sign in, then load collections to see them here.
              </span>
            )}
          </div>
          <form
            className="records-form"
            onSubmit={(event) => {
              event.preventDefault();
              loadRecords(slug);
            }}
          >
            <div>
              <label htmlFor="slug">Collection slug</label>
              <input
                id="slug"
                type="text"
                placeholder="e.g. posts"
                pattern="[a-z0-9_]+"
                title="Use lowercase letters, numbers, and underscores"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                required
              />
            </div>
            <button
              className="button button-primary"
              type="submit"
              disabled={busy === "records"}
            >
              Fetch records <span aria-hidden="true">↗</span>
            </button>
          </form>
          <div className="results-heading">
            <div>
              <p className="section-kicker">RESPONSE</p>
              <h3>{resultTitle}</h3>
            </div>
            {Array.isArray(records) && (
              <span className="count-pill">
                {records.length} record{records.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <pre className="code-panel" aria-live="polite">
            {records === null
              ? "Choose a collection to inspect its records."
              : JSON.stringify(records, null, 2)}
          </pre>
        </section>
      </main>

      <footer>
        <span>
          CMS API Lab <span className="footer-dot">•</span> React + Vite
        </span>
        <span>Requests use the API's HTTP-only cookie session</span>
      </footer>
    </div>
  );
}
