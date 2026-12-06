"use client";

import { FormEvent, useState } from "react";

const tools = [
  { icon: "✦", title: "Ask anything", detail: "Get help, ideas and clear explanations", tone: "violet" },
  { icon: "◷", title: "Plan my day", detail: "Turn thoughts into a simple plan", tone: "blue" },
  { icon: "▤", title: "Understand a document", detail: "Summarize and find key information", tone: "mint" },
  { icon: "⌘", title: "Learn something", detail: "Practice skills at your own pace", tone: "peach" },
];

const suggestions = ["Plan a productive day", "Explain something simply", "Help me prepare for an interview"];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("English");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [active, setActive] = useState("Home");
  const [sending, setSending] = useState(false);
  const [planGoal, setPlanGoal] = useState("");
  const [plan, setPlan] = useState<{ title: string; summary: string; steps: { title: string; detail: string; durationMinutes: number }[]; proposedActions: { type: string; title: string; detail: string; requiresConfirmation: boolean }[] } | null>(null);
  const [planning, setPlanning] = useState(false);
  const [planError, setPlanError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = prompt.trim();
    if (!value || sending) return;

    const nextMessages = [...messages, { role: "You", text: value }];
    setMessages(nextMessages);
    setPrompt("");
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          messages: nextMessages.slice(-12).map((message) => ({
            role: message.role === "You" ? "user" : "assistant",
            content: message.text,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setMessages((current) => [...current, { role: "ONEWORLD", text: data.answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not reach ONEWORLD. Please try again.";
      setMessages((current) => [...current, { role: "ONEWORLD", text: message }]);
    } finally {
      setSending(false);
    }
  }

  async function createLifePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planGoal.trim() || planning) return;
    setPlanning(true);
    setPlanError("");
    setPlan(null);
    try {
      const response = await fetch("/api/life-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: planGoal.trim(), language }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create your plan.");
      setPlan(data.plan);
    } catch (error) {
      setPlanError(error instanceof Error ? error.message : "Could not reach ONEWORLD. Please try again.");
    } finally {
      setPlanning(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="ONEWORLD home"><span className="brand-mark">o</span><span>oneworld<span className="brand-dot">.</span></span></a>
        <div className="workspace-label">YOUR SPACE</div>
        <nav aria-label="Main navigation">
          {["Home", "AI Assistant", "My Life", "Smart Vault", "Learn & Grow", "Career Hub", "Money Life", "Community"].map((item, i) => (
            <button key={item} className={active === item ? "nav-item active" : "nav-item"} onClick={() => setActive(item)}>
              <span className="nav-icon">{["⌂", "✳", "◷", "▤", "⌁", "↗", "◎", "♡"][i]}</span>{item}
              {item === "AI Assistant" && <span className="nav-new">AI</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><span className="privacy-icon">◇</span><div><strong>Your space, your rules</strong><p>Privacy comes first. You stay in control.</p></div></div>
          <button className="profile-button"><span className="avatar">G</span><span><strong>Guest space</strong><small>Explore ONEWORLD</small></span><span className="more">···</span></button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Your space <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions"><span className="status"><i /> All systems demo</span><button className="language" onClick={() => setLanguage(language === "English" ? "తెలుగు" : "English")}>{language}⌄</button><button className="help-button" aria-label="Help">?</button></div>
        </header>

        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow"><span className="sparkle">✦</span> A LITTLE HELP GOES A LONG WAY</div><h1>Make room for <span>what matters.</span></h1><p className="subtitle">A calmer way to think, plan and get everyday things done.</p></div><div className="date-pill"><span>✧</span> YOUR DAY, YOUR WAY</div></div>

          <section className="assistant-card">
            <div className="assistant-glow" />
            <div className="assistant-top"><div className="assistant-symbol">✳</div><div><span className="assistant-kicker">YOUR EVERYDAY ASSISTANT</span><h2>What can I help you with?</h2></div><span className="online-label"><i /> READY TO HELP</span></div>
            <form className="prompt-box" onSubmit={sendMessage}><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask me anything… plan your day, learn a skill, write something, or solve a problem." aria-label="Ask ONEWORLD" rows={2} /><div className="prompt-footer"><span className="prompt-hint">{sending ? "ONEWORLD is thinking…" : "↵ Enter to send · Your assistant, your pace"}</span><button className="send-button" type="submit" aria-label="Send message" disabled={sending || !prompt.trim()}>{sending ? "…" : "↑"}</button></div></form>
            <div className="suggestions">{suggestions.map((s) => <button key={s} onClick={() => setPrompt(s)}>{s}<span>↗</span></button>)}</div>
            {messages.length > 0 && <div className="conversation" aria-live="polite">{messages.map((m, i) => <div className={m.role === "You" ? "message user-message" : "message"} key={i}><strong>{m.role}</strong><p>{m.text}</p></div>)}</div>}
          </section>

          <section className="life-intelligence">
            <div className="life-heading"><div><span className="eyebrow">ONEWORLD LIFE INTELLIGENCE</span><h2>Turn a goal into a clear next step.</h2><p>Describe what is on your mind. Get a practical plan with suggested next actions.</p></div><span className="life-mark">✧</span></div>
            <form className="life-form" onSubmit={createLifePlan}><textarea value={planGoal} onChange={(e) => setPlanGoal(e.target.value)} rows={2} maxLength={1800} placeholder="For example: Help me balance work, MuleSoft learning and interview preparation this week." aria-label="Describe what you want to plan" /><div className="life-form-footer"><span>{planning ? "Building your plan…" : "Your plan stays a suggestion until you choose what to do."}</span><button type="submit" disabled={planning || !planGoal.trim()}>{planning ? "Please wait…" : "Build my plan ↗"}</button></div></form>
            {planError && <p className="plan-error" role="alert">{planError}</p>}
            {plan && <div className="plan-result" aria-live="polite"><div className="plan-result-heading"><div><span className="eyebrow">YOUR PLAN</span><h3>{plan.title}</h3><p>{plan.summary}</p></div><span className="plan-count">{plan.steps.length} STEPS</span></div><ol className="plan-steps">{plan.steps.map((step, index) => <li key={index}><span className="step-number">{index + 1}</span><div><strong>{step.title}</strong><p>{step.detail}</p></div><small>{step.durationMinutes} min</small></li>)}</ol>{plan.proposedActions.length > 0 && <div className="proposed-actions"><strong>Suggested next actions</strong>{plan.proposedActions.map((action, index) => <div key={index}><span>{action.title}</span><small>{action.type.replace("_", " ")} · confirmation required</small><p>{action.detail}</p></div>)}</div>}<p className="plan-disclaimer">Suggestions only. Nothing has been saved, scheduled or executed.</p></div>}
          </section>

          <div className="section-heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Little things. Big possibilities.</h2></div><button className="view-all" onClick={() => setActive("AI Assistant")}>Explore your space <span>↗</span></button></div>
          <div className="tool-grid">{tools.map((tool) => <button className="tool-card" key={tool.title} onClick={() => { setPrompt(tool.title + ": "); window.scrollTo({ top: 0, behavior: "smooth" }); }}><span className={"tool-icon " + tool.tone}>{tool.icon}</span><span className="tool-copy"><strong>{tool.title}</strong><small>{tool.detail}</small></span><span className="card-arrow">↗</span></button>)}</div>

          <section className="bottom-note"><div className="note-icon">✧</div><div><strong>Built for everyone. Designed around you.</strong><p>Simple to use, thoughtful by design, and always in your control.</p></div><span className="note-tag">FREE TO START</span></section>
          <footer><span>© 2026 ONEWORLD</span><span>Made for everyday life <b>✦</b></span><span>Privacy · Accessibility · Help</span></footer>
        </div>
      </section>
    </main>
  );
}
