import { useState, useRef, useEffect } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  AreaChart, Area,
} from "recharts";

/* ─── DATA ─────────────────────────────────────────────────────────────────── */
const PERSONAS = {
  conservative: { label: "Conservative Investor", icon: "🛡️", color: "#10b981", desc: "Prefers safety over returns. Low risk appetite." },
  growth: { label: "Growth Seeker", icon: "📈", color: "#3b82f6", desc: "Balances growth with manageable risk." },
  debt_reducer: { label: "Debt Reducer", icon: "💳", color: "#f59e0b", desc: "Focused on eliminating liabilities fast." },
  retirement: { label: "Retirement Planner", icon: "🏖️", color: "#8b5cf6", desc: "Long-term wealth preservation oriented." },
  high_risk: { label: "High-Risk Trader", icon: "🚀", color: "#ef4444", desc: "Aggressive growth, high volatility tolerance." },
  family: { label: "Family Security Planner", icon: "👨‍👩‍👧", color: "#06b6d4", desc: "Prioritizes family protection and stability." },
};

const PRODUCTS = [
  { id: 1, name: "Term Life Insurance", category: "Insurance", icon: "🛡️", riskLevel: "Low", baseROI: 0, color: "#10b981", personas: ["conservative", "family", "retirement"], description: "Pure life cover with high sum assured at low premium." },
  { id: 2, name: "Equity Mutual Fund", category: "Investment", icon: "📊", riskLevel: "High", baseROI: 14, color: "#3b82f6", personas: ["growth", "high_risk"], description: "Market-linked returns with professional fund management." },
  { id: 3, name: "SIP Plan (Index Fund)", category: "Investment", icon: "🔄", riskLevel: "Medium", baseROI: 12, color: "#8b5cf6", personas: ["growth", "retirement", "conservative"], description: "Systematic Investment Plan in diversified index funds." },
  { id: 4, name: "Health Insurance", category: "Insurance", icon: "🏥", riskLevel: "Low", baseROI: 0, color: "#06b6d4", personas: ["family", "conservative", "retirement"], description: "Comprehensive medical coverage for you and family." },
  { id: 5, name: "Debt Consolidation Loan", category: "Loan", icon: "💰", riskLevel: "Medium", baseROI: -11, color: "#f59e0b", personas: ["debt_reducer"], description: "Consolidate high-interest debts into a single EMI." },
  { id: 6, name: "PPF", category: "Tax Saving", icon: "🏦", riskLevel: "Low", baseROI: 7.1, color: "#ec4899", personas: ["conservative", "retirement", "family"], description: "Government-backed tax-free long-term savings." },
  { id: 7, name: "ELSS Fund", category: "Tax Saving", icon: "📋", riskLevel: "Medium", baseROI: 13, color: "#f97316", personas: ["growth", "conservative"], description: "Tax saving with equity exposure & 3-year lock-in." },
  { id: 8, name: "Child Education Plan", category: "Insurance", icon: "🎓", riskLevel: "Low", baseROI: 9, color: "#14b8a6", personas: ["family"], description: "Secure your child's future education corpus." },
  { id: 9, name: "Gold ETF", category: "Investment", icon: "🥇", riskLevel: "Medium", baseROI: 8, color: "#eab308", personas: ["conservative", "family"], description: "Digital gold investment for portfolio diversification." },
  { id: 10, name: "Aggressive Hybrid Fund", category: "Investment", icon: "⚡", riskLevel: "High", baseROI: 16, color: "#ef4444", personas: ["high_risk", "growth"], description: "High equity allocation for aggressive wealth building." },
];

/* ─── HELPERS ───────────────────────────────────────────────────────────────── */
function classifyPersona(d) {
  const s = { conservative: 0, growth: 0, debt_reducer: 0, retirement: 0, high_risk: 0, family: 0 };
  if (d.riskTolerance <= 3) s.conservative += 3;
  if (d.riskTolerance >= 8) s.high_risk += 3;
  if (d.riskTolerance >= 5 && d.riskTolerance <= 7) s.growth += 2;
  if (d.debtAmount > d.income * 0.3) s.debt_reducer += 4;
  if (d.age >= 50 || d.retirementAge - d.age <= 15) s.retirement += 3;
  if (d.dependents >= 2) s.family += 3;
  if (d.primaryGoal === "wealth") s.growth += 2;
  if (d.primaryGoal === "security") s.conservative += 2;
  if (d.primaryGoal === "retirement") s.retirement += 3;
  if (d.primaryGoal === "family") s.family += 3;
  if (d.age < 30 && d.riskTolerance >= 6) s.high_risk += 1;
  if (d.age > 40 && d.dependents > 0) s.family += 1;
  return Object.entries(s).sort((a, b) => b[1] - a[1])[0][0];
}

function calcHealth(d) {
  let sc = 0;
  const sr = d.savings / d.income;
  if (sr >= 0.3) sc += 25; else if (sr >= 0.2) sc += 18; else if (sr >= 0.1) sc += 10; else sc += 3;
  const dr = d.debtAmount / (d.income * 12);
  if (dr < 0.1) sc += 25; else if (dr < 0.3) sc += 15; else if (dr < 0.5) sc += 8;
  if (d.hasInsurance) sc += 20;
  if (d.investments > d.income * 2) sc += 15; else if (d.investments > d.income) sc += 10; else if (d.investments > 0) sc += 5;
  const em = d.emergencyFund / d.expenses;
  if (em >= 6) sc += 15; else if (em >= 3) sc += 8; else sc += 2;
  return Math.min(100, sc);
}

