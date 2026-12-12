"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

type ChatResponse = {
  reply?: string;
  message?: string;
};

type SuggestedQuestion = { id: string; question: string };

const defaultSuggestions: SuggestedQuestion[] = [
  { id: "seo-prices", question: "🔍 What are your SEO prices?" },
  { id: "smo-plans", question: "📱 Show me SMO plans" },
  { id: "ppc-pricing", question: "📊 How does PPC pricing work?" },
  { id: "email-plans", question: "✉️ What email plans do you offer?" },
];

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [suggestions, setSuggestions] = useState(defaultSuggestions);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content: "Hi there! 👋 I’m WaveGuide, the Digital Wave Services assistant. How can I help you today? 😊 Ask me about our services, plans, or payments.",
    },
  ]);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [isOpen, isSending, messages]);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeChat();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [closeChat, isOpen]);

  useEffect(() => {
    if (!isOpen || messages.length !== 1) return;
    const controller = new AbortController();
    fetch("/api/chat/faqs", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("WaveGuide quick questions could not be loaded.");
        const result = (await response.json()) as { questions?: unknown };
        const questions = Array.isArray(result.questions)
          ? result.questions.filter((item): item is SuggestedQuestion =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.question === "string" &&
            Boolean(item.question.trim())
          )
          : [];
        setSuggestions(questions.slice(0, 4).length > 0 ? questions.slice(0, 4) : defaultSuggestions);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("WaveGuide quick questions could not be loaded", {
          error: error instanceof Error ? error.message : "Unknown network error",
        });
        setSuggestions(defaultSuggestions);
      });
    return () => controller.abort();
  }, [isOpen, messages.length]);

  function addAssistantMessage(content: string) {
    setMessages((current) => [...current, { id: nextId.current++, role: "assistant", content }]);
  }

  async function sendMessage(rawMessage: string) {
    const content = rawMessage.trim();
    if (!content || isSending) return;

    const userMessage: Message = { id: nextId.current++, role: "user", content };
    const history = messages.slice(-8).map(({ role, content: messageContent }) => ({
      role,
      content: messageContent,
    }));
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, history }),
      });
      const result = (await response.json()) as ChatResponse;
      if (!response.ok) throw new Error(result.message || "WaveGuide couldn’t answer just now.");
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("WaveGuide received an empty reply. Please try again.");
      }
      addAssistantMessage(result.reply);
    } catch (error) {
      addAssistantMessage(error instanceof Error ? error.message : "WaveGuide couldn’t answer just now. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="chatbot">
      {isOpen && (
        <section className="chat-panel" id="waveguide-chat" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-header">
            <span className="chat-avatar"><Icon name="spark" size={19} /></span>
            <div className="chat-header-copy">
              <h2 id="chat-title">WaveGuide</h2>
              <p>Digital Wave Services assistant</p>
            </div>
            <button className="chat-close" type="button" aria-label="Close chat" onClick={closeChat}>
              <Icon name="close" size={18} />
            </button>
          </header>

          <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <div className={`chat-message chat-message-${message.role}`} key={message.id}>
                {message.content}
              </div>
            ))}
            {isSending && <div className="chat-message chat-message-assistant chat-typing" aria-label="WaveGuide is typing">WaveGuide is thinking…</div>}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="chat-suggestions" aria-label="Suggested questions">
              <span className="chat-suggestions-heading">Popular questions</span>
              {suggestions.map((suggestion) => (
                <button key={suggestion.id} type="button" disabled={isSending} onClick={() => void sendMessage(suggestion.question)}>
                  {suggestion.question}
                </button>
              ))}
            </div>
          )}

          <form className="chat-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="chat-message">Ask WaveGuide a question</label>
            <input
              id="chat-message"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your question…"
              maxLength={1000}
              autoComplete="off"
              disabled={isSending}
            />
            <button type="submit" aria-label="Send message" disabled={isSending || !input.trim()}>
              <Icon name="send" size={18} />
            </button>
          </form>
          <p className="chat-privacy-note">Don’t share passwords or payment details. If AI is enabled, your message and recent chat may be processed by our configured AI provider.</p>
        </section>
      )}

      <button
        className="chat-launcher"
        ref={launcherRef}
        type="button"
        aria-label={isOpen ? "Close WaveGuide chat" : "Chat with WaveGuide"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "waveguide-chat" : undefined}
        onClick={() => {
          const nextOpen = !isOpen;
          setIsOpen(nextOpen);
          if (nextOpen) window.setTimeout(() => inputRef.current?.focus(), 0);
        }}
      >
        <Icon name={isOpen ? "close" : "chat"} size={22} />
        {!isOpen && <span>Chat with us! 👋</span>}
      </button>
    </div>
  );
}
