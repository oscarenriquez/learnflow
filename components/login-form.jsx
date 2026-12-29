"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "../lib/supabase-browser";
export default function LoginForm({ configured, confirmation }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState(
    confirmation === "failed"
      ? "Confirmation link is invalid or expired. Please sign in or create an account again."
      : "",
  );
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event) {
    event.preventDefault();
    if (!configured || busy) return;
    setBusy(true);
    setMessage("");
    const supabase = browserClient();
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })
        : await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { display_name: name.trim().slice(0, 80) } },
          });
    setBusy(false);
    if (result.error) {
      setMessage(
        mode === "login"
          ? "Could not sign in. Check your credentials and email confirmation."
          : "Could not create the account. Check your details and try again.",
      );
      return;
    }
    if (result.data.session) {
      router.push("/dashboard");
      router.refresh();
    } else
      setMessage("Check your email to confirm your account, then sign in.");
  }
  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark">
          N<span>F</span>
        </div>
        <p className="eyebrow light">NEURAFLOW STUDIO · LEARNFLOW</p>
        <h1>Build the engineer you intend to become.</h1>
        <p>78 weeks of deliberate practice. One clear next step every day.</p>
        <div className="auth-metrics">
          <span>
            <strong>18</strong> months
          </span>
          <span>
            <strong>78</strong> weeks
          </span>
          <span>
            <strong>546</strong> sessions
          </span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <p className="eyebrow">YOUR LEARNING SPACE</p>
          <h2>{mode === "login" ? "Welcome back" : "Start your track"}</h2>
          <p className="muted">
            {mode === "login"
              ? "Sign in to continue where you left off."
              : "Create an account to track your own progress."}
          </p>
          <form onSubmit={submit}>
            {mode === "signup" && (
              <label>
                Name
                <input
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
            </label>
            <button
              className="button primary full"
              disabled={!configured || busy}
            >
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
          {message && (
            <p role="alert" className="form-message">
              {message}
            </p>
          )}
          {!configured && (
            <p role="alert" className="form-message">
              Supabase is not configured yet. See the README setup steps.
            </p>
          )}
          <p className="auth-switch">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage("");
              }}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
        <p className="auth-footer">A NeuraFlow Studio learning experience</p>
      </section>
    </main>
  );
}