function matchProducts(persona, d) {
  return PRODUCTS.map(p => {
    let sc = p.personas.includes(persona) ? 50 : 0;
    if (p.riskLevel === "Low" && d.riskTolerance <= 4) sc += 20;
    if (p.riskLevel === "Medium" && d.riskTolerance >= 4 && d.riskTolerance <= 7) sc += 20;
    if (p.riskLevel === "High" && d.riskTolerance >= 7) sc += 20;
    if (p.category === "Insurance" && d.age > 30) sc += 10;
    if (p.category === "Tax Saving" && d.income > 50000) sc += 15;
    return { ...p, matchScore: Math.min(99, sc + Math.floor(Math.random() * 8)) };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 6);
}

function projectGrowth(inv, roi, yrs) {
  return Array.from({ length: yrs + 1 }, (_, i) => ({ y: `Y${i}`, v: Math.round(inv * Math.pow(1 + roi / 100, i)) }));
}

function fc(v) {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
}

function genReport(u, prods) {
  const t = `FINGENIE AI — FINANCIAL PROPOSAL\n${"=".repeat(36)}\n${new Date().toLocaleDateString("en-IN")}\n\nPROFILE\nName:${u.name || "N/A"} Age:${u.age} ${u.maritalStatus} Dependents:${u.dependents} Goal:${u.primaryGoal} Insurance:${u.hasInsurance ? "Yes" : "No"}\n\nFINANCIALS\nIncome:₹${u.income}/mo Expenses:₹${u.expenses}/mo Savings:₹${u.savings}/mo\nInvestments:₹${u.investments} Emergency:₹${u.emergencyFund} Debt:₹${u.debtAmount}\n\nAI ANALYSIS\nPersona:${PERSONAS[u.persona]?.label} Health:${u.healthScore}/100 Risk:${u.riskTolerance}/10\n\nTOP PRODUCTS\n${prods.slice(0, 5).map((p, i) => `${i + 1}.${p.name} — ${p.matchScore}% match | ${p.riskLevel} risk${p.baseROI > 0 ? ` | ~${p.baseROI}% ROI` : ""}\n  ${p.description}`).join("\n")}\n\nDISCLAIMER: AI-generated. Not financial advice.\n© ${new Date().getFullYear()} FinGenie AI`;
  const b = new Blob([t], { type: "text/plain" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `FinGenie_${u.name || "Report"}.txt`; a.click();
}

/* ─── SMALL COMPONENTS ──────────────────────────────────────────────────────── */
function HealthMeter({ score }) {
  const color = score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#ef4444";
  const C = 2 * Math.PI * 44, off = C - (score / 100) * C;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg viewBox="0 0 110 110" style={{ width: "min(120px,30vw)", height: "min(120px,30vw)" }}>
        <circle cx="55" cy="55" r="44" fill="none" stroke="#1e293b" strokeWidth="10" />
        <circle cx="55" cy="55" r="44" fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={C} strokeDashoffset={off} strokeLinecap="round"
          transform="rotate(-90 55 55)" style={{ transition: "stroke-dashoffset 1.4s ease" }} />
        <text x="55" y="50" textAnchor="middle" fill="white" fontSize="22" fontWeight="800">{score}</text>
        <text x="55" y="66" textAnchor="middle" fill="#64748b" fontSize="10">/100</text>
      </svg>
      <span style={{ color, fontWeight: 700, fontSize: 12 }}>{score >= 70 ? "Excellent" : score >= 40 ? "Moderate" : "Needs Work"}</span>
    </div>
  );
}

function RiskGauge({ level }) {
  const color = level <= 3 ? "#10b981" : level <= 6 ? "#f59e0b" : "#ef4444";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg viewBox="0 0 110 60" style={{ width: "min(120px,32vw)", height: "min(65px,18vw)" }}>
        <path d="M8 55 A47 47 0 0 1 102 55" fill="none" stroke="#1e293b" strokeWidth="12" strokeLinecap="round" />
        <path d="M8 55 A47 47 0 0 1 102 55" fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={`${(level / 10) * 148} 148`} style={{ transition: "stroke-dasharray 1.4s ease" }} />
        <text x="55" y="48" textAnchor="middle" fill="white" fontSize="16" fontWeight="800">{level}/10</text>
      </svg>
      <span style={{ color, fontWeight: 700, fontSize: 12 }}>{level <= 3 ? "Conservative" : level <= 6 ? "Balanced" : "Aggressive"}</span>
    </div>
  );
}

function ProductCard({ product, userData }) {
  const [open, setOpen] = useState(false);
  const growth = product.baseROI > 0 ? projectGrowth(userData.savings * 2, product.baseROI, 5) : null;
  const reasons = [
    product.personas.includes(userData.persona) && `✓ Matches your ${PERSONAS[userData.persona]?.label} profile`,
    product.riskLevel === "Low" && userData.riskTolerance <= 5 && "✓ Aligns with your low-risk preference",
    product.riskLevel === "High" && userData.riskTolerance >= 7 && "✓ Suits your aggressive risk appetite",
    product.category === "Tax Saving" && userData.income > 40000 && "✓ Optimises your tax liability",
    product.category === "Insurance" && "✓ Provides essential financial protection",
    product.baseROI > 10 && "✓ Strong return potential for wealth building",
  ].filter(Boolean);
  return (
    <div onClick={() => setOpen(!open)} style={{ background: "linear-gradient(135deg,rgba(30,41,59,0.95),rgba(15,23,42,0.98))", border: `1px solid ${product.color}40`, borderRadius: 14, padding: 16, cursor: "pointer", transition: "transform 0.2s,box-shadow 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 30px ${product.color}25`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>{product.icon}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product.name}</div>
            <span style={{ fontSize: 10, color: product.color, background: `${product.color}20`, padding: "2px 8px", borderRadius: 20, fontWeight: 600 }}>{product.category}</span>
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: product.color, lineHeight: 1 }}>{product.matchScore}%</div>
          <div style={{ fontSize: 9, color: "#64748b" }}>MATCH</div>
        </div>
      </div>
      <div style={{ height: 5, background: "#1e293b", borderRadius: 3, marginBottom: 10, overflow: "hidden" }}>
        <div style={{ width: `${product.matchScore}%`, height: "100%", background: `linear-gradient(90deg,${product.color},${product.color}80)`, borderRadius: 3, transition: "width 1s ease" }} />
      </div>
      <p style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, marginBottom: 8 }}>{product.description}</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, background: "#0f172a", color: "#94a3b8", border: "1px solid #334155" }}>Risk: {product.riskLevel}</span>
        {product.baseROI > 0 && <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, background: "#0f172a", color: "#10b981", border: "1px solid #10b98130" }}>~{product.baseROI}% p.a.</span>}
      </div>
      {open && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${product.color}25` }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#c4b5fd", marginBottom: 8 }}>🧠 Why this suits you</p>
          {reasons.map((r, i) => <p key={i} style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4, lineHeight: 1.5 }}>{r}</p>)}
          {growth && (<>
            <p style={{ fontSize: 10, color: "#64748b", marginTop: 10, marginBottom: 5 }}>5-Year Growth Projection</p>
            <ResponsiveContainer width="100%" height={80}>
              <AreaChart data={growth}>
                <defs><linearGradient id={`g${product.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={product.color} stopOpacity={0.3} /><stop offset="95%" stopColor={product.color} stopOpacity={0} /></linearGradient></defs>
                <Area type="monotone" dataKey="v" stroke={product.color} fill={`url(#g${product.id})`} strokeWidth={2} dot={false} />
                <Tooltip formatter={v => fc(v)} contentStyle={{ background: "#0f172a", border: "none", borderRadius: 8, color: "#f1f5f9", fontSize: 10 }} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#64748b", marginTop: 4 }}>
              <span>Start: {fc(growth[0].v)}</span><span style={{ color: product.color, fontWeight: 700 }}>Year 5: {fc(growth[5].v)}</span>
            </div>
          </>)}
        </div>
      )}
    </div>
  );
}

