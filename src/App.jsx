import { useState, useRef } from "react";

// ============================================================
// 🔧 CONFIGURATION — PASTE YOUR VALUES HERE
// ============================================================
const CONFIG = {
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz7qm7D4c4jAg2WT7D5hWHpRMLGYCJC1KW0FZoai3VDo2Jn88Q-2GCJH5DHyh_gQw0/exec",
  WHATSAPP_NUMBER: "918668924908",
};
// ============================================================

const BRAND = {
  navy: "#091626",
  cyan: "#1d9dd8",
  orange: "#f36c26",
  cyanLight: "rgba(29,157,216,0.12)",
  orangeLight: "rgba(243,108,38,0.12)",
};

const BUYER_SECTIONS = [
  { id: 1, title: "Identity Verification", icon: "👤", subtitle: "Basic details for verification" },
  { id: 2, title: "Buyer Qualification", icon: "✅", subtitle: "Eligibility screening" },
  { id: 3, title: "Investment Profile", icon: "📊", subtitle: "Purpose & budget" },
  { id: 4, title: "Purchase Timeline", icon: "🗓️", subtitle: "How soon are you looking?" },
  { id: 5, title: "Financial Readiness", icon: "💰", subtitle: "Funding status" },
  { id: 6, title: "Requirement Details", icon: "📍", subtitle: "What you're looking for" },
  { id: 7, title: "Site Visit Readiness", icon: "🚗", subtitle: "Commitment check" },
  { id: 8, title: "Declaration", icon: "📜", subtitle: "Binding confirmation" },
];

function calcScore(form) {
  let score = 0;
  if (form.purchasingForSelf === "yes") score += 20;
  if (["immediate", "1_3mo"].includes(form.timeline)) score += 25;
  if (["self_funded", "loan_approved"].includes(form.funding)) score += 20;
  if (form.siteVisitReady === "yes") score += 20;
  if (form.dealHistory === "no") score += 15;
  if (form.dealHistory === "yes") score -= 30;
  if (form.purchasingForSelf === "no") score -= 25;
  return Math.max(0, Math.min(100, score));
}

function isBrokerFlagged(form) {
  return form.purchasingForSelf === "no" || form.dealHistory === "yes" || form.siteVisitReady === "no";
}

function getTag(score) {
  if (score >= 60) return { label: "🔥 HOT", color: "#22c55e" };
  if (score >= 40) return { label: "🌡 WARM", color: BRAND.orange };
  return { label: "❄️ COLD", color: "#ef4444" };
}

