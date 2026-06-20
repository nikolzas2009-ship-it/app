import { useState, useEffect, useCallback, useRef, useMemo } from "react";

/* ============================================================
   PERSONAL HUB — dark charcoal & gold
   ============================================================ */

// ---------- storage helpers (localStorage-backed, kept async-shaped) ----------
const SKEY = (k) => `hub:${k}`;

async function loadKey(key, fallback) {
  try {
    const raw = window.localStorage.getItem(SKEY(key));
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}
async function saveKey(key, value) {
  try {
    window.localStorage.setItem(SKEY(key), JSON.stringify(value));
  } catch (e) {
    console.error("storage save failed", key, e);
  }
}

// generic persisted-state hook
function usePersisted(key, fallback) {
  const [value, setValue] = useState(fallback);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    let mounted = true;
    loadKey(key, fallback).then((v) => {
      if (mounted) {
        setValue(v);
        setReady(true);
      }
    });
    return () => (mounted = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    saveKey(key, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, ready]);

  return [value, setValue, ready];
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

function fmtDate(dstr) {
  if (!dstr) return "";
  const d = new Date(dstr + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function daysBetween(a, b) {
  const A = new Date(a + "T00:00:00");
  const B = new Date(b + "T00:00:00");
  return Math.round((B - A) / 86400000);
}

/* ============================================================
   ICONS (inline SVG, minimal line style)
   ============================================================ */
const Icon = {
  Book: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20" />
    </svg>
  ),
  Pulse: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M3 12h4l2 7 4-14 2 7h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Coin: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.7 2.5 1.8c0 2.5-5 1.4-5 3.9 0 1.1 1.1 1.8 2.5 1.8s2.5-.9 2.5-2" />
    </svg>
  ),
  Check: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M8 12.5l2.5 2.5L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Smile: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 10.5h.01M15.5 10.5h.01" strokeLinecap="round" />
      <path d="M8 15c1.2 1.2 2.5 1.8 4 1.8s2.8-.6 4-1.8" strokeLinecap="round" />
    </svg>
  ),
  Target: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </svg>
  ),
  Badge: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14 7 21l5-2.5L17 21l-1.5-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Plus: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  ),
  Chevron: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Back: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Trash: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  X: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  ),
  Flame: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M12 2.5c1 3-3 4-3 7.5a3 3 0 0 0 6 0c1.5 1 2 2.8 2 4.2a5 5 0 0 1-10 0c0-4 2-4.7 2-7.5 0 2 1 2.8 1 2.8s-1-3.5 2-7Z" strokeLinejoin="round" />
    </svg>
  ),
  Calendar: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" strokeLinecap="round" />
    </svg>
  ),
  Clock: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Edit: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L7.5 19.5l-4 1 1-4Z" strokeLinejoin="round" />
    </svg>
  ),
  List: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Droplet: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...p}>
      <path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11Z" strokeLinejoin="round" />
    </svg>
  ),
};

/* ============================================================
   THEME TOKENS
   ============================================================ */
const palette = {
  bg: "#171513",
  bgSoft: "#1c1a17",
  card: "#221f1c",
  cardHover: "#2a2622",
  elevated: "#2e2a25",
  border: "#332f29",
  borderSoft: "#2a2622",
  ink: "#ede7dc",
  inkDim: "#a89e8e",
  inkFaint: "#6f6759",
  gold: "#c9a368",
  goldSoft: "#d9bd8c",
  goldDim: "#8a7350",
  sage: "#84a392",
  sageDim: "#5c7568",
  rose: "#c08074",
};

const moduleMeta = {
  study: { label: "Study Hub", color: palette.gold, icon: Icon.Book },
  habits: { label: "Habit Tracker", color: palette.sage, icon: Icon.Pulse },
  money: { label: "Expense Manager", color: palette.goldSoft, icon: Icon.Coin },
  checklist: { label: "Checklists", color: palette.rose, icon: Icon.Check },
  mood: { label: "Mood Tracker", color: palette.sage, icon: Icon.Smile },
  goals: { label: "Goals", color: palette.gold, icon: Icon.Target },
  badges: { label: "Achievements", color: palette.goldSoft, icon: Icon.Badge },
};

/* ============================================================
   GLOBAL STYLES
   ============================================================ */