function ChatAdvisor({ userData }) {
  const [msgs, setMsgs] = useState(() => {
    const saved = localStorage.getItem("fingenie_chat");
    return saved ? JSON.parse(saved) : [{ r: "ai", t: `Hi! I'm FinGenie 🧞 You're a **${PERSONAS[userData.persona]?.label}** with a health score of **${userData.healthScore}/100**. What would you like to know?` }];
  });
  const [inp, setInp] = useState(""); const [load, setLoad] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("fingenie_chat", JSON.stringify(msgs));
  }, [msgs]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  const send = async () => {
    if (!inp.trim() || load) return;
    const q = inp.trim(); setInp(""); setLoad(true);
    setMsgs(p => [...p, { r: "user", t: q }]);
    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          persona: userData.persona,
          healthScore: userData.healthScore
        })
      });
      const d = await res.json();
      setMsgs(p => [...p, { r: "ai", t: d.reply || "Happy to help with your finances!" }]);
    } catch { 
      setMsgs(p => [...p, { r: "ai", t: "I'm having trouble reaching the advisory engine. Please ensure the backend is running!" }]); 
    }
    setLoad(false);
  };

  const clearChat = () => {
    const startMsg = [{ r: "ai", t: `Hi! I'm FinGenie 🧞 You're a **${PERSONAS[userData.persona]?.label}** with a health score of **${userData.healthScore}/100**. What would you like to know?` }];
    setMsgs(startMsg);
    localStorage.setItem("fingenie_chat", JSON.stringify(startMsg));
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", background: "rgba(15,23,42,0.9)", border: "1px solid #1e293b", borderRadius: 14, overflow: "hidden", height: "100%", minHeight: 380 }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(99,102,241,0.08)", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>🤖</div>
          <div><div style={{ fontWeight: 700, color: "#f1f5f9", fontSize: 13 }}>FinGenie AI Advisor</div><div style={{ fontSize: 10, color: "#10b981" }}>● AI Backend Online</div></div>
        </div>
        <button onClick={clearChat} title="Clear conversation" style={{ background: "transparent", border: "none", color: "#64748b", cursor: "pointer", fontSize: 11, fontWeight: 600 }}>CLEAR</button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.r === "user" ? "flex-end" : "flex-start" }}>
            <div style={{ maxWidth: "82%", padding: "9px 13px", borderRadius: m.r === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: m.r === "user" ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "#1e293b", color: "#f1f5f9", fontSize: 13, lineHeight: 1.6, border: m.r === "ai" ? "1px solid #334155" : "none" }}>{m.t}</div>
          </div>
        ))}
        {load && <div style={{ display: "flex", gap: 4, padding: "9px 12px", background: "#1e293b", borderRadius: "14px 14px 14px 4px", width: "fit-content", border: "1px solid #334155" }}>
          {[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", display: "inline-block", animation: `bop 1.2s ${i * 0.2}s infinite` }} />)}
        </div>}
        <div ref={endRef} />
      </div>
      <div style={{ padding: 10, borderTop: "1px solid #1e293b", display: "flex", gap: 8, flexShrink: 0 }}>
        <input value={inp} onChange={e => setInp(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask about investments, insurance, tax..."
          style={{ flex: 1, background: "#0f172a", border: "1px solid #334155", borderRadius: 10, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", fontFamily: "inherit", minWidth: 0 }} />
        <button onClick={send} disabled={load} style={{ padding: "9px 14px", borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "white", cursor: "pointer", fontWeight: 700, fontSize: 14, opacity: load ? 0.5 : 1, flexShrink: 0 }}>➤</button>
      </div>
    </div>
  );
}

function ScenarioSim({ userData }) {
  const [sc, setSc] = useState("income"); const [adj, setAdj] = useState(20);
  const base = userData.healthScore;
  const opts = { income: "💰 Income Rise", job: "😰 Job Loss", rate: "📈 Rate Hike", retire: "🏖️ Early Retire" };
  const sim = {
    income: { cur: fc(userData.income), proj: fc(Math.round(userData.income * (1 + adj / 100))), delta: Math.round(adj / 3) },
    job: { cur: `${Math.round(userData.emergencyFund / userData.expenses)}mo fund`, proj: "₹0 income", delta: -30 },
    rate: { cur: "Current EMI", proj: "+13% EMI rise", delta: -8 },
    retire: { cur: "Standard corpus", proj: "Reduced corpus", delta: -5 },
  }[sc];
  const chart = [{ n: "Now", v: base, f: "#6366f1" }, { n: "After", v: Math.max(0, Math.min(100, base + sim.delta)), f: sim.delta >= 0 ? "#10b981" : "#ef4444" }];
  return (
    <div style={{ background: "rgba(15,23,42,0.9)", border: "1px solid #1e293b", borderRadius: 14, padding: 16, height: "100%" }}>
      <p style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 12 }}>🔮 Scenario Simulator</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {Object.entries(opts).map(([k, v]) => (
          <button key={k} onClick={() => setSc(k)} style={{ padding: "6px 12px", borderRadius: 8, border: sc === k ? "1px solid #6366f1" : "1px solid #334155", background: sc === k ? "rgba(99,102,241,0.2)" : "#0f172a", color: sc === k ? "#a5b4fc" : "#94a3b8", cursor: "pointer", fontSize: 12, fontWeight: sc === k ? 700 : 400, fontFamily: "inherit", transition: "all 0.2s" }}>{v}</button>
        ))}
      </div>
      {sc === "income" && <div style={{ marginBottom: 10 }}>
        <p style={{ fontSize: 11, color: "#94a3b8", marginBottom: 5 }}>Increase by: <b style={{ color: "#6366f1" }}>{adj}%</b></p>
        <input type="range" min={5} max={100} value={adj} onChange={e => setAdj(Number(e.target.value))} style={{ width: "100%", accentColor: "#6366f1" }} />
      </div>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <div style={{ background: "#0f172a", borderRadius: 10, padding: 12, border: "1px solid #334155" }}><p style={{ fontSize: 9, color: "#64748b", marginBottom: 3 }}>CURRENT</p><p style={{ fontSize: 15, fontWeight: 800, color: "#94a3b8" }}>{sim.cur}</p></div>
        <div style={{ background: "#0f172a", borderRadius: 10, padding: 12, border: `1px solid ${sim.delta >= 0 ? "#10b98140" : "#ef444440"}` }}><p style={{ fontSize: 9, color: "#64748b", marginBottom: 3 }}>PROJECTED</p><p style={{ fontSize: 15, fontWeight: 800, color: sim.delta >= 0 ? "#10b981" : "#ef4444" }}>{sim.proj}</p></div>
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <BarChart data={chart} barSize={38}><XAxis dataKey="n" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} hide /><Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: 8, color: "#f1f5f9", fontSize: 11 }} /><Bar dataKey="v" radius={[6, 6, 0, 0]}>{chart.map((e, i) => <Cell key={i} fill={e.f} />)}</Bar></BarChart>
      </ResponsiveContainer>
      <p style={{ fontSize: 10, color: "#64748b", textAlign: "center", marginTop: 4 }}>Health Score Impact</p>
    </div>
  );
}

