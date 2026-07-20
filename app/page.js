"use client";

import { useState } from "react";

const CLASS_COLOR = {
  Hot: "var(--hot)",
  Warm: "var(--warm)",
  Cold: "var(--cold)",
};

function Gauge({ score = 0, classification = "Cold" }) {
  // Semicircle gauge: angle sweeps from -90deg (score 0) to +90deg (score 100)
  const angle = -90 + (Math.min(Math.max(score, 0), 100) / 100) * 180;
  const color = CLASS_COLOR[classification] || "var(--muted)";
  const rad = (angle * Math.PI) / 180;
  const cx = 70;
  const cy = 70;
  const r = 54;
  const needleX = cx + r * Math.sin(rad);
  const needleY = cy - r * Math.cos(rad);

  return (
    <svg width="140" height="90" viewBox="0 0 140 90">
      <path
        d="M 16 70 A 54 54 0 0 1 124 70"
        fill="none"
        stroke="var(--line)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M 16 70 A 54 54 0 0 1 124 70"
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * 170} 170`}
        opacity="0.9"
      />
      <line
        x1={cx}
        y1={cy}
        x2={needleX}
        y2={needleY}
        stroke="var(--paper)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="4" fill="var(--paper)" />
    </svg>
  );
}

const emptyForm = {
  name: "",
  company: "",
  email: "",
  industry: "",
  companySize: "",
  budget: "",
  timeline: "",
  message: "",
};

export default function Home() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [copied, setCopied] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setTicket(null);
    try {
      const res = await fetch("/api/qualify-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setTicket(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function copyEmail() {
    if (!ticket?.draftEmail) return;
    const text = `Subject: ${ticket.draftEmail.subject}\n\n${ticket.draftEmail.body}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function mailtoLink() {
    if (!ticket?.draftEmail) return "#";
    const subject = encodeURIComponent(ticket.draftEmail.subject);
    const bodyText = encodeURIComponent(ticket.draftEmail.body);
    const to = encodeURIComponent(form.email || "");
    return `mailto:${to}?subject=${subject}&body=${bodyText}`;
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">DISPATCH /</span>
          <span className="brand-name">Lead Triage</span>
        </div>
        <div className="queue-indicator">
          <span className="queue-dot" />
          AI qualifier online
        </div>
      </header>

      <div className="desk">
        <section className="intake">
          <div className="eyebrow">New inbound lead</div>
          <h1>Log a lead, get a dispatch ticket.</h1>
          <p className="sub">
            Fill in what came through your form, inbox, or call notes. The AI scores it,
            classifies it, and drafts the follow-up — you just review and send.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="row-2">
              <div className="field">
                <label htmlFor="name">Lead name</label>
                <input id="name" required value={form.name} onChange={update("name")} placeholder="Jordan Reyes" />
              </div>
              <div className="field">
                <label htmlFor="company">Company</label>
                <input id="company" value={form.company} onChange={update("company")} placeholder="Northwind Retail" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="jordan@northwind.com" />
            </div>

            <div className="row-2">
              <div className="field">
                <label htmlFor="industry">Industry</label>
                <input id="industry" value={form.industry} onChange={update("industry")} placeholder="E-commerce" />
              </div>
              <div className="field">
                <label htmlFor="companySize">Company size</label>
                <input id="companySize" value={form.companySize} onChange={update("companySize")} placeholder="50-200 employees" />
              </div>
            </div>

            <div className="row-2">
              <div className="field">
                <label htmlFor="budget">Stated budget</label>
                <input id="budget" value={form.budget} onChange={update("budget")} placeholder="$2k-5k/mo" />
              </div>
              <div className="field">
                <label htmlFor="timeline">Timeline</label>
                <input id="timeline" value={form.timeline} onChange={update("timeline")} placeholder="This quarter" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="message">Inquiry / message</label>
              <textarea
                id="message"
                required
                value={form.message}
                onChange={update("message")}
                placeholder="We're evaluating tools to replace our current CRM before renewal in August..."
              />
            </div>

            <button className="submit-btn" type="submit" disabled={loading}>
              {loading ? "Scoring lead…" : "Qualify this lead"}
            </button>

            {error && <div className="error-banner">{error}</div>}
          </form>
        </section>

        <section className="board">
          {!ticket && !loading && (
            <div className="board-empty">
              Submit a lead on the left.
              <br />
              Its ticket will appear here — score, classification, and a drafted reply.
            </div>
          )}

          {loading && (
            <div className="board-empty">Reading the inquiry and scoring intent…</div>
          )}

          {ticket && (
            <div className="ticket">
              <div className="ticket-head">
                <div>
                  <div className="ticket-id">{ticket.ticketId}</div>
                  <div className={`stamp ${ticket.classification?.toLowerCase()}`}>
                    {ticket.classification} lead
                  </div>
                </div>
                <div className="gauge-row">
                  <Gauge score={ticket.score} classification={ticket.classification} />
                  <div>
                    <div className="score-value">{ticket.score}</div>
                    <div className="score-label">/ 100 fit &amp; intent</div>
                  </div>
                </div>
              </div>

              <div className="ticket-section">
                <div className="section-label">Why this score</div>
                <div className="reasoning">{ticket.reasoning}</div>
              </div>

              {ticket.painPoints?.length > 0 && (
                <div className="ticket-section">
                  <div className="section-label">Signals detected</div>
                  <ul className="pain-list">
                    {ticket.painPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="ticket-section">
                <div className="section-label">Recommended next action</div>
                <div className="action-box">{ticket.recommendedAction}</div>
              </div>

              {ticket.draftEmail && (
                <div className="ticket-section">
                  <div className="section-label">Drafted follow-up</div>
                  <div className="email-card">
                    <div className="email-subject">Subject: {ticket.draftEmail.subject}</div>
                    <div className="email-body">{ticket.draftEmail.body}</div>
                    <div className="email-actions">
                      <button className="chip-btn" onClick={copyEmail} type="button">
                        {copied ? "Copied" : "Copy email"}
                      </button>
                      <a className="chip-btn" href={mailtoLink()} style={{ textDecoration: "none", display: "inline-block" }}>
                        Open in mail client
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