function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600;700&display=swap');

      * { box-sizing: border-box; }
      .hub-root {
        --bg:${palette.bg}; --bg-soft:${palette.bgSoft}; --card:${palette.card};
        --card-hover:${palette.cardHover}; --elevated:${palette.elevated};
        --border:${palette.border}; --border-soft:${palette.borderSoft};
        --ink:${palette.ink}; --ink-dim:${palette.inkDim}; --ink-faint:${palette.inkFaint};
        --gold:${palette.gold}; --gold-soft:${palette.goldSoft}; --gold-dim:${palette.goldDim};
        --sage:${palette.sage}; --sage-dim:${palette.sageDim}; --rose:${palette.rose};
        background: var(--bg);
        color: var(--ink);
        font-family: 'Inter', sans-serif;
        min-height: 100vh;
        width: 100%;
        position: relative;
        overflow-x: hidden;
      }
      .hub-root, .hub-root * { -webkit-tap-highlight-color: transparent; }
      .serif { font-family: 'Fraunces', serif; }
      .hub-root ::selection { background: var(--gold-dim); color: var(--ink); }

      .hub-root *:focus-visible {
        outline: 1.5px solid var(--gold-soft);
        outline-offset: 2px;
        border-radius: 4px;
      }

      .hub-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
      .hub-scrollbar::-webkit-scrollbar-track { background: transparent; }
      .hub-scrollbar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

      @keyframes hubFadeUp {
        0% { opacity: 0; transform: translateY(14px); }
        60% { opacity: 1; transform: translateY(-3px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes hubFadeIn {
        from { opacity: 0; } to { opacity: 1; }
      }
      @keyframes hubDrawLine {
        from { transform: scaleX(0); } to { transform: scaleX(1); }
      }
      @keyframes hubPop {
        0% { transform: scale(0.6); opacity: 0; }
        55% { transform: scale(1.12); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes hubRiseIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes hubStrike {
        from { width: 0%; } to { width: 100%; }
      }
      @keyframes hubGlow {
        0%, 100% { opacity: 0.5; } 50% { opacity: 1; }
      }
      @keyframes hubSpin { to { transform: rotate(360deg); } }

      @media (prefers-reduced-motion: reduce) {
        .hub-root *, .hub-root *::before, .hub-root *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }

      .hub-btn {
        font-family: 'Inter', sans-serif;
        border: none;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, transform 0.12s ease, border-color 0.18s ease;
      }
      .hub-btn:active { transform: scale(0.97); }

      .hub-input {
        background: var(--bg-soft);
        border: 1px solid var(--border);
        color: var(--ink);
        font-family: 'Inter', sans-serif;
        border-radius: 10px;
        padding: 10px 12px;
        font-size: 14px;
        width: 100%;
        transition: border-color 0.15s ease;
      }
      .hub-input::placeholder { color: var(--ink-faint); }
      .hub-input:focus { outline: none; border-color: var(--gold-dim); }
      .hub-input[type="date"] { color-scheme: dark; }

      .hub-card {
        background: var(--card);
        border: 1px solid var(--border-soft);
        border-radius: 18px;
      }

      .hub-checkbox {
        width: 22px; height: 22px; border-radius: 7px;
        border: 1.5px solid var(--ink-faint);
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0; cursor: pointer;
        transition: border-color 0.15s ease, background 0.15s ease;
        background: transparent;
      }
      .hub-checkbox.checked {
        background: var(--gold);
        border-color: var(--gold);
      }
      .hub-checkbox svg { width: 13px; height: 13px; color: var(--bg); animation: hubPop 0.3s ease; }

      .hub-tag {
        font-size: 11px;
        padding: 3px 9px;
        border-radius: 100px;
        border: 1px solid var(--border);
        color: var(--ink-dim);
        white-space: nowrap;
      }
    `}</style>
  );
}

/* ============================================================
   SMALL UI PRIMITIVES
   ============================================================ */
function ProgressBar({ value, max, color = palette.gold, height = 6, bg }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div style={{ height, background: bg || "var(--border-soft)", borderRadius: 100, overflow: "hidden" }}>
      <div
        style={{
          height: "100%",
          width: `${pct}%`,
          background: color,
          borderRadius: 100,
          transition: "width 0.5s cubic-bezier(.4,0,.2,1)",
        }}
      />
    </div>
  );
}

function RingProgress({ value, size = 56, stroke = 5, color = palette.gold, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value));
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-soft)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
}

function Modal({ open, onClose, title, children, width = 420 }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(10,9,8,0.6)",
        backdropFilter: "blur(3px)", zIndex: 100,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
        animation: "hubFadeIn 0.2s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="hub-scrollbar"
        style={{
          background: "var(--card)", border: "1px solid var(--border)",
          borderBottom: "none",
          width: "100%", maxWidth: width,
          borderRadius: "22px 22px 0 0",
          padding: "22px 22px calc(22px + env(safe-area-inset-bottom))",
          maxHeight: "85vh", overflowY: "auto",
          animation: "hubRiseIn 0.28s cubic-bezier(.2,.8,.2,1)",
          margin: "0 0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <h3 className="serif" style={{ fontSize: 20, fontWeight: 500, margin: 0, color: "var(--ink)" }}>{title}</h3>
          <button onClick={onClose} className="hub-btn" style={{ background: "var(--elevated)", borderRadius: "50%", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-dim)" }}>
            <Icon.X style={{ width: 14, height: 14 }} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FAB({ onClick, label = "Add" }) {
  return (
    <button
      onClick={onClick}
      className="hub-btn"
      style={{
        position: "fixed", bottom: 28, right: 22, zIndex: 40,
        background: "var(--gold)", color: "var(--bg)",
        borderRadius: 100, padding: "13px 20px 13px 16px",
        display: "flex", alignItems: "center", gap: 7,
        fontSize: 14, fontWeight: 600,
        boxShadow: "0 8px 24px rgba(201,163,104,0.28)",
      }}
    >
      <Icon.Plus style={{ width: 17, height: 17 }} />
      {label}
    </button>
  );
}

function SectionHeader({ title, onBack, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 6px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={onBack}
          className="hub-btn"
          style={{ background: "var(--card)", border: "1px solid var(--border-soft)", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink)" }}
        >
          <Icon.Back style={{ width: 17, height: 17 }} />
        </button>
        <h2 className="serif" style={{ fontSize: 23, fontWeight: 500, margin: 0 }}>{title}</h2>
      </div>
      {right}
    </div>
  );
}

function EmptyState({ icon: IconC, title, sub }) {
  return (
    <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--ink-faint)" }}>
      {IconC && <IconC style={{ width: 30, height: 30, margin: "0 auto 12px", opacity: 0.6 }} />}
      <div className="serif" style={{ fontSize: 16, color: "var(--ink-dim)", marginBottom: 4 }}>{title}</div>
      {sub && <div style={{ fontSize: 13 }}>{sub}</div>}
    </div>
  );
}

/* ============================================================
   WELCOME SCREEN
   ============================================================ */
function getGreeting(name) {
  const h = new Date().getHours();
  let base;
  if (h < 5) base = "It's Good to See You";
  else if (h < 12) base = "Good Morning";
  else if (h < 17) base = "Good Afternoon";
  else if (h < 22) base = "Good Evening";
  else base = "It's Good to See You";
  return name ? `${base}, ${name}` : base;
}

function WelcomeScreen({ name, onDone }) {
  const [phase, setPhase] = useState("in"); // in -> hold -> out
  const greeting = useMemo(() => getGreeting(name), [name]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("out"), 2400);
    const t2 = setTimeout(() => onDone(), 2950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "var(--bg)",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        zIndex: 200,
        opacity: phase === "out" ? 0 : 1,
        transition: "opacity 0.5s ease",
      }}
    >
      <div
        style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse at 50% 40%, rgba(201,163,104,0.07), transparent 60%)",
        }}
      />
      <div
        className="serif"
        style={{
          fontSize: "clamp(26px, 6vw, 38px)",
          fontWeight: 400,
          textAlign: "center",
          padding: "0 32px",
          color: "var(--ink)",
          opacity: 0,
          animation: "hubFadeUp 0.9s cubic-bezier(.22,1.4,.36,1) 0.15s forwards",
          position: "relative",
        }}
      >
        {greeting}
      </div>
      <div
        style={{
          marginTop: 18, height: 1, width: 64, background: "var(--gold)",
          transform: "scaleX(0)", animation: "hubDrawLine 0.7s cubic-bezier(.4,0,.2,1) 1s forwards",
        }}
      />
    </div>
  );
}

/* ============================================================
   DAILY QUOTE (deterministic by date, no repeats in a row)
   ============================================================ */
const QUOTES = [
  ["Small steps, repeated daily, become a life.", ""],
  ["Discipline is choosing what you want most over what you want now.", ""],
  ["Progress is quiet before it's visible.", ""],
  ["You don't need more time, you need more decisions.", ""],
  ["Consistency is the quietest form of confidence.", ""],
  ["Rest is part of the work, not the absence of it.", ""],
  ["Clarity comes from action, not thought.", ""],
  ["Done is a direction, not a destination.", ""],
  ["The standard you walk past is the standard you accept.", ""],
  ["Your future is built in ordinary hours.", ""],
  ["Order your space, and your mind follows.", ""],
  ["Momentum is built one finished thing at a time.", ""],
  ["What gets measured gets managed.", ""],
  ["Begin before you feel ready.", ""],
  ["A calm plan beats a frantic one.", ""],
];
function dailyQuote() {
  const d = new Date();
  const seed = Number(`${d.getFullYear()}${d.getMonth()}${d.getDate()}`);
  return QUOTES[seed % QUOTES.length];
}

/* ============================================================
   ACHIEVEMENT DEFINITIONS
   ============================================================ */
const BADGE_DEFS = [
  { id: "first_habit", label: "First Step", desc: "Complete your first habit check-in", icon: Icon.Pulse, check: (s) => s.habitCheckins >= 1 },
  { id: "streak_3", label: "Warming Up", desc: "Reach a 3-day streak on any habit", icon: Icon.Flame, check: (s) => s.bestStreak >= 3 },
  { id: "streak_7", label: "One Week Strong", desc: "Reach a 7-day streak on any habit", icon: Icon.Flame, check: (s) => s.bestStreak >= 7 },
  { id: "streak_30", label: "Unshakeable", desc: "Reach a 30-day streak on any habit", icon: Icon.Flame, check: (s) => s.bestStreak >= 30 },
  { id: "first_task", label: "Getting Organized", desc: "Complete your first checklist task", icon: Icon.Check, check: (s) => s.tasksDone >= 1 },
  { id: "tasks_25", label: "Task Master", desc: "Complete 25 checklist tasks", icon: Icon.Check, check: (s) => s.tasksDone >= 25 },
  { id: "first_exam", label: "Planner", desc: "Add your first exam or deadline", icon: Icon.Book, check: (s) => s.studyItems >= 1 },
  { id: "study_done_10", label: "Scholar", desc: "Mark 10 study items as complete", icon: Icon.Book, check: (s) => s.studyDone >= 10 },
  { id: "budget_set", label: "Budgeter", desc: "Set up your first spending category", icon: Icon.Coin, check: (s) => s.categories >= 1 },
  { id: "mood_7", label: "Self Aware", desc: "Log your mood 7 days in a row", icon: Icon.Smile, check: (s) => s.moodStreak >= 7 },
  { id: "goal_done", label: "Goal Getter", desc: "Complete a personal goal", icon: Icon.Target, check: (s) => s.goalsDone >= 1 },
  { id: "all_rounder", label: "All-Rounder", desc: "Use every module at least once", icon: Icon.Badge, check: (s) => s.modulesUsed >= 6 },
];

/* ============================================================
   ROOT APP
   ============================================================ */
export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [view, setView] = useState("home");
  const [storageReady, setStorageReady] = useState(false);

  const [profile, setProfile, profileReady] = usePersisted("profile", { name: "" });
  const [studyItems, setStudyItems, studyReady] = usePersisted("study_items", []);
  const [schedule, setSchedule, scheduleReady] = usePersisted("schedule", []);
  const [habits, setHabits, habitsReady] = usePersisted("habits", [
    { id: "water", name: "Drink Water", icon: "Droplet", color: palette.sage },
    { id: "exercise", name: "Exercise", icon: "Pulse", color: palette.rose },
    { id: "study", name: "Study", icon: "Book", color: palette.gold },
    { id: "sleep", name: "Sleep Well", icon: "Clock", color: palette.goldSoft },
    { id: "read", name: "Read", icon: "Book", color: palette.sageDim },
  ]);
  const [habitLog, setHabitLog, habitLogReady] = usePersisted("habit_log", {}); // {date: {habitId: true}}
  const [money, setMoney, moneyReady] = usePersisted("money", { balance: 0, categories: [] });
  const [lists, setLists, listsReady] = usePersisted("checklists", []);
  const [moodLog, setMoodLog, moodReady] = usePersisted("mood_log", {}); // {date: {value, note}}
  const [goals, setGoals, goalsReady] = usePersisted("goals", []);
  const [unlockedBadges, setUnlockedBadges, badgesReady] = usePersisted("badges", []);
  const [theme, setTheme, themeReady] = usePersisted("theme_accent", "gold");

  const [newBadgeQueue, setNewBadgeQueue] = useState([]);

  useEffect(() => {
    const allReady = [
      profileReady, studyReady, scheduleReady, habitsReady, habitLogReady,
      moneyReady, listsReady, moodReady, goalsReady, badgesReady, themeReady,
    ].every(Boolean);
    if (allReady) setStorageReady(true);
  }, [profileReady, studyReady, scheduleReady, habitsReady, habitLogReady, moneyReady, listsReady, moodReady, goalsReady, badgesReady, themeReady]);

  // ---------- derived stats for badges ----------
  const stats = useMemo(() => {
    const habitCheckins = Object.values(habitLog).reduce((sum, day) => sum + Object.values(day).filter(Boolean).length, 0);
    let bestStreak = 0;
    habits.forEach((h) => {
      let streak = 0, cursor = new Date();
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const ds = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
        if (habitLog[ds]?.[h.id]) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
        } else break;
      }
      bestStreak = Math.max(bestStreak, streak);
    });
    const tasksDone = lists.reduce((sum, l) => sum + l.tasks.filter((t) => t.done).length, 0);
    const studyDone = studyItems.filter((s) => s.done).length;
    let moodStreak = 0, mc = new Date();
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const ds = `${mc.getFullYear()}-${String(mc.getMonth() + 1).padStart(2, "0")}-${String(mc.getDate()).padStart(2, "0")}`;
      if (moodLog[ds]) { moodStreak++; mc.setDate(mc.getDate() - 1); } else break;
    }
    const modulesUsed = [
      studyItems.length > 0, habitCheckins > 0, money.categories.length > 0,
      lists.length > 0, Object.keys(moodLog).length > 0, goals.length > 0,
    ].filter(Boolean).length;

    return {
      habitCheckins, bestStreak, tasksDone, studyItems: studyItems.length, studyDone,
      categories: money.categories.length, moodStreak, goalsDone: goals.filter((g) => g.done).length,
      modulesUsed,
    };
  }, [habitLog, habits, lists, studyItems, moodLog, money, goals]);

  // ---------- badge unlock check ----------
  useEffect(() => {
    if (!storageReady) return;
    const newly = BADGE_DEFS.filter((b) => !unlockedBadges.includes(b.id) && b.check(stats));
    if (newly.length) {
      setUnlockedBadges((prev) => [...prev, ...newly.map((b) => b.id)]);
      setNewBadgeQueue((q) => [...q, ...newly]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, storageReady]);

  const accentColor = theme === "sage" ? palette.sage : theme === "rose" ? palette.rose : palette.gold;

  if (!storageReady) {
    return (
      <div className="hub-root" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <GlobalStyle />
        <div style={{ width: 26, height: 26, border: "2px solid var(--border)", borderTopColor: "var(--gold, #c9a368)", borderRadius: "50%", animation: "hubSpin 0.8s linear infinite" }} />
      </div>
    );
  }

  return (
    <div className="hub-root" style={{ "--gold": accentColor }}>
      <GlobalStyle />
      {showWelcome && (
        <WelcomeScreen name={profile.name} onDone={() => setShowWelcome(false)} />
      )}
      {!showWelcome && (
        <Main
          view={view} setView={setView}
          profile={profile} setProfile={setProfile}
          studyItems={studyItems} setStudyItems={setStudyItems}
          schedule={schedule} setSchedule={setSchedule}
          habits={habits} setHabits={setHabits}
          habitLog={habitLog} setHabitLog={setHabitLog}
          money={money} setMoney={setMoney}
          lists={lists} setLists={setLists}
          moodLog={moodLog} setMoodLog={setMoodLog}
          goals={goals} setGoals={setGoals}
          unlockedBadges={unlockedBadges}
          newBadgeQueue={newBadgeQueue} setNewBadgeQueue={setNewBadgeQueue}
          theme={theme} setTheme={setTheme}
          stats={stats}
        />
      )}
    </div>
  );
}

/* ============================================================
   MAIN (post welcome)
   ============================================================ */
function Main(props) {
  const { view, setView, newBadgeQueue, setNewBadgeQueue } = props;
  const currentBadge = newBadgeQueue[0];

  return (
    <div className="hub-scrollbar" style={{ minHeight: "100vh", paddingBottom: 40 }}>
      {view === "home" && <Home {...props} />}
      {view === "study" && <StudyHub {...props} />}
      {view === "habits" && <HabitTracker {...props} />}
      {view === "money" && <ExpenseManager {...props} />}
      {view === "checklist" && <Checklists {...props} />}
      {view === "mood" && <MoodTracker {...props} />}
      {view === "goals" && <Goals {...props} />}
      {view === "badges" && <Achievements {...props} />}
      {view === "settings" && <Settings {...props} />}

      {currentBadge && (
        <BadgeToast
          badge={currentBadge}
          onDone={() => setNewBadgeQueue((q) => q.slice(1))}
        />
      )}
    </div>
  );
}

function BadgeToast({ badge, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3400);
    return () => clearTimeout(t);
  }, [onDone]);
  const BIcon = badge.icon;
  return (
    <div
      style={{
        position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)",
        zIndex: 300, background: "var(--card)", border: "1px solid var(--gold)",
        borderRadius: 16, padding: "12px 18px", display: "flex", alignItems: "center", gap: 12,
        boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
        animation: "hubRiseIn 0.35s cubic-bezier(.2,.8,.2,1)",
        maxWidth: "calc(100vw - 32px)",
      }}
      onClick={onDone}
    >
      <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(201,163,104,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <BIcon style={{ width: 19, height: 19, color: "var(--gold)" }} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: "var(--ink-faint)", letterSpacing: 0.4, textTransform: "uppercase" }}>Achievement unlocked</div>
        <div className="serif" style={{ fontSize: 15, color: "var(--ink)" }}>{badge.label}</div>
      </div>
    </div>
  );
}

/* ============================================================
   HOME DASHBOARD
   ============================================================ */
function Home(props) {
  const { profile, setProfile, setView, studyItems, habits, habitLog, money, lists, moodLog, goals, unlockedBadges } = props;
  const [editingName, setEditingName] = useState(!profile.name);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [quote] = useState(dailyQuote());

  const today = todayStr();
  const upcomingStudy = useMemo(
    () => studyItems.filter((s) => !s.done).sort((a, b) => (a.date || "").localeCompare(b.date || "")).slice(0, 3),
    [studyItems]
  );
  const todaysHabitsDone = habits.filter((h) => habitLog[today]?.[h.id]).length;
  const totalAllocated = money.categories.reduce((s, c) => s + Number(c.allocated || 0), 0);
  const remaining = Number(money.balance || 0) - totalAllocated;
  const activeLists = lists.filter((l) => l.tasks.some((t) => !t.done));
  const openTasks = lists.reduce((s, l) => s + l.tasks.filter((t) => !t.done).length, 0);
  const todayMood = moodLog[today];
  const activeGoals = goals.filter((g) => !g.done);

  function saveName() {
    setProfile({ ...profile, name: nameDraft.trim() });
    setEditingName(false);
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "28px 18px 100px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
        <div>
          <div style={{ fontSize: 12, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 }}>
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </div>
          {editingName ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                autoFocus
                className="hub-input serif"
                style={{ fontSize: 22, padding: "6px 10px", width: 180 }}
                placeholder="Your name"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveName()}
              />
              <button onClick={saveName} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 10, padding: "8px 14px", fontSize: 13, fontWeight: 600 }}>Save</button>
            </div>
          ) : (
            <h1 className="serif" onClick={() => setEditingName(true)} style={{ fontSize: 26, fontWeight: 500, margin: 0, cursor: "pointer" }}>
              {getGreeting(profile.name)}
            </h1>
          )}
        </div>
        <button onClick={() => setView("settings")} className="hub-btn" style={{ background: "var(--card)", border: "1px solid var(--border-soft)", borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-dim)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 17, height: 17 }}>
            <circle cx="12" cy="12" r="3.2" />
            <path d="M19.4 13.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2.05 2.05 0 1 1-2.9 2.9l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V20a2.05 2.05 0 0 1-4.1 0v-.1a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2.05 2.05 0 1 1-2.9-2.9l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H4a2.05 2.05 0 0 1 0-4.1h.1a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2.05 2.05 0 1 1 2.9-2.9l.06.06a1.7 1.7 0 0 0 1.87.34H10.2a1.7 1.7 0 0 0 1.03-1.56V4a2.05 2.05 0 0 1 4.1 0v.1c0 .68.4 1.28 1.03 1.56.66.27 1.4.13 1.87-.34l.06-.06a2.05 2.05 0 1 1 2.9 2.9l-.06.06a1.7 1.7 0 0 0-.34 1.87v.05c.27.63.87 1.03 1.55 1.03H20a2.05 2.05 0 0 1 0 4.1h-.1a1.7 1.7 0 0 0-1.56 1.03Z" />
          </svg>
        </button>
      </div>

      {/* daily quote */}
      <div style={{ margin: "18px 0 22px", padding: "14px 0", borderTop: "1px solid var(--border-soft)", borderBottom: "1px solid var(--border-soft)" }}>
        <div className="serif" style={{ fontSize: 15.5, fontStyle: "italic", color: "var(--ink-dim)", lineHeight: 1.5 }}>
          "{quote[0]}"
        </div>
      </div>

      {/* quick stat strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 22 }}>
        <StatPill label="Habits today" value={`${todaysHabitsDone}/${habits.length}`} />
        <StatPill label="Open tasks" value={openTasks} />
        <StatPill label="Balance left" value={`₪${remaining.toLocaleString()}`} tight />
      </div>

      {/* module grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ModuleCard
          icon={Icon.Book} label="Study Hub" color={moduleMeta.study.color}
          onClick={() => setView("study")}
        >
          {upcomingStudy.length ? (
            <div style={{ fontSize: 12.5, color: "var(--ink-dim)" }}>
              Next: <span style={{ color: "var(--ink)" }}>{upcomingStudy[0].title}</span>
              <div style={{ color: "var(--ink-faint)", marginTop: 2 }}>{fmtDate(upcomingStudy[0].date)}</div>
            </div>
          ) : (
            <div style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>Nothing upcoming</div>
          )}
        </ModuleCard>

        <ModuleCard
          icon={Icon.Pulse} label="Habit Tracker" color={moduleMeta.habits.color}
          onClick={() => setView("habits")}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <RingProgress value={habits.length ? todaysHabitsDone / habits.length : 0} size={32} stroke={3} color={palette.sage}>
              <span style={{ fontSize: 10, color: "var(--ink-dim)" }}>{todaysHabitsDone}/{habits.length}</span>
            </RingProgress>
            <span style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>done today</span>
          </div>
        </ModuleCard>

        <ModuleCard
          icon={Icon.Coin} label="Expenses" color={moduleMeta.money.color}
          onClick={() => setView("money")}
        >
          <div style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>
            Remaining <span style={{ color: remaining < 0 ? palette.rose : "var(--ink)", fontWeight: 600 }}>₪{remaining.toLocaleString()}</span>
          </div>
        </ModuleCard>

        <ModuleCard
          icon={Icon.Check} label="Checklists" color={moduleMeta.checklist.color}
          onClick={() => setView("checklist")}
        >
          <div style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>
            {activeLists.length ? `${openTasks} task${openTasks === 1 ? "" : "s"} open` : "All clear"}
          </div>
        </ModuleCard>

        <ModuleCard
          icon={Icon.Smile} label="Mood" color={moduleMeta.mood.color}
          onClick={() => setView("mood")}
        >
          <div style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>
            {todayMood ? `Today: ${MOOD_LABELS[todayMood.value]}` : "Not logged yet"}
          </div>
        </ModuleCard>

        <ModuleCard
          icon={Icon.Target} label="Goals" color={moduleMeta.goals.color}
          onClick={() => setView("goals")}
        >
          <div style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>
            {activeGoals.length ? `${activeGoals.length} in progress` : "No active goals"}
          </div>
        </ModuleCard>
      </div>

      <div
        onClick={() => setView("badges")}
        style={{
          marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 16px", borderRadius: 16, background: "var(--card)", border: "1px solid var(--border-soft)", cursor: "pointer",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Icon.Badge style={{ width: 18, height: 18, color: "var(--gold)" }} />
          <span style={{ fontSize: 13.5 }}>{unlockedBadges.length} achievement{unlockedBadges.length === 1 ? "" : "s"} unlocked</span>
        </div>
        <Icon.Chevron style={{ width: 16, height: 16, color: "var(--ink-faint)" }} />
      </div>
    </div>
  );
}

function StatPill({ label, value, tight }) {
  return (
    <div className="hub-card" style={{ padding: "11px 12px" }}>
      <div style={{ fontSize: tight ? 15 : 17, fontWeight: 600, color: "var(--ink)", fontFamily: tight ? "'Inter'" : "'Fraunces'" }}>{value}</div>
      <div style={{ fontSize: 10.5, color: "var(--ink-faint)", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function ModuleCard({ icon: IconC, label, color, onClick, children }) {
  return (
    <div
      onClick={onClick}
      className="hub-card"
      style={{ padding: 16, cursor: "pointer", transition: "background 0.18s ease, border-color 0.18s ease" }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-soft)")}
    >
      <div style={{ width: 32, height: 32, borderRadius: 9, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
        <IconC style={{ width: 16, height: 16, color }} />
      </div>
      <div className="serif" style={{ fontSize: 15.5, marginBottom: 8, color: "var(--ink)" }}>{label}</div>
      {children}
    </div>
  );
}

/* ============================================================
   STUDY HUB
   ============================================================ */
function StudyHub(props) {
  const { setView, studyItems, setStudyItems, schedule, setSchedule } = props;
  const [tab, setTab] = useState("upcoming"); // upcoming | calendar | schedule
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", type: "exam", date: "", notes: "" });

  function openNew() {
    setEditing(null);
    setForm({ title: "", type: "exam", date: todayStr(), notes: "" });
    setModalOpen(true);
  }
  function openEdit(item) {
    setEditing(item.id);
    setForm({ title: item.title, type: item.type, date: item.date, notes: item.notes || "" });
    setModalOpen(true);
  }
  function save() {
    if (!form.title.trim()) return;
    if (editing) {
      setStudyItems((prev) => prev.map((s) => (s.id === editing ? { ...s, ...form } : s)));
    } else {
      setStudyItems((prev) => [...prev, { id: uid(), ...form, done: false }]);
    }
    setModalOpen(false);
  }
  function remove(id) {
    setStudyItems((prev) => prev.filter((s) => s.id !== id));
  }
  function toggleDone(id) {
    setStudyItems((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  }

  const sorted = useMemo(
    () => [...studyItems].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999")),
    [studyItems]
  );
  const upcoming = sorted.filter((s) => !s.done);
  const completed = sorted.filter((s) => s.done);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Study Hub" onBack={() => setView("home")} />

      <div style={{ display: "flex", gap: 6, padding: "10px 20px" }}>
        {[["upcoming", "Tasks"], ["calendar", "Calendar"], ["schedule", "Class Schedule"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className="hub-btn"
            style={{
              padding: "7px 14px", borderRadius: 100, fontSize: 12.5,
              background: tab === k ? "var(--gold)" : "var(--card)",
              color: tab === k ? "var(--bg)" : "var(--ink-dim)",
              border: "1px solid " + (tab === k ? "var(--gold)" : "var(--border-soft)"),
              fontWeight: tab === k ? 600 : 400,
            }}>
            {l}
          </button>
        ))}
      </div>

      {tab === "upcoming" && (
        <div style={{ padding: "8px 20px" }}>
          {upcoming.length === 0 && completed.length === 0 && (
            <EmptyState icon={Icon.Book} title="No deadlines yet" sub="Add exams, assignments, or important dates." />
          )}
          {upcoming.map((item) => (
            <StudyRow key={item.id} item={item} onToggle={() => toggleDone(item.id)} onEdit={() => openEdit(item)} onDelete={() => remove(item.id)} />
          ))}
          {completed.length > 0 && (
            <>
              <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5, margin: "18px 0 8px" }}>Completed</div>
              {completed.map((item) => (
                <StudyRow key={item.id} item={item} onToggle={() => toggleDone(item.id)} onEdit={() => openEdit(item)} onDelete={() => remove(item.id)} />
              ))}
            </>
          )}
        </div>
      )}

      {tab === "calendar" && <StudyCalendar items={studyItems} />}

      {tab === "schedule" && <ClassSchedule schedule={schedule} setSchedule={setSchedule} />}

      {tab === "upcoming" && <FAB onClick={openNew} label="Add deadline" />}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit item" : "New deadline"}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" placeholder="Title (e.g. Calculus Final)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div style={{ display: "flex", gap: 8 }}>
            {["exam", "assignment", "deadline"].map((t) => (
              <button key={t} onClick={() => setForm({ ...form, type: t })} className="hub-btn"
                style={{ flex: 1, padding: "8px 0", borderRadius: 10, fontSize: 12.5, textTransform: "capitalize",
                  background: form.type === t ? "var(--gold)" : "var(--bg-soft)",
                  color: form.type === t ? "var(--bg)" : "var(--ink-dim)",
                  border: "1px solid " + (form.type === t ? "var(--gold)" : "var(--border)") }}>
                {t}
              </button>
            ))}
          </div>
          <input className="hub-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <textarea className="hub-input" placeholder="Notes (optional)" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={{ resize: "none" }} />
          <button onClick={save} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14, marginTop: 4 }}>
            {editing ? "Save changes" : "Add to Study Hub"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

const TYPE_COLORS = { exam: palette.rose, assignment: palette.gold, deadline: palette.sage };

function StudyRow({ item, onToggle, onEdit, onDelete }) {
  const daysLeft = item.date ? daysBetween(todayStr(), item.date) : null;
  return (
    <div className="hub-card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 12, marginBottom: 8, opacity: item.done ? 0.55 : 1 }}>
      <div onClick={onToggle} className={`hub-checkbox ${item.done ? "checked" : ""}`}>
        {item.done && <Icon.Check />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }} onClick={onEdit}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ fontSize: 14, color: "var(--ink)", textDecoration: item.done ? "line-through" : "none" }}>{item.title}</span>
          <span className="hub-tag" style={{ color: TYPE_COLORS[item.type], borderColor: TYPE_COLORS[item.type] + "55" }}>{item.type}</span>
        </div>
        {item.date && (
          <div style={{ fontSize: 11.5, color: "var(--ink-faint)", marginTop: 3 }}>
            {fmtDate(item.date)}
            {!item.done && daysLeft !== null && (
              <span> · {daysLeft === 0 ? "Today" : daysLeft > 0 ? `${daysLeft}d left` : `${-daysLeft}d overdue`}</span>
            )}
          </div>
        )}
      </div>
      <button onClick={onDelete} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)", padding: 4 }}>
        <Icon.Trash style={{ width: 15, height: 15 }} />
      </button>
    </div>
  );
}

function StudyCalendar({ items }) {
  const [cursor, setCursor] = useState(new Date());
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDate = useMemo(() => {
    const m = {};
    items.forEach((it) => {
      if (!it.date) return;
      (m[it.date] = m[it.date] || []).push(it);
    });
    return m;
  }, [items]);

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div style={{ padding: "8px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <button onClick={() => setCursor(new Date(year, month - 1, 1))} className="hub-btn" style={{ background: "var(--card)", borderRadius: "50%", width: 30, height: 30, color: "var(--ink-dim)" }}>
          <Icon.Chevron style={{ width: 14, height: 14, transform: "rotate(180deg)" }} />
        </button>
        <div className="serif" style={{ fontSize: 16 }}>{cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</div>
        <button onClick={() => setCursor(new Date(year, month + 1, 1))} className="hub-btn" style={{ background: "var(--card)", borderRadius: "50%", width: 30, height: 30, color: "var(--ink-dim)" }}>
          <Icon.Chevron style={{ width: 14, height: 14 }} />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 10.5, color: "var(--ink-faint)" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const dayItems = byDate[ds] || [];
          const isToday = ds === todayStr();
          return (
            <div key={i} style={{
              aspectRatio: "1", borderRadius: 10, padding: 4,
              background: isToday ? "rgba(201,163,104,0.12)" : "var(--card)",
              border: "1px solid " + (isToday ? "var(--gold)" : "var(--border-soft)"),
              display: "flex", flexDirection: "column", alignItems: "center",
            }}>
              <span style={{ fontSize: 11, color: isToday ? "var(--gold)" : "var(--ink-dim)" }}>{d}</span>
              <div style={{ display: "flex", gap: 2, marginTop: 3, flexWrap: "wrap", justifyContent: "center" }}>
                {dayItems.slice(0, 3).map((it) => (
                  <div key={it.id} style={{ width: 5, height: 5, borderRadius: "50%", background: TYPE_COLORS[it.type] }} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 18 }}>
        {Object.entries(byDate).filter(([d]) => d >= todayStr()).sort().slice(0, 5).map(([d, its]) => (
          <div key={d} style={{ fontSize: 12.5, color: "var(--ink-dim)", padding: "6px 0", borderBottom: "1px solid var(--border-soft)" }}>
            <span style={{ color: "var(--ink-faint)" }}>{fmtDate(d)}</span> — {its.map((i) => i.title).join(", ")}
          </div>
        ))}
      </div>
    </div>
  );
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function ClassSchedule({ schedule, setSchedule }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ day: "Sunday", course: "", time: "", location: "" });

  function add() {
    if (!form.course.trim()) return;
    setSchedule((prev) => [...prev, { id: uid(), ...form }]);
    setForm({ day: "Sunday", course: "", time: "", location: "" });
    setModalOpen(false);
  }
  function remove(id) {
    setSchedule((prev) => prev.filter((s) => s.id !== id));
  }

  const byDay = useMemo(() => {
    const m = {};
    WEEKDAYS.forEach((d) => (m[d] = []));
    schedule.forEach((s) => m[s.day]?.push(s));
    Object.values(m).forEach((arr) => arr.sort((a, b) => (a.time || "").localeCompare(b.time || "")));
    return m;
  }, [schedule]);

  return (
    <div style={{ padding: "8px 20px 90px" }}>
      {schedule.length === 0 && <EmptyState icon={Icon.Calendar} title="No classes added" sub="Build your weekly class schedule." />}
      {WEEKDAYS.map((day) => byDay[day].length > 0 && (
        <div key={day} style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 7 }}>{day}</div>
          {byDay[day].map((c) => (
            <div key={c.id} className="hub-card" style={{ padding: 12, display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
              <div style={{ width: 3, alignSelf: "stretch", background: "var(--gold)", borderRadius: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5 }}>{c.course}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-faint)" }}>{c.time}{c.location ? ` · ${c.location}` : ""}</div>
              </div>
              <button onClick={() => remove(c.id)} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)" }}>
                <Icon.Trash style={{ width: 14, height: 14 }} />
              </button>
            </div>
          ))}
        </div>
      ))}
      <FAB onClick={() => setModalOpen(true)} label="Add class" />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add class">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <select className="hub-input" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
            {WEEKDAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <input className="hub-input" placeholder="Course name" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
          <input className="hub-input" placeholder="Time (e.g. 10:00 – 11:30)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          <input className="hub-input" placeholder="Location (optional)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <button onClick={add} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>Add to schedule</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================================================
   HABIT TRACKER
   ============================================================ */
const HABIT_ICONS = { Droplet: Icon.Droplet, Pulse: Icon.Pulse, Book: Icon.Book, Clock: Icon.Clock, Check: Icon.Check, Target: Icon.Target, Smile: Icon.Smile };

function habitStreak(habitLog, habitId) {
  let streak = 0;
  let cursor = new Date();
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const ds = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    if (habitLog[ds]?.[habitId]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
}

function HabitTracker(props) {
  const { setView, habits, setHabits, habitLog, setHabitLog } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const today = todayStr();

  function toggle(habitId) {
    setHabitLog((prev) => {
      const day = { ...(prev[today] || {}) };
      day[habitId] = !day[habitId];
      return { ...prev, [today]: day };
    });
  }
  function addHabit() {
    if (!name.trim()) return;
    setHabits((prev) => [...prev, { id: uid(), name: name.trim(), icon: "Target", color: palette.gold }]);
    setName("");
    setModalOpen(false);
  }
  function removeHabit(id) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  // last 7 days for mini insight chart
  const last7 = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const count = habits.length ? Object.values(habitLog[ds] || {}).filter(Boolean).length : 0;
      days.push({ ds, count, label: d.toLocaleDateString(undefined, { weekday: "narrow" }) });
    }
    return days;
  }, [habitLog, habits]);

  const maxCount = Math.max(1, ...last7.map((d) => d.count));
  const todayDone = habits.filter((h) => habitLog[today]?.[h.id]).length;

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Habit Tracker" onBack={() => setView("home")} />

      <div style={{ padding: "10px 20px" }}>
        <div className="hub-card" style={{ padding: 18, display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
          <RingProgress value={habits.length ? todayDone / habits.length : 0} size={58} stroke={5} color={palette.sage}>
            <span className="serif" style={{ fontSize: 15 }}>{todayDone}/{habits.length}</span>
          </RingProgress>
          <div>
            <div className="serif" style={{ fontSize: 15 }}>Today's progress</div>
            <div style={{ fontSize: 12, color: "var(--ink-faint)" }}>Check in below to build your streaks</div>
          </div>
        </div>

        {habits.map((h) => {
          const checked = !!habitLog[today]?.[h.id];
          const streak = habitStreak(habitLog, h.id);
          const HIcon = HABIT_ICONS[h.icon] || Icon.Target;
          return (
            <div key={h.id} className="hub-card" style={{ padding: 13, display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: `${h.color}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <HIcon style={{ width: 16, height: 16, color: h.color }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14 }}>{h.name}</div>
                {streak > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                    <Icon.Flame style={{ width: 12, height: 12, color: "var(--gold)" }} />
                    <span style={{ fontSize: 11.5, color: "var(--gold)" }}>{streak} day{streak === 1 ? "" : "s"}</span>
                  </div>
                )}
              </div>
              <button onClick={() => removeHabit(h.id)} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)", padding: 4 }}>
                <Icon.Trash style={{ width: 13, height: 13 }} />
              </button>
              <div onClick={() => toggle(h.id)} className={`hub-checkbox ${checked ? "checked" : ""}`}>
                {checked && <Icon.Check />}
              </div>
            </div>
          );
        })}

        {/* weekly insight */}
        <div className="hub-card" style={{ padding: 16, marginTop: 18 }}>
          <div className="serif" style={{ fontSize: 14.5, marginBottom: 12 }}>This week</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 70 }}>
            {last7.map((d) => (
              <div key={d.ds} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: "100%", height: 50, display: "flex", alignItems: "flex-end" }}>
                  <div style={{
                    width: "100%", borderRadius: 5,
                    height: `${Math.max(6, (d.count / maxCount) * 50)}px`,
                    background: d.ds === today ? "var(--gold)" : "var(--elevated)",
                    transition: "height 0.4s ease",
                  }} />
                </div>
                <span style={{ fontSize: 10, color: "var(--ink-faint)" }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <FAB onClick={() => setModalOpen(true)} label="New habit" />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New habit">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" autoFocus placeholder="Habit name (e.g. Meditate)" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addHabit()} />
          <button onClick={addHabit} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>Add habit</button>
        </div>
      </Modal>
    </div>
  );
}

