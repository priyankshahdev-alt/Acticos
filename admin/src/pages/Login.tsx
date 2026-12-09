import { useState, type FormEvent } from "react";

import { useAuth } from "../lib/auth";

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-block">
          <span className="brand-mark">A</span>
          <div>
            <h1>Acticos Admin</h1>
            <p>One console for Infotech, International and Sports.</p>
          </div>
        </div>

        <form onSubmit={submit} className="form">
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="btn primary wide" type="submit" disabled={busy}>
            {busy ? "Signing inâ€¦" : "Sign in"}
          </button>
        </form>

        <p className="hint">
          Use the unified admin account created by <code>ADMIN_SEED_EMAIL</code> and{" "}
          <code>ADMIN_SEED_PASSWORD</code>, or add one with{" "}
          <code>npm run seed:admin</code>.
        </p>
      </div>
    </div>
  );
}

