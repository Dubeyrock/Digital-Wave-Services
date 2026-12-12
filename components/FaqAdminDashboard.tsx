"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type Faq = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  isActive: boolean;
  isSuggestion: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

type FaqDraft = {
  question: string;
  answer: string;
  keywords: string;
  isActive: boolean;
  isSuggestion: boolean;
  sortOrder: string;
};

type ApiResult = { faqs?: Faq[]; faq?: Faq; message?: string; deleted?: boolean };

const emptyDraft: FaqDraft = {
  question: "",
  answer: "",
  keywords: "",
  isActive: true,
  isSuggestion: true,
  sortOrder: "10",
};

function faqToDraft(faq: Faq): FaqDraft {
  return {
    question: faq.question,
    answer: faq.answer,
    keywords: faq.keywords.join(", "),
    isActive: faq.isActive,
    isSuggestion: faq.isSuggestion,
    sortOrder: String(faq.sortOrder),
  };
}

export function FaqAdminDashboard() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [draft, setDraft] = useState<FaqDraft>(emptyDraft);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/faqs", { cache: "no-store" });
      const result = (await response.json()) as ApiResult;
      if (!response.ok) throw new Error(result.message || "Could not load chatbot Q&A.");
      setFaqs(Array.isArray(result.faqs) ? result.faqs : []);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load chatbot Q&A.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  function startEditing(faq: Faq) {
    setEditingId(faq.id);
    setDraft(faqToDraft(faq));
    setMessage("");
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetForm() {
    setEditingId("");
    setDraft({ ...emptyDraft, sortOrder: String((faqs.length + 1) * 10) });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const body = {
      ...(editingId ? { id: editingId } : {}),
      question: draft.question,
      answer: draft.answer,
      keywords: draft.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
      isActive: draft.isActive,
      isSuggestion: draft.isSuggestion,
      sortOrder: Number(draft.sortOrder),
    };

    try {
      const response = await fetch("/api/admin/faqs", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok) throw new Error(result.message || "Could not save this FAQ.");
      setMessage(editingId ? "FAQ updated. The chatbot will use the new answer." : "FAQ added to the chatbot.");
      resetForm();
      await loadFaqs();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not save this FAQ.");
    } finally {
      setBusy(false);
    }
  }

  async function updateFaq(faq: Faq, changes: Partial<Faq>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: faq.id,
          question: faq.question,
          answer: faq.answer,
          keywords: faq.keywords,
          isActive: changes.isActive ?? faq.isActive,
          isSuggestion: changes.isSuggestion ?? faq.isSuggestion,
          sortOrder: faq.sortOrder,
        }),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok) throw new Error(result.message || "Could not update this FAQ.");
      setMessage("FAQ settings updated.");
      await loadFaqs();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not update this FAQ.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteFaq(faq: Faq) {
    if (!window.confirm(`Delete “${faq.question}” from WaveGuide?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: faq.id }),
      });
      const result = (await response.json()) as ApiResult;
      if (!response.ok) throw new Error(result.message || "Could not delete this FAQ.");
      setMessage("FAQ deleted.");
      if (editingId === faq.id) resetForm();
      await loadFaqs();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete this FAQ.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/api/admin/session", { method: "DELETE" });
      window.location.assign("/admin/login");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign out.");
      setBusy(false);
    }
  }

  return (
    <main className="faq-admin-page">
      <header className="faq-admin-header">
        <Link href="/" className="faq-admin-back">Digital Wave Services</Link>
        <button className="faq-admin-logout" type="button" onClick={() => void handleLogout()} disabled={busy}>Sign out</button>
      </header>
      <div className="faq-admin-content">
        <div className="faq-admin-heading">
          <span className="eyebrow">WAVEGUIDE CONTENT</span>
          <h1>Predefined questions &amp; answers</h1>
          <p>Add clear answers for common visitor questions. Active entries can be matched by their question or keywords; selected entries appear as quick suggestions when the chat opens.</p>
        </div>

        <div className="faq-admin-grid">
          <section className="faq-admin-editor-card">
            <h2>{editingId ? "Edit Q&A" : "Add a question"}</h2>
            <p className="faq-admin-help">Use plain text. Separate matching words or phrases with commas. Keep package details accurate.</p>
            <form className="faq-admin-form" ref={formRef} onSubmit={handleSubmit}>
              <label htmlFor="faq-question">Visitor question</label>
              <input
                id="faq-question"
                value={draft.question}
                onChange={(event) => setDraft((current) => ({ ...current, question: event.target.value }))}
                maxLength={180}
                required
              />
              <label htmlFor="faq-answer">Answer</label>
              <textarea
                id="faq-answer"
                value={draft.answer}
                onChange={(event) => setDraft((current) => ({ ...current, answer: event.target.value }))}
                maxLength={4000}
                rows={7}
                required
              />
              <label htmlFor="faq-keywords">Keywords or phrases</label>
              <input
                id="faq-keywords"
                value={draft.keywords}
                onChange={(event) => setDraft((current) => ({ ...current, keywords: event.target.value }))}
                placeholder="e.g. SEO pricing, monthly SEO rates"
                required
              />
              <label htmlFor="faq-sort-order">Display order</label>
              <input
                id="faq-sort-order"
                type="number"
                min="0"
                max="10000"
                step="1"
                value={draft.sortOrder}
                onChange={(event) => setDraft((current) => ({ ...current, sortOrder: event.target.value }))}
                required
              />
              <label className="faq-admin-check">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(event) => setDraft((current) => ({ ...current, isActive: event.target.checked }))}
                />
                Use this answer in the chatbot
              </label>
              <label className="faq-admin-check">
                <input
                  type="checkbox"
                  checked={draft.isSuggestion}
                  onChange={(event) => setDraft((current) => ({ ...current, isSuggestion: event.target.checked }))}
                />
                Show as a quick suggestion
              </label>
              <div className="faq-admin-form-actions">
                <button className="button button-dark" type="submit" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add Q&A"}</button>
                {editingId && <button className="faq-admin-cancel" type="button" onClick={resetForm} disabled={busy}>Cancel edit</button>}
              </div>
              {message && <p className="faq-admin-message form-success" role="status">{message}</p>}
              {error && <p className="faq-admin-message form-error" role="alert">{error}</p>}
            </form>
          </section>

          <section className="faq-admin-list-card" aria-labelledby="faq-list-title">
            <div className="faq-admin-list-heading">
              <div><h2 id="faq-list-title">Saved Q&amp;A</h2><p>{faqs.length} of 100 entries</p></div>
              <button type="button" className="faq-admin-refresh" onClick={() => void loadFaqs()} disabled={loading || busy}>Refresh</button>
            </div>
            {loading ? <p className="faq-admin-empty">Loading saved questions…</p> : faqs.length === 0 ? (
              <p className="faq-admin-empty">No saved questions yet. Add one using the form. Starter Q&amp;A appears after the Supabase migration is applied.</p>
            ) : (
              <div className="faq-admin-list">
                {faqs.map((faq) => (
                  <article className={`faq-admin-item${faq.isActive ? "" : " faq-admin-item-inactive"}`} key={faq.id}>
                    <div className="faq-admin-item-top">
                      <span>ORDER {faq.sortOrder}</span>
                      <span>{faq.isActive ? "ACTIVE" : "PAUSED"}{faq.isSuggestion ? " · SUGGESTION" : ""}</span>
                    </div>
                    <h3>{faq.question}</h3>
                    <p className="faq-admin-answer">{faq.answer}</p>
                    <p className="faq-admin-keywords"><strong>Matches:</strong> {faq.keywords.join(", ")}</p>
                    <div className="faq-admin-item-actions">
                      <button type="button" onClick={() => startEditing(faq)} disabled={busy}>Edit</button>
                      <button type="button" onClick={() => void updateFaq(faq, { isActive: !faq.isActive })} disabled={busy}>{faq.isActive ? "Pause" : "Activate"}</button>
                      <button type="button" onClick={() => void updateFaq(faq, { isSuggestion: !faq.isSuggestion })} disabled={busy}>{faq.isSuggestion ? "Hide suggestion" : "Show suggestion"}</button>
                      <button type="button" className="faq-admin-delete" onClick={() => void deleteFaq(faq)} disabled={busy}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
