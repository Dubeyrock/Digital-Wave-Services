"use client";

import { FormEvent, useState } from "react";

type FormState = { kind: "idle" | "loading" | "success" | "error"; message: string };

export function ContactForm() {
  const [state, setState] = useState<FormState>({ kind: "idle", message: "" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setState({ kind: "loading", message: "Sending your note…" });

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { message?: unknown };
      const message = typeof result.message === "string" ? result.message : "";
      if (!response.ok) throw new Error(message || "We couldn’t send your message.");
      form.reset();
      setState({
        kind: "success",
        message: message || "Your enquiry has been received.",
      });
    } catch (error) {
      setState({
        kind: "error",
        message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          Your name
          <input name="name" autoComplete="name" placeholder="Alex Morgan" required maxLength={100} />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" placeholder="alex@company.com" required maxLength={254} />
        </label>
      </div>
      <label>
        What can we help with?
        <select name="service" defaultValue="" required>
          <option value="" disabled>Choose a service</option>
          <option>SEO & organic growth</option>
          <option>Google & paid media</option>
          <option>Social media marketing</option>
          <option>Website development</option>
          <option>Brand strategy & identity</option>
          <option>Something else</option>
        </select>
      </label>
      <label>
        A little about your project
        <textarea name="message" rows={4} placeholder="What are you building, and where would you like to go?" required maxLength={3000} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Leave this field empty
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="button button-dark form-submit" type="submit" disabled={state.kind === "loading"}>
        {state.kind === "loading" ? "Sending…" : "Request a quote"}
        <span aria-hidden="true">↗</span>
      </button>
      <p className={`form-message form-${state.kind}`} aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
