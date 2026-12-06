"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

const tools = [
  { icon: "✦", title: "Ask anything", detail: "Get help, ideas and clear explanations", tone: "violet" },
  { icon: "◷", title: "Plan my day", detail: "Turn thoughts into a simple plan", tone: "blue" },
  { icon: "▤", title: "Understand a document", detail: "Summarize and find key information", tone: "mint" },
  { icon: "⌘", title: "Learn something", detail: "Practice skills at your own pace", tone: "peach" },
];

const suggestions = ["Plan a productive day", "Explain something simply", "Help me prepare for an interview"];

type LifeTask = { id: string; title: string; done: boolean; createdAt: string };
type Expense = { id: string; title: string; amount: number; category: string; createdAt: string };
type VaultItem = { id: string; title: string; category: string; createdAt: string };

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
  const [tasks, setTasks] = useState<LifeTask[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);
  const [taskDraft, setTaskDraft] = useState("");
  const [expenseDraft, setExpenseDraft] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Everyday");
  const [vaultDraft, setVaultDraft] = useState("");
  const [vaultCategory, setVaultCategory] = useState("Personal");
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      setTasks(JSON.parse(localStorage.getItem("oneworld.tasks.v1") || "[]"));
      setExpenses(JSON.parse(localStorage.getItem("oneworld.expenses.v1") || "[]"));
      setVaultItems(JSON.parse(localStorage.getItem("oneworld.vault-index.v1") || "[]"));
    } catch {
      // Ignore malformed local demo data; the user can continue with an empty workspace.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => { if (storageReady) localStorage.setItem("oneworld.tasks.v1", JSON.stringify(tasks)); }, [tasks, storageReady]);
  useEffect(() => { if (storageReady) localStorage.setItem("oneworld.expenses.v1", JSON.stringify(expenses)); }, [expenses, storageReady]);
  useEffect(() => { if (storageReady) localStorage.setItem("oneworld.vault-index.v1", JSON.stringify(vaultItems)); }, [vaultItems, storageReady]);

  useEffect(() => {
    if (active === "Home") return;
    const selector = active === "AI Assistant" ? ".assistant-card" : ".module-panel";
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = taskDraft.trim();
    if (!title) return;
    setTasks((items) => [{ id: crypto.randomUUID(), title, done: false, createdAt: new Date().toISOString() }, ...items]);
    setTaskDraft("");
  }

  function addExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = expenseDraft.trim();
    const amount = Number(expenseAmount);
    if (!title || !Number.isFinite(amount) || amount <= 0 || amount > 100000000) return;
    setExpenses((items) => [{ id: crypto.randomUUID(), title, amount: Math.round(amount * 100) / 100, category: expenseCategory, createdAt: new Date().toISOString() }, ...items]);
    setExpenseDraft(""); setExpenseAmount("");
  }

  function addVaultItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = vaultDraft.trim();
    if (!title) return;
    setVaultItems((items) => [{ id: crypto.randomUUID(), title, category: vaultCategory, createdAt: new Date().toISOString() }, ...items]);
    setVaultDraft("");
  }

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

  function applyProposedAction(action: { type: string; title: string; detail: string }) {
    if (action.type !== "create_task" && action.type !== "save_note") return;
    const destination = action.type === "create_task" ? "your My Life task list" : "your Smart Vault notes index";
    if (!window.confirm(`Add "${action.title}" to ${destination}? This will save it only in this browser.`)) return;
    const now = new Date().toISOString();
    if (action.type === "create_task") {
      setTasks((items) => [{ id: crypto.randomUUID(), title: action.title, done: false, createdAt: now }, ...items]);
      setActive("My Life");
    } else {
      setVaultItems((items) => [{ id: crypto.randomUUID(), title: action.title, category: "AI note", createdAt: now }, ...items]);
      setActive("Smart Vault");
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
          <Link className="profile-button" href="/login"><span className="avatar">G</span><span><strong>Sign in / Create account</strong><small>Sync your space when configured</small></span><span className="more">↗</span></Link>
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
            {plan && <div className="plan-result" aria-live="polite"><div className="plan-result-heading"><div><span className="eyebrow">YOUR PLAN</span><h3>{plan.title}</h3><p>{plan.summary}</p></div><span className="plan-count">{plan.steps.length} STEPS</span></div><ol className="plan-steps">{plan.steps.map((step, index) => <li key={index}><span className="step-number">{index + 1}</span><div><strong>{step.title}</strong><p>{step.detail}</p></div><small>{step.durationMinutes} min</small></li>)}</ol>{plan.proposedActions.length > 0 && <div className="proposed-actions"><strong>Suggested next actions</strong>{plan.proposedActions.map((action, index) => <div key={index}><span>{action.title}</span><small>{action.type.replaceAll("_", " ")} · {action.requiresConfirmation ? "confirmation required" : "suggestion"}</small><p>{action.detail}</p>{action.type === "create_task" || action.type === "save_note" ? <button type="button" className="apply-action" onClick={() => applyProposedAction(action)}>{action.type === "create_task" ? "Add to My Life tasks" : "Save to Vault notes"} ↗</button> : <span className="action-unavailable">Reminder scheduling is not connected yet.</span>}</div>)}</div>}<p className="plan-disclaimer">Only actions you explicitly confirm are added to this browser. Reminders are suggestions until notification scheduling is connected.</p></div>}
          </section>

          <div className="section-heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Little things. Big possibilities.</h2></div><button className="view-all" onClick={() => setActive("AI Assistant")}>Explore your space <span>↗</span></button></div>
          <div className="tool-grid">{tools.map((tool) => <button className="tool-card" key={tool.title} onClick={() => { setPrompt(tool.title + ": "); window.scrollTo({ top: 0, behavior: "smooth" }); }}><span className={"tool-icon " + tool.tone}>{tool.icon}</span><span className="tool-copy"><strong>{tool.title}</strong><small>{tool.detail}</small></span><span className="card-arrow">↗</span></button>)}</div>

          {active === "My Life" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">PERSONAL PRODUCTIVITY</span><h2>My Life, in one place.</h2><p>Capture the next thing. Make progress at your own pace.</p></div><span className="module-symbol">◷</span></div><form className="module-form" onSubmit={addTask}><input value={taskDraft} onChange={(e) => setTaskDraft(e.target.value)} maxLength={120} placeholder="Add a task or something to remember…" aria-label="New task" /><button disabled={!taskDraft.trim()}>Add task</button></form><div className="module-list">{tasks.length === 0 ? <p className="empty-state">Your list is clear. Add your first task above.</p> : tasks.map((task) => <div className="module-list-row" key={task.id}><label><input type="checkbox" checked={task.done} onChange={() => setTasks((items) => items.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))} /><span className={task.done ? "is-done" : ""}>{task.title}</span></label><button className="delete-item" onClick={() => setTasks((items) => items.filter((item) => item.id !== task.id))} aria-label={`Delete ${task.title}`}>×</button></div>)}</div><p className="local-notice">Saved only in this browser on this device. Sign-in and cross-device sync are not enabled yet.</p></section>}
          {active === "Money Life" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">MONEY MANAGER</span><h2>Know where your money goes.</h2><p>Track everyday spending manually. No bank connection required.</p></div><span className="module-symbol">₹</span></div><div className="money-summary"><span>Total recorded spending</span><strong>₹{expenses.reduce((sum, item) => sum + item.amount, 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong><small>{expenses.length} entries · all-time on this device</small></div><form className="module-form expense-form" onSubmit={addExpense}><input value={expenseDraft} onChange={(e) => setExpenseDraft(e.target.value)} maxLength={80} placeholder="What did you spend on?" aria-label="Expense description" /><input type="number" min="0.01" max="100000000" step="0.01" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} placeholder="Amount ₹" aria-label="Expense amount" /><select value={expenseCategory} onChange={(e) => setExpenseCategory(e.target.value)} aria-label="Expense category"><option>Everyday</option><option>Food</option><option>Travel</option><option>Bills</option><option>Shopping</option><option>Health</option><option>Other</option></select><button disabled={!expenseDraft.trim() || !(Number(expenseAmount) > 0)}>Add</button></form><div className="module-list">{expenses.length === 0 ? <p className="empty-state">No expenses yet. Add a manual entry to get started.</p> : expenses.map((item) => <div className="module-list-row" key={item.id}><div><strong>{item.title}</strong><small>{item.category} · {new Date(item.createdAt).toLocaleDateString()}</small></div><b>₹{item.amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</b><button className="delete-item" onClick={() => setExpenses((items) => items.filter((expense) => expense.id !== item.id))} aria-label={`Delete ${item.title}`}>×</button></div>)}</div><p className="local-notice">Manual tracker only. This is not a bank feed, financial advice, or a secure accounting record.</p></section>}
          {active === "Smart Vault" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">YOUR DOCUMENT INDEX</span><h2>A place to keep track of important files.</h2><p>Create a private index of documents you may want to add to a secure vault later.</p></div><span className="module-symbol">▤</span></div><form className="module-form vault-form" onSubmit={addVaultItem}><input value={vaultDraft} onChange={(e) => setVaultDraft(e.target.value)} maxLength={100} placeholder="Document name (e.g. Driving licence)" aria-label="Document name" /><select value={vaultCategory} onChange={(e) => setVaultCategory(e.target.value)} aria-label="Document category"><option>Personal</option><option>Identity</option><option>Education</option><option>Work</option><option>Finance</option><option>Other</option></select><button disabled={!vaultDraft.trim()}>Add to index</button></form><div className="module-list">{vaultItems.length === 0 ? <p className="empty-state">No documents indexed. Add a title and category above.</p> : vaultItems.map((item) => <div className="module-list-row" key={item.id}><div><strong>{item.title}</strong><small>{item.category} · added {new Date(item.createdAt).toLocaleDateString()}</small></div><button className="delete-item" onClick={() => setVaultItems((items) => items.filter((doc) => doc.id !== item.id))} aria-label={`Remove ${item.title}`}>×</button></div>)}</div><p className="local-notice">This is metadata only. No document files are uploaded or encrypted yet. Do not enter document numbers or sensitive details.</p></section>}
          {active === "Learn & Grow" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">LEARN & GROW</span><h2>Small steps become big skills.</h2><p>Build a learning routine with ONEWORLD.</p></div><span className="module-symbol">⌁</span></div><div className="module-feature-grid"><article><strong>Daily learning</strong><p>Choose one topic and ask the AI assistant to explain it at your level.</p><button onClick={() => { setPrompt("Create a 20-minute beginner learning session for me."); setActive("AI Assistant"); }}>Start a session ↗</button></article><article><strong>Practice & revise</strong><p>Ask for quizzes, examples and short revision notes.</p><button onClick={() => { setPrompt("Create a short quiz to test my knowledge."); setActive("AI Assistant"); }}>Practice now ↗</button></article></div></section>}
          {active === "Career Hub" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">CAREER HUB</span><h2>Move your career forward.</h2><p>Get structured help with applications, interviews and skills.</p></div><span className="module-symbol">↗</span></div><div className="module-feature-grid"><article><strong>Interview practice</strong><p>Practice role-specific questions and improve your answers.</p><button onClick={() => { setPrompt("Act as an interviewer for my target role. Ask one question at a time and give feedback."); setActive("AI Assistant"); }}>Practice interview ↗</button></article><article><strong>Career roadmap</strong><p>Turn your target role into a step-by-step skill plan.</p><button onClick={() => { setPlanGoal("Create a career roadmap for my target role, including skills, projects and interview preparation."); setActive("Home"); }}>Build roadmap ↗</button></article></div></section>}
          {active === "Community" && <section className="module-panel"><div className="module-title"><div><span className="eyebrow">COMMUNITY</span><h2>Good things grow together.</h2><p>Community spaces are being prepared with safety and moderation first.</p></div><span className="module-symbol">♡</span></div><p className="local-notice">Public posting, messaging and profiles are not enabled in this version.</p></section>}
          <section className="bottom-note"><div className="note-icon">✧</div><div><strong>Built for everyone. Designed around you.</strong><p>Simple to use, thoughtful by design, and always in your control.</p></div><span className="note-tag">FREE TO START</span></section>
          <footer><span>© 2026 ONEWORLD</span><span>Made for everyday life <b>✦</b></span><span>Privacy · Accessibility · Help</span></footer>
        </div>
      </section>
    </main>
  );
}