/* ─── MAIN APP ───────────────────────────────────────────────────────────────── */
export default function App() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [ud, setUd] = useState({
    name: "", age: 28, maritalStatus: "single", dependents: 0, careerStage: "mid",
    income: 80000, expenses: 50000, savings: 30000, investments: 200000, debtAmount: 100000, emergencyFund: 90000, hasInsurance: false,
    primaryGoal: "wealth", riskTolerance: 5, retirementAge: 60,
    persona: null, healthScore: null, products: [],
  });

  const up = (f, v) => setUd(p => ({ ...p, [f]: v }));

  const apiPredict = async (data) => {
    try {
      const res = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.status === "success") {
        return {
          persona: result.persona,
          healthScore: result.healthScore,
        };
      }
    } catch (err) {
      console.error("Backend prediction failed, using local fallback.", err);
    }
    return {
      persona: classifyPersona(data),
      healthScore: calcHealth(data),
    };
  };

  const compute = async () => {
    const sv = Math.max(0, ud.income - ud.expenses);
    const d = { ...ud, savings: sv };
    
    // API Call
    const { persona, healthScore } = await apiPredict(d);
    const products = matchProducts(persona, d);
    
    setUd({ ...d, persona, healthScore, products });
    setDone(true); setStep(4);
  };

  const recompute = async (next) => {
    const sv = Math.max(0, next.income - next.expenses);
    const d = { ...next, savings: sv };
    
    // API Call
    const { persona, healthScore } = await apiPredict(d);
    const products = matchProducts(persona, d);
    
    setUd({ ...d, persona, healthScore, products });
  };

  /* chart data */
  const assetData = [
    { name: "Savings", value: ud.savings * 12, color: "#6366f1" },
    { name: "Investments", value: ud.investments, color: "#10b981" },
    { name: "Emergency", value: ud.emergencyFund, color: "#f59e0b" },
    { name: "Debt", value: ud.debtAmount, color: "#ef4444" },
  ].filter(d => d.value > 0);

  const incExp = [
    { m: "Income", v: ud.income, fill: "#10b981" },
    { m: "Expenses", v: ud.expenses, fill: "#ef4444" },
    { m: "Savings", v: Math.max(0, ud.income - ud.expenses), fill: "#6366f1" },
  ];

  const radarData = [
    { s: "Savings", v: Math.min(100, (ud.savings / ud.income) * 200) },
    { s: "Invest", v: Math.min(100, (ud.investments / (ud.income * 12)) * 50) },
    { s: "Insurance", v: ud.hasInsurance ? 80 : 20 },
    { s: "Emergency", v: Math.min(100, (ud.emergencyFund / (ud.expenses * 6)) * 100) },
    { s: "Debt", v: Math.max(0, 100 - (ud.debtAmount / (ud.income * 6)) * 100) },
  ];

  /* shared style tokens */
  const card = { background: "linear-gradient(135deg,rgba(30,41,59,0.95),rgba(15,23,42,0.98))", border: "1px solid #1e293b", borderRadius: 14, padding: 20 };
  const inp = { width: "100%", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: "11px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", fontFamily: "inherit", display: "block" };
  const lbl = { fontSize: 11, color: "#64748b", marginBottom: 6, display: "block", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" };
  const btn = { padding: "13px 28px", borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14, fontFamily: "inherit", transition: "opacity 0.2s" };
  const btnGhost = { ...btn, background: "#1e293b", border: "1px solid #334155" };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "linear-gradient(135deg,#020617 0%,#0f172a 55%,#1e1b4b 100%)", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#f1f5f9", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { width: 100%; }
        body { overflow-x: hidden; }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#334155;border-radius:4px}
        input[type=range]{-webkit-appearance:none;height:5px;border-radius:3px;background:#1e293b;outline:none;width:100%;cursor:pointer}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#6366f1;cursor:pointer;box-shadow:0 0 0 3px rgba(99,102,241,0.2)}
        select option{background:#0f172a}
        input:focus,select:focus{border-color:#6366f1!important;outline:none}
        @keyframes bop{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
        @keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        .rise{animation:rise 0.4s ease both}

        /* ══ LAYOUT SYSTEM ══
           The entire layout uses CSS Grid with responsive columns.
           No fixed widths — everything is percentage-based. */

        .wrap { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 24px; }

        /* 2-col grid — becomes 1-col on small screens */
        .g2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        /* 3-col grid */
        .g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        /* 6-col stat grid, wraps to 3-col then 2-col */
        .g6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
        /* product grid — 3 cols on big, 2 on medium, 1 on small */
        .gp { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        /* scenario+chat side by side */
        .g2chat { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

        /* ══ BREAKPOINTS ══ */
        @media (max-width: 1024px) {
          .gp { grid-template-columns: repeat(2, 1fr); }
          .g3 { grid-template-columns: repeat(2, 1fr); }
          .g6 { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .wrap { padding: 0 16px; }
          .g2 { grid-template-columns: 1fr; }
          .g3 { grid-template-columns: 1fr 1fr; }
          .g6 { grid-template-columns: repeat(3, 1fr); }
          .gp { grid-template-columns: 1fr 1fr; }
          .g2chat { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .wrap { padding: 0 12px; }
          .g3 { grid-template-columns: 1fr; }
          .g6 { grid-template-columns: repeat(2, 1fr); }
          .gp { grid-template-columns: 1fr; }
          .hide-mobile { display: none; }
        }
      `}</style>

      {/* ── BACKGROUND ORBS ── */}
      <div aria-hidden style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "5%", left: "-5%", width: "40vw", height: "40vw", maxWidth: 400, maxHeight: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.08),transparent 70%)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "-5%", width: "35vw", height: "35vw", maxWidth: 350, maxHeight: 350, borderRadius: "50%", background: "radial-gradient(circle,rgba(16,185,129,0.06),transparent 70%)", filter: "blur(60px)" }} />
      </div>

      {/* ══ HEADER ══ */}
      <header style={{ position: "sticky", top: 0, zIndex: 100, width: "100%", background: "rgba(2,6,23,0.92)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="wrap" style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🧞</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, background: "linear-gradient(90deg,#a5b4fc,#c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.1 }}>FinGenie</div>
              <div className="hide-mobile" style={{ fontSize: 8, color: "#475569", letterSpacing: "0.12em" }}>AI FINANCIAL ADVISOR</div>
            </div>
          </div>
          {/* Steps */}
          <div style={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
            {["W", "P", "F", "G", "D"].map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 2 }}>
                <div onClick={() => (i <= step || done) && setStep(i)}
                  title={["Welcome", "Profile", "Finances", "Goals", "Dashboard"][i]}
                  style={{ width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, cursor: (i <= step || done) ? "pointer" : "default", background: i < step || (i === 4 && done) ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : i === step ? "rgba(99,102,241,0.3)" : "transparent", color: i <= step || done ? "#f1f5f9" : "#475569", border: i === step ? "2px solid #6366f1" : "1px solid #334155", transition: "all 0.25s", userSelect: "none" }}
                >{i < step ? "✓" : s}</div>
                {i < 4 && <div style={{ width: 14, height: 2, background: i < step ? "#6366f1" : "#1e293b", borderRadius: 1 }} />}
              </div>
            ))}
          </div>
          {/* Status */}
          {done
            ? <span style={{ fontSize: 11, color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "4px 10px", borderRadius: 20, border: "1px solid rgba(16,185,129,0.25)", fontWeight: 600, flexShrink: 0 }}>✓ Ready</span>
            : <span style={{ fontSize: 12, color: "#475569", flexShrink: 0 }}>Step {step + 1}/5</span>
          }
        </div>
      </header>

      {/* ══ MAIN ══ */}
      <main style={{ position: "relative", zIndex: 1, width: "100%", paddingBottom: 80 }}>

        {/* ── WELCOME ── */}
        {step === 0 && (
          <div className="rise wrap" style={{ paddingTop: 60, paddingBottom: 40, textAlign: "center" }}>
            <div style={{ fontSize: "clamp(52px,8vw,80px)", marginBottom: 20, display: "inline-block", animation: "float 3.5s ease-in-out infinite" }}>🧞‍♂️</div>
            <h1 style={{ fontSize: "clamp(28px,5vw,56px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
              <span style={{ background: "linear-gradient(135deg,#a5b4fc,#c4b5fd,#86efac)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI-Powered</span>
              {" "}<span style={{ color: "#f1f5f9" }}>Financial Advisor</span>
            </h1>
            <p style={{ fontSize: "clamp(14px,2.5vw,18px)", color: "#94a3b8", maxWidth: 540, margin: "0 auto 36px", lineHeight: 1.8 }}>
              FinGenie detects your financial persona, predicts life events, and builds a personalised investment roadmap — in minutes.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginBottom: 44 }}>
              {["🧠 Persona AI", "📊 Product Match", "🔮 Scenarios", "💬 AI Chat", "📄 Report", "⚡ Live Updates"].map((f, i) => (
                <span key={i} style={{ padding: "7px 14px", borderRadius: 20, background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", color: "#a5b4fc", fontSize: "clamp(11px,1.5vw,13px)", fontWeight: 500 }}>{f}</span>
              ))}
            </div>
            <button onClick={() => setStep(1)} style={{ ...btn, fontSize: "clamp(14px,2vw,16px)", padding: "14px 44px" }}>Begin Analysis →</button>
            <p style={{ marginTop: 12, fontSize: 12, color: "#ffffff" }}>2 minutes · Free · No sign-up</p>
          </div>
        )}

        {/* ── PROFILE ── */}
        {step === 1 && (
          <div className="rise wrap" style={{ paddingTop: 36 }}>
            <h2 style={{ fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, marginBottom: 6 }}>👤 Your Profile</h2>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>Tell us about yourself to personalise your financial plan.</p>
            <div className="g2" style={{ marginBottom: 20 }}>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 16 }}>Personal Info</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div><label style={lbl}>Full Name</label><input style={inp} placeholder="Your name" value={ud.name} onChange={e => up("name", e.target.value)} /></div>
                  <div>
                    <label style={lbl}>Age — <span style={{ color: "#6366f1", fontWeight: 700, textTransform: "none" }}>{ud.age} years old</span></label>
                    <input type="range" min={18} max={70} value={ud.age} onChange={e => up("age", Number(e.target.value))} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginTop: 3 }}><span>18</span><span>70</span></div>
                  </div>
                  <div>
                    <label style={lbl}>Marital Status</label>
                    <select style={inp} value={ud.maritalStatus} onChange={e => up("maritalStatus", e.target.value)}>
                      <option value="single">Single</option><option value="married">Married</option><option value="divorced">Divorced</option>
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Dependents — <span style={{ color: "#6366f1", fontWeight: 700, textTransform: "none" }}>{ud.dependents} {ud.dependents === 1 ? "person" : "people"}</span></label>
                    <input type="range" min={0} max={6} value={ud.dependents} onChange={e => up("dependents", Number(e.target.value))} />
                  </div>
                </div>
              </div>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 16 }}>Career & Goals</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={lbl}>Career Stage</label>
                    <select style={inp} value={ud.careerStage} onChange={e => up("careerStage", e.target.value)}>
                      <option value="early">Early Career (0–5 yrs)</option><option value="mid">Mid Career (5–15 yrs)</option>
                      <option value="senior">Senior (15+ yrs)</option><option value="business">Business Owner</option>
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Primary Goal</label>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      {[["wealth", "💰 Wealth"], ["security", "🛡️ Security"], ["retirement", "🏖️ Retirement"], ["family", "👨‍👩‍👧 Family"]].map(([v, l]) => (
                        <button key={v} onClick={() => up("primaryGoal", v)}
                          style={{ padding: "10px", borderRadius: 9, border: ud.primaryGoal === v ? "1px solid #6366f1" : "1px solid #334155", background: ud.primaryGoal === v ? "rgba(99,102,241,0.2)" : "#0f172a", color: ud.primaryGoal === v ? "#a5b4fc" : "#94a3b8", cursor: "pointer", fontSize: 13, fontWeight: ud.primaryGoal === v ? 700 : 400, fontFamily: "inherit", transition: "all 0.2s" }}
                        >{l}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={lbl}>Retirement Age — <span style={{ color: "#6366f1", fontWeight: 700, textTransform: "none" }}>{ud.retirementAge}</span></label>
                    <input type="range" min={45} max={75} value={ud.retirementAge} onChange={e => up("retirementAge", Number(e.target.value))} />
                  </div>
                  <div>
                    <label style={lbl}>Has Insurance?</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[[true, "✓ Yes, I do"], [false, "✗ No, I don't"]].map(([v, l]) => (
                        <button key={String(v)} onClick={() => up("hasInsurance", v)}
                          style={{ flex: 1, padding: "10px", borderRadius: 9, border: ud.hasInsurance === v ? "1px solid #6366f1" : "1px solid #334155", background: ud.hasInsurance === v ? "rgba(99,102,241,0.2)" : "#0f172a", color: ud.hasInsurance === v ? "#a5b4fc" : "#94a3b8", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit", transition: "all 0.2s" }}
                        >{l}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}><button onClick={() => setStep(2)} style={btn}>Next: Finances →</button></div>
          </div>
        )}

        {/* ── FINANCES ── */}
        {step === 2 && (
          <div className="rise wrap" style={{ paddingTop: 36 }}>
            <h2 style={{ fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, marginBottom: 6 }}>💰 Financial Data</h2>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>Drag the sliders to match your actual figures.</p>
            <div className="g3" style={{ marginBottom: 16 }}>
              {[
                { label: "Monthly Income", field: "income", icon: "💵", max: 500000, step: 2000, color: "#10b981" },
                { label: "Monthly Expenses", field: "expenses", icon: "🏠", max: 300000, step: 2000, color: "#ef4444" },
                { label: "Total Investments", field: "investments", icon: "📈", max: 5000000, step: 10000, color: "#8b5cf6" },
                { label: "Emergency Fund", field: "emergencyFund", icon: "🆘", max: 1000000, step: 5000, color: "#f59e0b" },
                { label: "Outstanding Debt", field: "debtAmount", icon: "💳", max: 3000000, step: 10000, color: "#f97316" },
              ].map(({ label, field, icon, max, step: s, color }) => (
                <div key={field} style={{ ...card, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -10, right: -10, fontSize: 50, opacity: 0.06, pointerEvents: "none" }}>{icon}</div>
                  <label style={lbl}>{label}</label>
                  <div style={{ fontSize: "clamp(18px,2.5vw,24px)", fontWeight: 800, color, marginBottom: 10, fontFamily: "'DM Mono',monospace" }}>{fc(ud[field])}</div>
                  <input type="range" min={0} max={max} step={s} value={ud[field]} onChange={e => up(field, Number(e.target.value))} style={{ accentColor: color }} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginTop: 4 }}><span>₹0</span><span>{fc(max)}</span></div>
                </div>
              ))}
            </div>
            <div style={{ ...card, marginBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 12 }}>Risk Tolerance</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: "#10b981", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }}>🟢 Safe</span>
                <input type="range" min={1} max={10} value={ud.riskTolerance} onChange={e => up("riskTolerance", Number(e.target.value))} style={{ flex: 1, accentColor: ud.riskTolerance <= 3 ? "#10b981" : ud.riskTolerance <= 6 ? "#f59e0b" : "#ef4444" }} />
                <span style={{ fontSize: 12, color: "#ef4444", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 }}>🔴 Risky</span>
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <button key={n} onClick={() => up("riskTolerance", n)}
                    style={{ width: 32, height: 32, borderRadius: "50%", border: ud.riskTolerance === n ? "2px solid #6366f1" : "1px solid #334155", background: ud.riskTolerance === n ? "rgba(99,102,241,0.4)" : "#0f172a", color: "#f1f5f9", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit", transition: "all 0.2s" }}
                  >{n}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button onClick={() => setStep(1)} style={btnGhost}>← Back</button>
              <button onClick={() => setStep(3)} style={btn}>Review →</button>
            </div>
          </div>
        )}

        {/* ── REVIEW ── */}
        {step === 3 && (
          <div className="rise wrap" style={{ paddingTop: 36 }}>
            <h2 style={{ fontSize: "clamp(20px,3vw,26px)", fontWeight: 800, marginBottom: 6 }}>🎯 Review & Generate</h2>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>Confirm your details, then generate your AI proposal.</p>
            <div className="g2" style={{ marginBottom: 20 }}>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 14 }}>📋 Profile Summary</p>
                {[["Name", ud.name || "Not provided"], ["Age", `${ud.age} years`], ["Status", ud.maritalStatus], ["Dependents", ud.dependents], ["Goal", ud.primaryGoal], ["Career", ud.careerStage], ["Insurance", ud.hasInsurance ? "✅ Yes" : "❌ No"]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #0f172a" }}>
                    <span style={{ fontSize: 13, color: "#64748b" }}>{k}</span>
                    <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 600, textTransform: "capitalize" }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 14 }}>💰 Financial Summary</p>
                {[["Monthly Income", fc(ud.income)], ["Monthly Expenses", fc(ud.expenses)], ["Projected Savings", fc(Math.max(0, ud.income - ud.expenses))], ["Investments", fc(ud.investments)], ["Emergency Fund", fc(ud.emergencyFund)], ["Outstanding Debt", fc(ud.debtAmount)], ["Risk Level", `${ud.riskTolerance}/10`]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #0f172a" }}>
                    <span style={{ fontSize: 13, color: "#64748b" }}>{k}</span>
                    <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 700, fontFamily: "'DM Mono',monospace" }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ ...card, maxWidth: 440, margin: "0 auto 20px", textAlign: "center" }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>🧞‍♂️</div>
              <p style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: "#f1f5f9" }}>Ready to Generate</p>
              <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.8, marginBottom: 20 }}>Our AI will detect your persona, calculate your financial health score, and match you with the best products.</p>
              <button onClick={compute} style={{ ...btn, width: "100%", fontSize: 15, padding: "14px" }}>✨ Generate My Proposal</button>
            </div>
            <button onClick={() => setStep(2)} style={btnGhost}>← Back</button>
          </div>
        )}

        {/* ── DASHBOARD ── */}
        {step === 4 && done && (
          <div className="rise wrap" style={{ paddingTop: 32 }}>

            {/* Title row */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: "clamp(18px,3vw,26px)", fontWeight: 800, marginBottom: 4 }}>
                  Your Dashboard {ud.name && <span style={{ color: "#a5b4fc" }}>— {ud.name}</span>}
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16 }}>{PERSONAS[ud.persona]?.icon}</span>
                  <span style={{ fontSize: 13, color: "#64748b" }}>AI Persona:</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: PERSONAS[ud.persona]?.color }}>{PERSONAS[ud.persona]?.label}</span>
                </div>
              </div>
              <button onClick={() => genReport(ud, ud.products)}
                style={{ ...btn, background: "linear-gradient(135deg,#10b981,#059669)", fontSize: 13, padding: "11px 20px", whiteSpace: "nowrap" }}>
                📄 Download Report
              </button>
            </div>

            {/* 6 stat cards */}
            <div className="g6" style={{ marginBottom: 20 }}>
              {[
                { label: "Health Score", val: `${ud.healthScore}/100`, icon: "💪", c: ud.healthScore >= 70 ? "#10b981" : ud.healthScore >= 40 ? "#f59e0b" : "#ef4444" },
                { label: "Risk Level", val: `${ud.riskTolerance}/10`, icon: "⚡", c: ud.riskTolerance <= 3 ? "#10b981" : ud.riskTolerance <= 6 ? "#f59e0b" : "#ef4444" },
                { label: "Savings Rate", val: `${Math.round(((ud.income - ud.expenses) / ud.income) * 100)}%`, icon: "💰", c: "#6366f1" },
                { label: "Products", val: ud.products.length, icon: "🎯", c: "#8b5cf6" },
                { label: "Emergency", val: `${Math.round(ud.emergencyFund / ud.expenses)}mo`, icon: "🆘", c: "#f59e0b" },
                { label: "Debt Ratio", val: `${Math.round((ud.debtAmount / (ud.income * 12)) * 100)}%`, icon: "💳", c: "#ef4444" },
              ].map(({ label, val, icon, c }) => (
                <div key={label} style={{ ...card, padding: 14, textAlign: "center" }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                  <div style={{ fontSize: "clamp(16px,2vw,22px)", fontWeight: 800, color: c, fontFamily: "'DM Mono',monospace", lineHeight: 1 }}>{val}</div>
                  <div style={{ fontSize: 10, color: "#64748b", marginTop: 4, fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Meters */}
            <div className="g2" style={{ marginBottom: 20 }}>
              <div style={{ ...card, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", alignSelf: "flex-start" }}>💪 Financial Health Score</p>
                <HealthMeter score={ud.healthScore} />
                <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.7 }}>{PERSONAS[ud.persona]?.desc}</p>
              </div>
              <div style={{ ...card, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", alignSelf: "flex-start" }}>⚡ Risk Profile</p>
                <RiskGauge level={ud.riskTolerance} />
                <div style={{ width: "100%", textAlign: "left" }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>Life Event Predictions</p>
                  <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 2.2 }}>
                    {ud.age < 30 && "🎯 Start SIP & build emergency fund"}
                    {ud.age >= 30 && ud.age < 40 && "🏠 Plan home loan & education fund"}
                    {ud.age >= 40 && ud.age < 50 && "📈 Maximise retirement contributions"}
                    {ud.age >= 50 && "🏖️ Shift to conservative allocation"}
                    {ud.dependents > 0 && <><br />👨‍👩‍👧 Child education plan recommended</>}
                    {!ud.hasInsurance && <><br />⚠️ Get term insurance immediately</>}
                    {ud.debtAmount > ud.income * 6 && <><br />💳 Prioritise debt reduction first</>}
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="g2" style={{ marginBottom: 20 }}>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 14 }}>📊 Income vs Expenses</p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={incExp} barSize={40}>
                    <XAxis dataKey="m" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={v => fc(v)} contentStyle={{ background: "#0f172a", border: "none", borderRadius: 8, color: "#f1f5f9", fontSize: 12 }} />
                    <Bar dataKey="v" radius={[6, 6, 0, 0]}>{incExp.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={card}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>🥧 Asset Allocation</p>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={assetData} cx="50%" cy="50%" innerRadius="35%" outerRadius="60%" dataKey="value" paddingAngle={3}>
                      {assetData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={v => fc(v)} contentStyle={{ background: "#0f172a", border: "none", borderRadius: 8, color: "#f1f5f9", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 4 }}>
                  {assetData.map(d => <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#94a3b8" }}><div style={{ width: 7, height: 7, borderRadius: "50%", background: d.color }} />{d.name}</div>)}
                </div>
              </div>
            </div>

            {/* Radar */}
            <div style={{ ...card, marginBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#a5b4fc", marginBottom: 10 }}>🕸️ Financial Radar</p>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="s" tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Radar dataKey="v" stroke="#6366f1" fill="#6366f1" fillOpacity={0.18} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Products */}
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: "clamp(16px,2.5vw,20px)", fontWeight: 800, marginBottom: 6 }}>🎯 AI-Recommended Products</h3>
              <p style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>Tap any card to expand — see why it suits you + 5-year growth projection.</p>
              <div className="gp">
                {ud.products.map(p => <ProductCard key={p.id} product={p} userData={ud} />)}
              </div>
            </div>

            {/* Scenario + Chat */}
            <div className="g2chat" style={{ marginBottom: 20 }}>
              <ScenarioSim userData={ud} />
              <ChatAdvisor userData={ud} />
            </div>

            {/* Real-time refinement */}
            <div style={{ ...card, marginBottom: 20 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>🔧 Real-time Refinement</p>
              <p style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>Adjust any slider — your persona and recommendations update instantly.</p>
              <div className="g3">
                <div>
                  <label style={lbl}>Income — <span style={{ color: "#6366f1", textTransform: "none", fontWeight: 700 }}>{fc(ud.income)}</span></label>
                  <input type="range" min={10000} max={500000} step={5000} value={ud.income} onChange={e => recompute({ ...ud, income: Number(e.target.value) })} />
                </div>
                <div>
                  <label style={lbl}>Risk — <span style={{ color: "#f59e0b", textTransform: "none", fontWeight: 700 }}>{ud.riskTolerance}/10</span></label>
                  <input type="range" min={1} max={10} value={ud.riskTolerance} onChange={e => recompute({ ...ud, riskTolerance: Number(e.target.value) })} style={{ accentColor: "#f59e0b" }} />
                </div>
                <div>
                  <label style={lbl}>Emergency Fund — <span style={{ color: "#10b981", textTransform: "none", fontWeight: 700 }}>{fc(ud.emergencyFund)}</span></label>
                  <input type="range" min={0} max={1000000} step={5000} value={ud.emergencyFund} onChange={e => recompute({ ...ud, emergencyFund: Number(e.target.value) })} style={{ accentColor: "#10b981" }} />
                </div>
              </div>
              <div style={{ marginTop: 14, padding: "10px 16px", background: "rgba(99,102,241,0.08)", borderRadius: 10, border: "1px solid rgba(99,102,241,0.2)", fontSize: 13, color: "#a5b4fc" }}>
                🧠 Persona: <b>{PERSONAS[ud.persona]?.icon} {PERSONAS[ud.persona]?.label}</b> &nbsp;·&nbsp; Health Score: <b>{ud.healthScore}/100</b>
              </div>
            </div>

            {/* Action plan */}
            <div style={card}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9", marginBottom: 14 }}>📋 Your Action Plan</p>
              <div className="g3">
                {[
                  !ud.hasInsurance && { icon: "🛡️", title: "Get Insurance Now", desc: "Critical gap — get term + health insurance immediately.", color: "#ef4444", p: "HIGH" },
                  ud.emergencyFund < ud.expenses * 3 && { icon: "🆘", title: "Build Emergency Fund", desc: `Target ${fc(ud.expenses * 6)} — 6 months of expenses.`, color: "#f59e0b", p: "HIGH" },
                  (ud.income - ud.expenses) / ud.income < 0.2 && { icon: "💰", title: "Increase Savings Rate", desc: "Aim for at least 20% monthly savings rate.", color: "#f59e0b", p: "MEDIUM" },
                  { icon: "📈", title: "Start / Increase SIP", desc: `${fc(Math.round(ud.income * 0.1))}/mo SIP can build significant wealth.`, color: "#10b981", p: "HIGH" },
                  { icon: "📋", title: "Tax Planning (80C/80D)", desc: "Use tax-saving instruments to reduce your liability.", color: "#6366f1", p: "MEDIUM" },
                  ud.debtAmount > ud.income * 6 && { icon: "💳", title: "Reduce Debt Fast", desc: "High debt ratio detected — create a structured payoff plan.", color: "#ef4444", p: "HIGH" },
                ].filter(Boolean).slice(0, 6).map((item, i) => (
                  <div key={i} style={{ padding: 14, borderRadius: 12, background: "#0f172a", border: `1px solid ${item.color}35` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <span style={{ fontSize: 22 }}>{item.icon}</span>
                      <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 20, background: `${item.color}20`, color: item.color, fontWeight: 700 }}>{item.p}</span>
                    </div>
                    <p style={{ fontWeight: 700, fontSize: 13, color: "#f1f5f9", marginBottom: 5 }}>{item.title}</p>
                    <p style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ textAlign: "center", marginTop: 40, paddingTop: 24, borderTop: "1px solid #1e293b" }}>
              <p style={{ fontSize: 11, color: "#ffffff", lineHeight: 2.2 }}>
                ⚠️ AI-generated report for informational purposes only — not financial advice.<br />
                Please consult a SEBI-registered financial advisor before making investment decisions.<br />
                © {new Date().getFullYear()} FinGenie AI — Powered by Sincere Team
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