const RadioGroup = ({ options, value, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {options.map((opt) => {
      const sel = value === opt.value;
      return (
        <div key={opt.value} onClick={() => onChange(opt.value)} style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "13px 18px", borderRadius: 10, cursor: "pointer",
          border: `1.5px solid ${sel ? BRAND.cyan : "rgba(255,255,255,0.1)"}`,
          background: sel ? BRAND.cyanLight : "rgba(255,255,255,0.03)",
          transition: "all 0.2s",
        }}>
          <div style={{
            width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${sel ? BRAND.cyan : "rgba(255,255,255,0.3)"}`,
            background: sel ? BRAND.cyan : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s",
          }}>
            {sel && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ color: sel ? "#fff" : "rgba(255,255,255,0.7)", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>
            {opt.label}
          </span>
        </div>
      );
    })}
  </div>
);

const Field = ({ label, required, children, hint }) => (
  <div style={{ marginBottom: 24 }}>
    <label style={{
      display: "block", marginBottom: 8, fontSize: 13, fontWeight: 600,
      letterSpacing: "0.04em", color: "rgba(255,255,255,0.6)",
      fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase",
    }}>
      {label} {required && <span style={{ color: BRAND.cyan }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>{hint}</p>}
  </div>
);

const TInput = ({ placeholder, value, onChange, type = "text" }) => (
  <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
    style={{
      width: "100%", padding: "13px 16px",
      background: "rgba(255,255,255,0.04)", border: "1.5px solid rgba(255,255,255,0.1)",
      borderRadius: 10, color: "#fff", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
      outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
    }}
    onFocus={(e) => e.target.style.borderColor = BRAND.cyan}
    onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
  />
);

const ProgressBar = ({ current, total }) => (
  <div style={{ marginBottom: 32 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>Section {current} of {total}</span>
      <span style={{ fontSize: 12, color: BRAND.cyan, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{Math.round((current / total) * 100)}% complete</span>
    </div>
    <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
      <div style={{ height: "100%", borderRadius: 2, background: `linear-gradient(90deg, ${BRAND.cyan}, ${BRAND.orange})`, width: `${(current / total) * 100}%`, transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)" }} />
    </div>
    <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < current ? BRAND.cyan : "rgba(255,255,255,0.08)", transition: "background 0.3s" }} />
      ))}
    </div>
  </div>
);

const ScoreTag = ({ score }) => {
  const tag = getTag(score);
  const label = score >= 60 ? "HIGH PRIORITY" : score >= 40 ? "MEDIUM PRIORITY" : "LOW PRIORITY";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 20, background: `${tag.color}20`, border: `1px solid ${tag.color}40` }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: tag.color }} />
      <span style={{ fontSize: 12, color: tag.color, fontWeight: 700, letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>{label}</span>
    </div>
  );
};

const CARD = {
  width: "100%", maxWidth: 560,
  background: "linear-gradient(160deg, rgba(26,43,74,0.9) 0%, rgba(9,22,38,0.95) 100%)",
  borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)",
  boxShadow: "0 32px 80px rgba(0,0,0,0.5)", overflow: "hidden",
};
const HDR = { padding: "28px 32px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" };
const TITLE = { fontSize: 22, fontWeight: 700, color: "#fff", margin: "0 0 4px", letterSpacing: "-0.02em", fontFamily: "'Playfair Display', serif" };
const NAV = { display: "flex", gap: 12, padding: "20px 32px 28px", borderTop: "1px solid rgba(255,255,255,0.06)" };
const BACK_BTN = { flex: 1, padding: "14px", borderRadius: 12, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" };
const nextBtn = (ok) => ({ flex: 2, padding: "14px", borderRadius: 12, background: ok ? `linear-gradient(135deg, ${BRAND.cyan}, #1580b0)` : "rgba(255,255,255,0.05)", border: "none", color: ok ? "#fff" : "rgba(255,255,255,0.25)", fontSize: 14, fontWeight: 700, cursor: ok ? "pointer" : "not-allowed", transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif" });

// ── BROKER FORM ───────────────────────────────────────────
function BrokerForm({ onBack }) {
  const [sec, setSec] = useState(1);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });
  const [f, setF] = useState({ brokerName: "", brokerPhone: "", brokerEmail: "", agencyName: "", reraNumber: "", clientBudget: "", clientLocation: "", clientLandType: "", clientTimeline: "", declaration: false });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const ok = () => {
    if (sec === 1) return f.brokerName && f.brokerPhone && f.brokerEmail && f.agencyName;
    if (sec === 2) return f.clientBudget && f.clientLocation && f.clientLandType && f.clientTimeline;
    if (sec === 3) return f.declaration;
    return true;
  };

  const next = async () => {
    if (sec < 3) { setSec(s => s + 1); setTimeout(scroll, 50); return; }
    setBusy(true);
    try { await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, type: "BROKER", score: 0, tag: "🏢 BROKER" }) }); } catch (e) { }
    setBusy(false); setDone(true); setTimeout(scroll, 50);
  };

  const BSEC = [
    { id: 1, title: "Your Details", icon: "🏢", subtitle: "Broker / agency information" },
    { id: 2, title: "Client Requirement", icon: "👥", subtitle: "What your client is looking for" },
    { id: 3, title: "Declaration", icon: "📜", subtitle: "Binding confirmation" },
  ];
  const s = BSEC[sec - 1];

  return (
    <div ref={ref} style={CARD}>
      {!done && <>
        <div style={HDR}>
          <ProgressBar current={sec} total={3} />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 12px", borderRadius: 20, background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)", marginBottom: 20 }}>
            <span>{s.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: BRAND.orange, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>Section {sec} — Broker</span>
          </div>
          <h2 style={TITLE}>{s.title}</h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{s.subtitle}</p>
        </div>
        <div style={{ padding: "32px 32px 8px" }}>
          {sec === 1 && <>
            <Field label="Your Full Name" required><TInput placeholder="e.g. Priya Sharma" value={f.brokerName} onChange={v => set("brokerName", v)} /></Field>
            <Field label="WhatsApp Number" required><TInput placeholder="+91 98XXX XXXXX" value={f.brokerPhone} onChange={v => set("brokerPhone", v)} type="tel" /></Field>
            <Field label="Email Address" required><TInput placeholder="priya@agency.com" value={f.brokerEmail} onChange={v => set("brokerEmail", v)} type="email" /></Field>
            <Field label="Agency / Company Name" required><TInput placeholder="e.g. Sharma Properties" value={f.agencyName} onChange={v => set("agencyName", v)} /></Field>
            <Field label="RERA Registration Number" hint="Leave blank if not registered"><TInput placeholder="e.g. RERAGOA12345" value={f.reraNumber} onChange={v => set("reraNumber", v)} /></Field>
          </>}
          {sec === 2 && <>
            <Field label="Client's Budget" required><TInput placeholder="e.g. ₹1.5 Crore" value={f.clientBudget} onChange={v => set("clientBudget", v)} /></Field>
            <Field label="Preferred Location in Goa" required><TInput placeholder="e.g. North Goa, Quepem…" value={f.clientLocation} onChange={v => set("clientLocation", v)} /></Field>
            <Field label="Type of Land Required" required>
              <RadioGroup value={f.clientLandType} onChange={v => set("clientLandType", v)} options={[
                { value: "settlement", label: "Settlement / Residential" },
                { value: "orchard", label: "Orchard / Plantation" },
                { value: "agricultural", label: "Agricultural" },
                { value: "commercial", label: "Commercial" },
              ]} />
            </Field>
            <Field label="Client's Purchase Timeline" required>
              <RadioGroup value={f.clientTimeline} onChange={v => set("clientTimeline", v)} options={[
                { value: "immediate", label: "Immediate — within 0–30 days" },
                { value: "1_3mo", label: "1–3 months" },
                { value: "3_6mo", label: "3–6 months" },
                { value: "exploring", label: "Exploring options" },
              ]} />
            </Field>
          </>}
          {sec === 3 && <>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "20px 22px", marginBottom: 24 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 14, fontFamily: "'DM Sans', sans-serif" }}>📜 Broker Declaration</p>
              {["I confirm I am a registered broker representing a verified end-buyer", "All information provided is accurate and truthful", "I acknowledge that a 2% brokerage fee applies on successful transaction closure", "My client is aware of and has authorised this inquiry", "Any misrepresentation will result in cancellation of all dealings"].map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                  <span style={{ color: BRAND.orange, fontSize: 13, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{c}</span>
                </div>
              ))}
            </div>
            <div onClick={() => set("declaration", !f.declaration)} style={{ display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer", marginBottom: 8 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1, border: `2px solid ${f.declaration ? BRAND.orange : "rgba(255,255,255,0.2)"}`, background: f.declaration ? BRAND.orange : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                {f.declaration && <span style={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>✓</span>}
              </div>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>I confirm all the above declarations are true. <span style={{ color: BRAND.orange }}>*</span></span>
            </div>
          </>}
        </div>
        <div style={NAV}>
          <button style={BACK_BTN} onClick={() => sec === 1 ? onBack() : setSec(s => s - 1)}>← Back</button>
          <button style={nextBtn(ok() && !busy)} onClick={next} disabled={!ok() || busy}>{busy ? "Submitting…" : sec === 3 ? "Submit →" : "Continue →"}</button>
        </div>
      </>}
      {done && (
        <div className="fade" style={{ padding: "48px 32px", textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
          <h2 style={{ ...TITLE, fontSize: 22, marginBottom: 10 }}>Broker Inquiry Received</h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, maxWidth: 380, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: "#fff" }}>{f.brokerName.split(" ")[0]}</strong>. We have received your client's requirement. Our team will review and reach out if there is a suitable match.
          </p>
          <div style={{ background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)", borderRadius: 12, padding: "14px 18px" }}>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif" }}>A <strong style={{ color: BRAND.orange }}>2% brokerage fee</strong> applies on successful closure. Please ensure your client is ready to proceed before the site visit.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── BUYER FORM ────────────────────────────────────────────
function BuyerForm({ onBack }) {
  const [sec, setSec] = useState(1);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [score, setScore] = useState(0);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });

  const [f, setF] = useState({
    fullName: "", phone: "", email: "", city: "", socialProfile: "",
    purchasingForSelf: "", hasPurchasedBefore: "",
    purpose: "", budget: "",
    timeline: "", funding: "",
    landType: "", location: "", minSize: "", specificReq: "", propertyRef: "",
    siteVisitReady: "", whoAttends: "",
    dealHistory: "", declaration: false,
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const ok = () => {
    switch (sec) {
      case 1: return f.fullName && f.phone && f.email && f.city && f.socialProfile;
      case 2: return f.purchasingForSelf && f.hasPurchasedBefore;
      case 3: return f.purpose && f.budget;
      case 4: return f.timeline;
      case 5: return f.funding;
      case 6: return f.landType && f.location && f.minSize;
      case 7: return f.siteVisitReady && f.whoAttends;
      case 8: return f.dealHistory && f.declaration;
      default: return true;
    }
  };

  const next = async () => {
    if (sec === 2 && f.purchasingForSelf === "no") { setFlagged(true); setDone(true); return; }
    if (sec < 8) { setSec(s => s + 1); setTimeout(scroll, 50); return; }
    const s = calcScore(f);
    setScore(s); setFlagged(isBrokerFlagged(f)); setBusy(true);
    try { await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, score: s, tag: getTag(s).label, type: "BUYER" }) }); } catch (e) { }
    setBusy(false); setDone(true); setTimeout(scroll, 50);
  };

  const s = BUYER_SECTIONS[sec - 1];

  return (
    <div ref={ref} style={CARD}>
      {!done && <>
        <div style={HDR}>
          <ProgressBar current={sec} total={8} />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 12px", borderRadius: 20, background: BRAND.cyanLight, border: "1px solid rgba(29,157,216,0.2)", marginBottom: 20 }}>
            <span>{s.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: BRAND.cyan, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>Section {sec}</span>
          </div>
          <h2 style={TITLE}>{s.title}</h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{s.subtitle}</p>
        </div>
        <div style={{ padding: "32px 32px 8px" }}>
          {sec === 1 && <>
            <Field label="Full Name (as per ID)" required><TInput placeholder="e.g. Rajesh Kumar Mehta" value={f.fullName} onChange={v => set("fullName", v)} /></Field>
            <Field label="WhatsApp Number" required><TInput placeholder="+91 98XXX XXXXX" value={f.phone} onChange={v => set("phone", v)} type="tel" /></Field>
            <Field label="Email Address" required><TInput placeholder="rajesh@email.com" value={f.email} onChange={v => set("email", v)} type="email" /></Field>
            <Field label="City of Residence" required><TInput placeholder="e.g. Mumbai, Dubai, Singapore" value={f.city} onChange={v => set("city", v)} /></Field>
            <Field label="Social Profile URL (Instagram / Facebook / LinkedIn)" required><TInput placeholder="https://instagram.com/yourprofile" value={f.socialProfile} onChange={v => set("socialProfile", v)} /></Field>
          </>}
          {sec === 2 && <>
            <Field label="Are you purchasing for yourself?" required>
              <RadioGroup value={f.purchasingForSelf} onChange={v => set("purchasingForSelf", v)} options={[{ value: "yes", label: "Yes, for myself / my family" }, { value: "no", label: "No, on behalf of someone else" }]} />
            </Field>
            <Field label="Have you purchased property before?" required>
              <RadioGroup value={f.hasPurchasedBefore} onChange={v => set("hasPurchasedBefore", v)} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No, this is my first purchase" }]} />
            </Field>
          </>}
          {sec === 3 && <>
            <Field label="Purpose of Purchase" required>
              <RadioGroup value={f.purpose} onChange={v => set("purpose", v)} options={[{ value: "personal", label: "Personal use / vacation home" }, { value: "investment", label: "Investment / capital appreciation" }, { value: "both", label: "Both personal & investment" }]} />
            </Field>
            <Field label="Your Budget" required hint="e.g. ₹1.5 Crore, ₹75 Lakh, ₹50 Lakh">
              <TInput placeholder="e.g. ₹1.5 Crore" value={f.budget} onChange={v => set("budget", v)} />
            </Field>
          </>}
          {sec === 4 && (
            <Field label="When are you planning to close?" required>
              <RadioGroup value={f.timeline} onChange={v => set("timeline", v)} options={[{ value: "immediate", label: "Immediate — within 0–30 days" }, { value: "1_3mo", label: "1–3 months" }, { value: "3_6mo", label: "3–6 months" }, { value: "exploring", label: "Just exploring" }]} />
            </Field>
          )}
          {sec === 5 && (
            <Field label="Funding Source" required>
              <RadioGroup value={f.funding} onChange={v => set("funding", v)} options={[{ value: "self_funded", label: "Self-funded / cash ready" }, { value: "loan_approved", label: "Home loan — pre-approved" }, { value: "loan_process", label: "Home loan — in process" }, { value: "not_decided", label: "Not yet decided" }]} />
            </Field>
          )}
          {sec === 6 && <>
            <Field label="Type of Land" required>
              <RadioGroup value={f.landType} onChange={v => set("landType", v)} options={[{ value: "settlement", label: "Settlement / Residential" }, { value: "orchard", label: "Orchard / Plantation" }, { value: "agricultural", label: "Agricultural" }, { value: "commercial", label: "Commercial" }]} />
            </Field>
            <Field label="Preferred Location in Goa" required><TInput placeholder="e.g. North Goa, South Goa, Quepem…" value={f.location} onChange={v => set("location", v)} /></Field>
            <Field label="Minimum Land Size Required" required><TInput placeholder="e.g. 2,000 sqm / 0.5 acres / 5 cents" value={f.minSize} onChange={v => set("minSize", v)} /></Field>
            <Field label="Specific Requirements"><TInput placeholder="e.g. Road touch, sea view, river facing…" value={f.specificReq} onChange={v => set("specificReq", v)} /></Field>
            <Field label="Property ID or Listing Link (Optional)" hint="If you saw a specific SwiftSell listing, add the Property ID or link here">
              <TInput placeholder="e.g. SGA-154 or swiftsellrealestate.com/..." value={f.propertyRef} onChange={v => set("propertyRef", v)} />
            </Field>
          </>}
          {sec === 7 && <>
            <Field label="Are you ready for a site visit after shortlisting?" required>
              <RadioGroup value={f.siteVisitReady} onChange={v => set("siteVisitReady", v)} options={[{ value: "yes", label: "Yes, I am ready to visit personally" }, { value: "no", label: "No, I need a virtual tour only" }]} />
            </Field>
            <Field label="Who will attend the site visit?" required>
              <RadioGroup value={f.whoAttends} onChange={v => set("whoAttends", v)} options={[{ value: "myself", label: "Myself" }, { value: "family", label: "Myself + Family" }, { value: "advisor", label: "With my legal / financial advisor" }]} />
            </Field>
          </>}
          {sec === 8 && <>
            <Field label="Have you previously dealt in real estate on behalf of others?" required>
              <RadioGroup value={f.dealHistory} onChange={v => set("dealHistory", v)} options={[{ value: "no", label: "No, I have not" }, { value: "yes", label: "Yes, I have acted as an agent / broker" }]} />
            </Field>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "20px 22px", marginBottom: 24 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 14, fontFamily: "'DM Sans', sans-serif" }}>📜 Declaration & Agreement</p>
              {["I am a direct buyer and not acting as a broker or agent", "All information provided in this form is accurate and truthful", "I understand that a 2% brokerage fee applies only if I am a disclosed, registered broker representing a verified end-buyer", "Any misrepresentation will result in immediate cancellation of all dealings", "SwiftSell Real Estate reserves the right to verify my identity before proceeding"].map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                  <span style={{ color: BRAND.cyan, fontSize: 13, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{c}</span>
                </div>
              ))}
            </div>
            <div onClick={() => set("declaration", !f.declaration)} style={{ display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer", marginBottom: 8 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1, border: `2px solid ${f.declaration ? BRAND.cyan : "rgba(255,255,255,0.2)"}`, background: f.declaration ? BRAND.cyan : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                {f.declaration && <span style={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>✓</span>}
              </div>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>I confirm all the above declarations are true and I agree to proceed under these terms. <span style={{ color: BRAND.cyan }}>*</span></span>
            </div>
          </>}
        </div>
        <div style={NAV}>
          <button style={BACK_BTN} onClick={() => { sec === 1 ? onBack() : setSec(s => s - 1); setTimeout(scroll, 50); }}>← Back</button>
          <button style={nextBtn(ok() && !busy)} onClick={next} disabled={!ok() || busy}>{busy ? "Submitting…" : sec === 8 ? "Submit Application →" : "Continue →"}</button>
        </div>
      </>}

      {done && flagged && (
        <div className="fade" style={{ padding: "48px 32px", textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
          <h2 style={{ ...TITLE, fontSize: 20, marginBottom: 12 }}>Application Not Eligible</h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, maxWidth: 380, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
            Based on your responses, your profile does not meet our direct buyer criteria. We only proceed with verified end-buyers for premium Goa land transactions.
          </p>
          <div style={{ background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)", borderRadius: 12, padding: "14px 18px", marginBottom: 24 }}>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif" }}>If you are a registered broker with a verified buyer, please go back and use the <strong style={{ color: BRAND.orange }}>Broker / Agent</strong> path. A <strong style={{ color: BRAND.orange }}>2% brokerage fee</strong> applies.</p>
          </div>
          <button onClick={onBack} style={{ padding: "13px 28px", borderRadius: 12, border: "none", background: BRAND.orangeLight, color: BRAND.orange, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>← Go Back</button>
        </div>
      )}

      {done && !flagged && (
        <div className="fade" style={{ padding: "48px 32px", textAlign: "center" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 20px", background: "rgba(34,197,94,0.12)", border: "2px solid rgba(34,197,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>✅</div>
          <h2 style={{ ...TITLE, fontSize: 22, marginBottom: 10 }}>Application Received</h2>
          <ScoreTag score={score} />
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, maxWidth: 380, margin: "20px auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: "#fff" }}>{f.fullName.split(" ")[0]}</strong>. We review only a limited number of buyers each week. If shortlisted, our team will connect with curated opportunities within 24–48 hours.
          </p>
          <div style={{ background: BRAND.cyanLight, border: "1px solid rgba(29,157,216,0.2)", borderRadius: 12, padding: "16px 20px", marginBottom: 28, textAlign: "left" }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: BRAND.cyan, marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>📍 Your Requirement Summary</p>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 2, fontFamily: "'DM Sans', sans-serif" }}>
              <div>🏡 Land type: <strong style={{ color: "#fff" }}>{f.landType}</strong></div>
              <div>📍 Location: <strong style={{ color: "#fff" }}>{f.location}</strong></div>
              <div>📐 Min size: <strong style={{ color: "#fff" }}>{f.minSize}</strong></div>
              <div>💰 Budget: <strong style={{ color: "#fff" }}>{f.budget}</strong></div>
              <div>⏳ Timeline: <strong style={{ color: "#fff" }}>{f.timeline?.replace(/_/g, " ")}</strong></div>
              {f.propertyRef && <div>🔗 Property ref: <strong style={{ color: "#fff" }}>{f.propertyRef}</strong></div>}
            </div>
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif" }}>We only proceed with verified direct buyers. Your data is kept strictly confidential.</p>
        </div>
      )}
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────
export default function App() {
  const [path, setPath] = useState(null);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #091626; }
        input { -webkit-appearance: none; }
        input::placeholder { color: rgba(255,255,255,0.2); }
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .slide { animation: slideUp 0.35s ease forwards; }
        .fade { animation: fadeIn 0.4s ease forwards; }
      `}</style>

      <div ref={ref} style={{
        minHeight: "100vh",
        background: `radial-gradient(ellipse at 20% 0%, rgba(29,157,216,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(243,108,38,0.06) 0%, transparent 60%), #091626`,
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "40px 16px 60px",
      }}>

        {/* Brand */}
        <div style={{ marginBottom: 28, textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 40, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <img src="/favicon.png" alt="SwiftSell" style={{ width: 28, height: 28, borderRadius: 6 }} />
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#fff" }}>SwiftSell Real Estate</span>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>
            PREMIUM GOA PROPERTY PORTAL · VERIFIED BUYERS ONLY
          </p>
        </div>

        {/* INTRO */}
        {!path && (
          <div className="fade" style={CARD}>
            <div style={{ padding: "36px 32px", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>🔐</div>
              <h1 style={{ ...TITLE, fontSize: 24, marginBottom: 12 }}>Buyer Qualification Form</h1>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 1.75, maxWidth: 420, margin: "0 auto 28px", fontFamily: "'DM Sans', sans-serif" }}>
                We work exclusively with <strong style={{ color: "#fff" }}>serious, verified buyers</strong> for premium land transactions in Goa. Please select how you are enquiring:
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
                <div onClick={() => { setPath("buyer"); setTimeout(scroll, 50); }} style={{ padding: "20px 24px", borderRadius: 14, cursor: "pointer", textAlign: "left", background: BRAND.cyanLight, border: `1.5px solid rgba(29,157,216,0.3)`, transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: `linear-gradient(135deg, ${BRAND.cyan}, #1580b0)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👤</div>
                    <div>
                      <p style={{ fontWeight: 700, color: "#fff", fontSize: 15, marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>Direct Buyer</p>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>I am purchasing for myself or my family</p>
                    </div>
                    <span style={{ marginLeft: "auto", color: BRAND.cyan, fontSize: 20 }}>→</span>
                  </div>
                </div>

                <div onClick={() => { setPath("broker"); setTimeout(scroll, 50); }} style={{ padding: "20px 24px", borderRadius: 14, cursor: "pointer", textAlign: "left", background: BRAND.orangeLight, border: `1.5px solid rgba(243,108,38,0.3)`, transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: `linear-gradient(135deg, ${BRAND.orange}, #c45a1f)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏢</div>
                    <div>
                      <p style={{ fontWeight: 700, color: "#fff", fontSize: 15, marginBottom: 4, fontFamily: "'DM Sans', sans-serif" }}>Broker / Agent</p>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>I am representing a client · 2% brokerage applies</p>
                    </div>
                    <span style={{ marginLeft: "auto", color: BRAND.orange, fontSize: 20 }}>→</span>
                  </div>
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 18px", textAlign: "left" }}>
                {["Incomplete or vague responses will not be processed", "Only qualified buyers will be contacted", "Misrepresentation leads to permanent disqualification"].map((t, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < 2 ? 8 : 0, alignItems: "flex-start" }}>
                    <span style={{ color: BRAND.orange, fontSize: 12, flexShrink: 0, marginTop: 2 }}>⚠</span>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans', sans-serif" }}>{t}</span>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: 16, fontSize: 11, color: "rgba(255,255,255,0.2)", fontFamily: "'DM Sans', sans-serif" }}>~4 minutes · Strictly confidential</p>
            </div>
          </div>
        )}

        {path === "buyer" && <BuyerForm onBack={() => { setPath(null); setTimeout(scroll, 50); }} />}
        {path === "broker" && <BrokerForm onBack={() => { setPath(null); setTimeout(scroll, 50); }} />}

        <p style={{ marginTop: 20, fontSize: 11, color: "rgba(255,255,255,0.2)", textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>
          © SwiftSell Real Estate · swiftsellrealestate.com · Goa, India
        </p>
      </div>
    </>
  );
}