/* ============================================================
   EXPENSE MANAGER
   ============================================================ */
function ExpenseManager(props) {
  const { setView, money, setMoney } = props;
  const [balanceModal, setBalanceModal] = useState(false);
  const [balanceDraft, setBalanceDraft] = useState(String(money.balance || ""));
  const [catModal, setCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: "", allocated: "" });

  const totalAllocated = money.categories.reduce((s, c) => s + Number(c.allocated || 0), 0);
  const remaining = Number(money.balance || 0) - totalAllocated;

  function saveBalance() {
    setMoney({ ...money, balance: Number(balanceDraft) || 0 });
    setBalanceModal(false);
  }
  function openNewCat() {
    setEditingCat(null);
    setCatForm({ name: "", allocated: "" });
    setCatModal(true);
  }
  function openEditCat(c) {
    setEditingCat(c.id);
    setCatForm({ name: c.name, allocated: String(c.allocated) });
    setCatModal(true);
  }
  function saveCat() {
    if (!catForm.name.trim()) return;
    const allocated = Number(catForm.allocated) || 0;
    if (editingCat) {
      setMoney({ ...money, categories: money.categories.map((c) => (c.id === editingCat ? { ...c, name: catForm.name, allocated } : c)) });
    } else {
      setMoney({ ...money, categories: [...money.categories, { id: uid(), name: catForm.name, allocated, color: catColors[money.categories.length % catColors.length] }] });
    }
    setCatModal(false);
  }
  function removeCat(id) {
    setMoney({ ...money, categories: money.categories.filter((c) => c.id !== id) });
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Expense Manager" onBack={() => setView("home")} />

      <div style={{ padding: "8px 20px" }}>
        {/* top summary */}
        <div className="hub-card" style={{ padding: 20, marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5 }}>Total balance</div>
              <div className="serif" style={{ fontSize: 30, marginTop: 4 }}>₪{Number(money.balance || 0).toLocaleString()}</div>
            </div>
            <button onClick={() => { setBalanceDraft(String(money.balance || "")); setBalanceModal(true); }} className="hub-btn" style={{ background: "var(--elevated)", borderRadius: 9, padding: "7px 9px", color: "var(--ink-dim)" }}>
              <Icon.Edit style={{ width: 14, height: 14 }} />
            </button>
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>Allocated</div>
              <div style={{ fontSize: 15, color: "var(--gold)", fontWeight: 600, marginTop: 2 }}>₪{totalAllocated.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--ink-faint)" }}>Remaining</div>
              <div style={{ fontSize: 15, color: remaining < 0 ? palette.rose : palette.sage, fontWeight: 600, marginTop: 2 }}>₪{remaining.toLocaleString()}</div>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <ProgressBar value={totalAllocated} max={Math.max(Number(money.balance || 0), totalAllocated, 1)} color={remaining < 0 ? palette.rose : "var(--gold)"} height={7} />
          </div>
        </div>

        <div className="serif" style={{ fontSize: 15, marginBottom: 10 }}>Categories</div>
        {money.categories.length === 0 && <EmptyState icon={Icon.Coin} title="No categories yet" sub="Allocate your balance across spending categories." />}
        {money.categories.map((c) => (
          <div key={c.id} className="hub-card" style={{ padding: 13, display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: c.color, flexShrink: 0 }} />
            <div style={{ flex: 1 }} onClick={() => openEditCat(c)}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13.5 }}>{c.name}</span>
                <span style={{ fontSize: 13.5, color: "var(--ink-dim)" }}>₪{Number(c.allocated).toLocaleString()}</span>
              </div>
              <div style={{ marginTop: 6 }}>
                <ProgressBar value={c.allocated} max={Math.max(totalAllocated, 1)} color={c.color} height={4} />
              </div>
            </div>
            <button onClick={() => removeCat(c.id)} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)" }}>
              <Icon.Trash style={{ width: 14, height: 14 }} />
            </button>
          </div>
        ))}
      </div>

      <FAB onClick={openNewCat} label="Add category" />

      <Modal open={balanceModal} onClose={() => setBalanceModal(false)} title="Set total balance">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" type="number" autoFocus placeholder="0" value={balanceDraft} onChange={(e) => setBalanceDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveBalance()} />
          <button onClick={saveBalance} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>Save balance</button>
        </div>
      </Modal>

      <Modal open={catModal} onClose={() => setCatModal(false)} title={editingCat ? "Edit category" : "New category"}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" placeholder="Category name (e.g. Clothes)" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
          <input className="hub-input" type="number" placeholder="Allocated amount (₪)" value={catForm.allocated} onChange={(e) => setCatForm({ ...catForm, allocated: e.target.value })} />
          <button onClick={saveCat} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>
            {editingCat ? "Save changes" : "Add category"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
const catColors = [palette.gold, palette.sage, palette.rose, palette.goldSoft, palette.sageDim, palette.goldDim];

/* ============================================================
   CHECKLISTS
   ============================================================ */
function Checklists(props) {
  const { setView, lists, setLists } = props;
  const [activeListId, setActiveListId] = useState(lists[0]?.id || null);
  const [newListModal, setNewListModal] = useState(false);
  const [listName, setListName] = useState("");
  const [taskInput, setTaskInput] = useState("");
  const [poppingId, setPoppingId] = useState(null);

  const activeList = lists.find((l) => l.id === activeListId) || lists[0];

  useEffect(() => {
    if (!activeListId && lists.length) setActiveListId(lists[0].id);
  }, [lists, activeListId]);

  function addList() {
    if (!listName.trim()) return;
    const l = { id: uid(), name: listName.trim(), tasks: [] };
    setLists((prev) => [...prev, l]);
    setActiveListId(l.id);
    setListName("");
    setNewListModal(false);
  }
  function removeList(id) {
    setLists((prev) => prev.filter((l) => l.id !== id));
    if (activeListId === id) setActiveListId(null);
  }
  function addTask() {
    if (!taskInput.trim() || !activeList) return;
    setLists((prev) => prev.map((l) => (l.id === activeList.id ? { ...l, tasks: [...l.tasks, { id: uid(), text: taskInput.trim(), done: false }] } : l)));
    setTaskInput("");
  }
  function toggleTask(taskId) {
    setPoppingId(taskId);
    setLists((prev) => prev.map((l) => (l.id === activeList.id ? { ...l, tasks: l.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) } : l)));
    setTimeout(() => setPoppingId(null), 400);
  }
  function removeTask(taskId) {
    setLists((prev) => prev.map((l) => (l.id === activeList.id ? { ...l, tasks: l.tasks.filter((t) => t.id !== taskId) } : l)));
  }

  const doneCount = activeList ? activeList.tasks.filter((t) => t.done).length : 0;

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Checklists" onBack={() => setView("home")} />

      <div className="hub-scrollbar" style={{ display: "flex", gap: 8, padding: "10px 20px", overflowX: "auto" }}>
        {lists.map((l) => (
          <button key={l.id} onClick={() => setActiveListId(l.id)} className="hub-btn"
            style={{
              padding: "8px 15px", borderRadius: 100, fontSize: 13, whiteSpace: "nowrap",
              background: activeList?.id === l.id ? "var(--gold)" : "var(--card)",
              color: activeList?.id === l.id ? "var(--bg)" : "var(--ink-dim)",
              border: "1px solid " + (activeList?.id === l.id ? "var(--gold)" : "var(--border-soft)"),
              fontWeight: activeList?.id === l.id ? 600 : 400,
            }}>
            {l.name}
          </button>
        ))}
        <button onClick={() => setNewListModal(true)} className="hub-btn" style={{ padding: "8px 12px", borderRadius: 100, background: "transparent", border: "1px dashed var(--border)", color: "var(--ink-faint)", display: "flex", alignItems: "center", gap: 4, fontSize: 13 }}>
          <Icon.Plus style={{ width: 12, height: 12 }} /> List
        </button>
      </div>

      {!activeList && (
        <EmptyState icon={Icon.List} title="No lists yet" sub="Create your first checklist for school, shopping, or personal goals." />
      )}

      {activeList && (
        <div style={{ padding: "8px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>{doneCount}/{activeList.tasks.length} completed</span>
            <button onClick={() => removeList(activeList.id)} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
              <Icon.Trash style={{ width: 12, height: 12 }} /> Delete list
            </button>
          </div>
          {activeList.tasks.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <ProgressBar value={doneCount} max={activeList.tasks.length} color="var(--gold)" />
            </div>
          )}

          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input className="hub-input" placeholder="Add a task..." value={taskInput} onChange={(e) => setTaskInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTask()} />
            <button onClick={addTask} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 10, padding: "0 16px", fontWeight: 600 }}>Add</button>
          </div>

          {activeList.tasks.filter((t) => !t.done).map((t) => (
            <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} onDelete={() => removeTask(t.id)} popping={poppingId === t.id} />
          ))}
          {activeList.tasks.some((t) => t.done) && (
            <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5, margin: "16px 0 8px" }}>Done</div>
          )}
          {activeList.tasks.filter((t) => t.done).map((t) => (
            <TaskRow key={t.id} task={t} onToggle={() => toggleTask(t.id)} onDelete={() => removeTask(t.id)} popping={poppingId === t.id} />
          ))}
        </div>
      )}

      <Modal open={newListModal} onClose={() => setNewListModal(false)} title="New checklist">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" autoFocus placeholder="List name (e.g. Shopping)" value={listName} onChange={(e) => setListName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addList()} />
          <button onClick={addList} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>Create list</button>
        </div>
      </Modal>
    </div>
  );
}

