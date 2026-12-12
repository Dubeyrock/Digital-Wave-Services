"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function FaqAdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(result.message || "Admin sign-in failed.");
      window.location.assign("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Admin sign-in failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="faq-admin-page faq-admin-login-page">
      <section className="faq-admin-login" aria-labelledby="faq-admin-login-title">
        <Link className="faq-admin-back" href="/">Digital Wave Services</Link>
        <span className="eyebrow">PRIVATE CONTENT MANAGEMENT</span>
        <h1 id="faq-admin-login-title">WaveGuide Q&amp;A</h1>
        <p>Sign in to manage the chatbot’s answers and popular questions.</p>
        <form className="faq-admin-form" onSubmit={handleSubmit}>
          <label htmlFor="faq-admin-username">Admin username</label>
          <input
            id="faq-admin-username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={100}
            required
          />
          <label htmlFor="faq-admin-password">Password</label>
          <input
            id="faq-admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            maxLength={256}
            required
          />
          <button className="button button-dark" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="faq-admin-message" role="status" aria-live="polite">{message}</p>
        </form>
      </section>
    </main>
  );
}
