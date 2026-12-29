"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { browserClient } from "../lib/supabase-browser";
import { LanguageToggle, useLanguage } from "../lib/i18n";
export default function LoginForm({
  configured,
  confirmation,
  signupsAllowed,
  initialLanguage,
}) {
  const { language, changeLanguage, t } = useLanguage(initialLanguage);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState(
    confirmation === "failed" ? "confirmationFailed" : "",
  );
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event) {
    event.preventDefault();
    if (!configured || busy || (mode === "signup" && !signupsAllowed)) return;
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
      setMessage(mode === "login" ? "loginFailed" : "signupFailed");
      return;
    }
    if (result.data.session) {
      router.push("/dashboard");
      router.refresh();
    } else setMessage("confirmEmail");
  }
  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark">
          <Image src="/brand-mark.svg" width={66} height={66} alt="" />
        </div>
        <p className="eyebrow light">NEURAFLOW STUDIO · LEARNFLOW</p>
        <h1>{t.loginHero}</h1>
        <p>{t.loginHeroHelp}</p>
        <div className="auth-metrics">
          <span>
            <strong>18</strong> {t.months}
          </span>
          <span>
            <strong>78</strong> {t.weeks}
          </span>
          <span>
            <strong>546</strong> {t.sessions}
          </span>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-language">
            <LanguageToggle language={language} onChange={changeLanguage} />
          </div>
          <p className="eyebrow">{t.learningSpace}</p>
          <h2>{mode === "login" ? t.welcomeBack : t.startTrack}</h2>
          <p className="muted">
            {mode === "login" ? t.signInHelp : t.signUpHelp}
          </p>
          <form onSubmit={submit}>
            {mode === "signup" && signupsAllowed && (
              <label>
                {t.name}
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
              {t.email}
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <label>
              {t.password}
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
                ? t.pleaseWait
                : mode === "login"
                  ? t.signIn
                  : t.createAccount}
            </button>
          </form>
          {message && (
            <p role="alert" className="form-message">
              {t[message] || message}
            </p>
          )}
          {!configured && (
            <p role="alert" className="form-message">
              {t.setupMissing}
            </p>
          )}
          {signupsAllowed && (
            <p className="auth-switch">
              {mode === "login" ? t.newHere : t.alreadyAccount}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "signup" : "login");
                  setMessage("");
                }}
              >
                {mode === "login" ? t.createAccount : t.signIn}
              </button>
            </p>
          )}
        </div>
        <p className="auth-footer">{t.brandFooter}</p>
      </section>
    </main>
  );
}