function TaskRow({ task, onToggle, onDelete, popping }) {
  return (
    <div className="hub-card" style={{ padding: 13, display: "flex", alignItems: "center", gap: 12, marginBottom: 7, opacity: task.done ? 0.5 : 1, transition: "opacity 0.3s ease" }}>
      <div onClick={onToggle} className={`hub-checkbox ${task.done ? "checked" : ""}`} style={popping ? { animation: "hubPop 0.4s ease" } : {}}>
        {task.done && <Icon.Check />}
      </div>
      <span style={{ flex: 1, fontSize: 14, textDecoration: task.done ? "line-through" : "none", color: task.done ? "var(--ink-faint)" : "var(--ink)" }}>{task.text}</span>
      <button onClick={onDelete} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)" }}>
        <Icon.Trash style={{ width: 14, height: 14 }} />
      </button>
    </div>
  );
}

/* ============================================================
   MOOD TRACKER
   ============================================================ */
const MOOD_LABELS = { 1: "Rough", 2: "Low", 3: "Okay", 4: "Good", 5: "Great" };
const MOOD_COLORS = { 1: palette.rose, 2: "#a8806f", 3: palette.goldDim, 4: palette.sage, 5: palette.sageDim };
const MOOD_FACES = { 1: "😔", 2: "😕", 3: "😐", 4: "🙂", 5: "😄" };

function MoodTracker(props) {
  const { setView, moodLog, setMoodLog } = props;
  const today = todayStr();
  const todayEntry = moodLog[today];
  const [note, setNote] = useState(todayEntry?.note || "");

  function logMood(value) {
    setMoodLog((prev) => ({ ...prev, [today]: { value, note } }));
  }
  function saveNote() {
    if (!todayEntry) return;
    setMoodLog((prev) => ({ ...prev, [today]: { ...prev[today], note } }));
  }

  const last14 = useMemo(() => {
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      days.push({ ds, entry: moodLog[ds] });
    }
    return days;
  }, [moodLog]);

  const avg = useMemo(() => {
    const vals = last14.map((d) => d.entry?.value).filter(Boolean);
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
  }, [last14]);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Mood Tracker" onBack={() => setView("home")} />

      <div style={{ padding: "8px 20px" }}>
        <div className="hub-card" style={{ padding: 20, marginBottom: 18, textAlign: "center" }}>
          <div className="serif" style={{ fontSize: 15, marginBottom: 14 }}>How are you, today?</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
            {[1, 2, 3, 4, 5].map((v) => (
              <button key={v} onClick={() => logMood(v)} className="hub-btn"
                style={{
                  width: 46, height: 46, borderRadius: "50%", fontSize: 21,
                  background: todayEntry?.value === v ? `${MOOD_COLORS[v]}33` : "var(--bg-soft)",
                  border: "1.5px solid " + (todayEntry?.value === v ? MOOD_COLORS[v] : "var(--border)"),
                  transform: todayEntry?.value === v ? "scale(1.08)" : "scale(1)",
                }}>
                {MOOD_FACES[v]}
              </button>
            ))}
          </div>
          {todayEntry && (
            <div style={{ marginTop: 16 }}>
              <textarea className="hub-input" placeholder="What's on your mind? (optional)" rows={2} value={note}
                onChange={(e) => setNote(e.target.value)} onBlur={saveNote} style={{ resize: "none", textAlign: "left" }} />
            </div>
          )}
        </div>

        <div className="hub-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div className="serif" style={{ fontSize: 14.5 }}>Last 14 days</div>
            {avg && <span style={{ fontSize: 12, color: "var(--ink-faint)" }}>avg {avg}/5</span>}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 80 }}>
            {last14.map((d) => (
              <div key={d.ds} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: "100%", height: 60, display: "flex", alignItems: "flex-end" }}>
                  <div style={{
                    width: "100%", borderRadius: 4,
                    height: d.entry ? `${(d.entry.value / 5) * 60}px` : "3px",
                    background: d.entry ? MOOD_COLORS[d.entry.value] : "var(--border-soft)",
                    transition: "height 0.4s ease",
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* recent notes */}
        {last14.filter((d) => d.entry?.note).reverse().slice(0, 5).length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Notes</div>
            {last14.filter((d) => d.entry?.note).reverse().slice(0, 5).map((d) => (
              <div key={d.ds} className="hub-card" style={{ padding: 12, marginBottom: 7 }}>
                <div style={{ fontSize: 11, color: "var(--ink-faint)", marginBottom: 3 }}>{fmtDate(d.ds)} · {MOOD_LABELS[d.entry.value]}</div>
                <div style={{ fontSize: 13, color: "var(--ink-dim)" }}>{d.entry.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   GOALS
   ============================================================ */
function Goals(props) {
  const { setView, goals, setGoals } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", target: "", current: "0" });

  function add() {
    if (!form.title.trim()) return;
    setGoals((prev) => [...prev, { id: uid(), title: form.title, target: Number(form.target) || 1, current: Number(form.current) || 0, done: false }]);
    setForm({ title: "", target: "", current: "0" });
    setModalOpen(false);
  }
  function updateProgress(id, delta) {
    setGoals((prev) => prev.map((g) => {
      if (g.id !== id) return g;
      const current = Math.max(0, Math.min(g.target, g.current + delta));
      return { ...g, current, done: current >= g.target };
    }));
  }
  function remove(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  const active = goals.filter((g) => !g.done);
  const done = goals.filter((g) => g.done);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Goals" onBack={() => setView("home")} />
      <div style={{ padding: "8px 20px" }}>
        {goals.length === 0 && <EmptyState icon={Icon.Target} title="No goals yet" sub="Set a personal goal and track your progress toward it." />}
        {active.map((g) => (
          <GoalRow key={g.id} goal={g} onProgress={(d) => updateProgress(g.id, d)} onDelete={() => remove(g.id)} />
        ))}
        {done.length > 0 && (
          <>
            <div style={{ fontSize: 11.5, color: "var(--ink-faint)", textTransform: "uppercase", letterSpacing: 0.5, margin: "18px 0 8px" }}>Completed</div>
            {done.map((g) => (
              <GoalRow key={g.id} goal={g} onProgress={(d) => updateProgress(g.id, d)} onDelete={() => remove(g.id)} />
            ))}
          </>
        )}
      </div>
      <FAB onClick={() => setModalOpen(true)} label="New goal" />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New goal">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input className="hub-input" placeholder="Goal (e.g. Read 12 books this year)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="hub-input" type="number" placeholder="Target number (e.g. 12)" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
          <button onClick={add} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 12, padding: "12px 0", fontWeight: 600, fontSize: 14 }}>Add goal</button>
        </div>
      </Modal>
    </div>
  );
}

function GoalRow({ goal, onProgress, onDelete }) {
  return (
    <div className="hub-card" style={{ padding: 15, marginBottom: 10, opacity: goal.done ? 0.6 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 14, textDecoration: goal.done ? "line-through" : "none" }}>{goal.title}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-faint)", marginTop: 2 }}>{goal.current} / {goal.target}{goal.done ? " · Complete" : ""}</div>
        </div>
        <button onClick={onDelete} className="hub-btn" style={{ background: "transparent", color: "var(--ink-faint)" }}>
          <Icon.Trash style={{ width: 14, height: 14 }} />
        </button>
      </div>
      <ProgressBar value={goal.current} max={goal.target} color={goal.done ? palette.sage : "var(--gold)"} />
      {!goal.done && (
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button onClick={() => onProgress(-1)} className="hub-btn" style={{ flex: 1, background: "var(--bg-soft)", border: "1px solid var(--border)", borderRadius: 9, padding: "7px 0", color: "var(--ink-dim)", fontSize: 13 }}>−</button>
          <button onClick={() => onProgress(1)} className="hub-btn" style={{ flex: 1, background: "var(--gold)", borderRadius: 9, padding: "7px 0", color: "var(--bg)", fontSize: 13, fontWeight: 600 }}>+1 Progress</button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ACHIEVEMENTS
   ============================================================ */
function Achievements(props) {
  const { setView, unlockedBadges } = props;
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Achievements" onBack={() => setView("home")} />
      <div style={{ padding: "8px 20px" }}>
        <div style={{ fontSize: 12.5, color: "var(--ink-faint)", marginBottom: 16 }}>
          {unlockedBadges.length} of {BADGE_DEFS.length} unlocked
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {BADGE_DEFS.map((b) => {
            const unlocked = unlockedBadges.includes(b.id);
            const BIcon = b.icon;
            return (
              <div key={b.id} className="hub-card" style={{ padding: 14, opacity: unlocked ? 1 : 0.45 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%", marginBottom: 10,
                  background: unlocked ? "rgba(201,163,104,0.15)" : "var(--bg-soft)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <BIcon style={{ width: 17, height: 17, color: unlocked ? "var(--gold)" : "var(--ink-faint)" }} />
                </div>
                <div style={{ fontSize: 13, marginBottom: 3 }}>{b.label}</div>
                <div style={{ fontSize: 11, color: "var(--ink-faint)", lineHeight: 1.4 }}>{b.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SETTINGS
   ============================================================ */
function Settings(props) {
  const { setView, profile, setProfile, theme, setTheme } = props;
  const [name, setName] = useState(profile.name);

  const accents = [
    { id: "gold", label: "Gold", color: palette.gold },
    { id: "sage", label: "Sage", color: palette.sage },
    { id: "rose", label: "Rose", color: palette.rose },
  ];

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", paddingBottom: 100 }}>
      <SectionHeader title="Settings" onBack={() => setView("home")} />
      <div style={{ padding: "8px 20px" }}>
        <div className="hub-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: "var(--ink-faint)", marginBottom: 8 }}>Your name</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="hub-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            <button onClick={() => setProfile({ ...profile, name: name.trim() })} className="hub-btn" style={{ background: "var(--gold)", color: "var(--bg)", borderRadius: 10, padding: "0 16px", fontWeight: 600, fontSize: 13 }}>Save</button>
          </div>
        </div>

        <div className="hub-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-faint)", marginBottom: 10 }}>Accent color</div>
          <div style={{ display: "flex", gap: 10 }}>
            {accents.map((a) => (
              <button key={a.id} onClick={() => setTheme(a.id)} className="hub-btn"
                style={{
                  flex: 1, padding: "12px 0", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 7,
                  background: "var(--bg-soft)", border: "1.5px solid " + (theme === a.id ? a.color : "var(--border)"),
                }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: a.color }} />
                <span style={{ fontSize: 11.5, color: "var(--ink-dim)" }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 28, fontSize: 11.5, color: "var(--ink-faint)" }}>
          Your data is saved automatically and privately.
        </div>
      </div>
    </div>
  );
}
