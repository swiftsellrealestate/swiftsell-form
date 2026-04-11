import { useState, useRef } from "react";

// ============================================================
// 🔧 CONFIGURATION — PASTE YOUR VALUES HERE
// ============================================================
const CONFIG = {
  GOOGLE_SCRIPT_URL: "PASTE_YOUR_APPS_SCRIPT_URL_HERE",
  WHATSAPP_NUMBER: "918668924908", // Your WhatsApp number with country code
  SITE_URL: "https://swiftsellrealestate.com",
};
// ============================================================

const BRAND = {
  navy: "#091626",
  navyMid: "#1a2b4a",
  cyan: "#1d9dd8",
  orange: "#f36c26",
  cyanLight: "rgba(29,157,216,0.12)",
  orangeLight: "rgba(243,108,38,0.12)",
};

const SECTIONS = [
  { id: 1, title: "Identity Verification", icon: "👤", subtitle: "Basic details for verification" },
  { id: 2, title: "Buyer Qualification", icon: "✅", subtitle: "Eligibility screening" },
  { id: 3, title: "Investment Profile", icon: "📊", subtitle: "Purpose & budget" },
  { id: 4, title: "Purchase Timeline", icon: "🗓️", subtitle: "How soon are you looking?" },
  { id: 5, title: "Financial Readiness", icon: "💰", subtitle: "Funding status" },
  { id: 6, title: "Requirement Details", icon: "📍", subtitle: "What you're looking for" },
  { id: 7, title: "Site Visit Readiness", icon: "🚗", subtitle: "Commitment check" },
  { id: 8, title: "Declaration", icon: "📜", subtitle: "Binding confirmation" },
];

// ============================================================
// SCORING ENGINE
// ============================================================
function calcScore(form) {
  let score = 0;
  if (form.purchasingForSelf === "yes") score += 20;
  if (["immediate", "1_3mo"].includes(form.timeline)) score += 25;
  if (["self_funded", "loan_approved"].includes(form.funding)) score += 20;
  if (form.siteVisitReady === "yes") score += 20;
  if (form.dealHistory === "no") score += 15;

  // Broker red flags (deduct)
  if (form.dealHistory === "yes") score -= 30;
  if (form.purchasingForSelf === "no") score -= 25;
  if (form.socialProfile?.toLowerCase().includes("broker")) score -= 20;
  if (form.socialProfile?.toLowerCase().includes("realestate")) score -= 10;

  return Math.max(0, Math.min(100, score));
}

function isBrokerFlagged(form) {
  return (
    form.purchasingForSelf === "no" ||
    form.dealHistory === "yes" ||
    form.siteVisitReady === "no"
  );
}

function getTag(score) {
  if (score >= 60) return { label: "🔥 HOT", color: "#22c55e" };
  if (score >= 40) return { label: "🌡 WARM", color: BRAND.orange };
  return { label: "❄️ COLD", color: "#ef4444" };
}

// ============================================================
// UI COMPONENTS
// ============================================================
const RadioGroup = ({ options, value, onChange, flagValues = [] }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    {options.map((opt) => {
      const isSelected = value === opt.value;
      const isFlagged = flagValues.includes(opt.value);
      return (
        <div
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "13px 18px", borderRadius: 10, cursor: "pointer",
            border: `1.5px solid ${isSelected ? (isFlagged ? BRAND.orange : BRAND.cyan) : "rgba(255,255,255,0.1)"}`,
            background: isSelected ? (isFlagged ? BRAND.orangeLight : BRAND.cyanLight) : "rgba(255,255,255,0.03)",
            transition: "all 0.2s",
          }}
        >
          <div style={{
            width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${isSelected ? (isFlagged ? BRAND.orange : BRAND.cyan) : "rgba(255,255,255,0.3)"}`,
            background: isSelected ? (isFlagged ? BRAND.orange : BRAND.cyan) : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}>
            {isSelected && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ color: isSelected ? "#fff" : "rgba(255,255,255,0.7)", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>
            {opt.label}
            {isFlagged && isSelected && (
              <span style={{ marginLeft: 8, fontSize: 11, color: BRAND.orange, fontWeight: 600 }}>LOW PRIORITY</span>
            )}
          </span>
        </div>
      );
    })}
  </div>
);

const Field = ({ label, required, children, hint }) => (
  <div style={{ marginBottom: 24 }}>
    <label style={{
      display: "block", marginBottom: 8,
      fontSize: 13, fontWeight: 600, letterSpacing: "0.04em",
      color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif",
      textTransform: "uppercase",
    }}>
      {label} {required && <span style={{ color: BRAND.cyan }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>{hint}</p>}
  </div>
);

const TextInput = ({ placeholder, value, onChange, type = "text" }) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      width: "100%", padding: "13px 16px",
      background: "rgba(255,255,255,0.04)",
      border: "1.5px solid rgba(255,255,255,0.1)",
      borderRadius: 10, color: "#fff",
      fontSize: 14, fontFamily: "'DM Sans', sans-serif",
      outline: "none", boxSizing: "border-box",
      transition: "border-color 0.2s",
    }}
    onFocus={(e) => e.target.style.borderColor = BRAND.cyan}
    onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
  />
);

const ProgressBar = ({ current, total }) => (
  <div style={{ marginBottom: 32 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>
        Section {current} of {total}
      </span>
      <span style={{ fontSize: 12, color: BRAND.cyan, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
        {Math.round((current / total) * 100)}% complete
      </span>
    </div>
    <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2 }}>
      <div style={{
        height: "100%", borderRadius: 2,
        background: `linear-gradient(90deg, ${BRAND.cyan}, ${BRAND.orange})`,
        width: `${(current / total) * 100}%`,
        transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)",
      }} />
    </div>
    <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          flex: 1, height: 3, borderRadius: 2,
          background: i < current ? BRAND.cyan : "rgba(255,255,255,0.08)",
          transition: "background 0.3s",
        }} />
      ))}
    </div>
  </div>
);

const ScoreTag = ({ score }) => {
  const tag = getTag(score);
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      padding: "6px 14px", borderRadius: 20,
      background: `${tag.color}20`, border: `1px solid ${tag.color}40`,
    }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: tag.color }} />
      <span style={{ fontSize: 12, color: tag.color, fontWeight: 700, letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>
        {score >= 60 ? "HIGH PRIORITY" : score >= 40 ? "MEDIUM PRIORITY" : "LOW PRIORITY"}
      </span>
    </div>
  );
};

// ============================================================
// MAIN FORM
// ============================================================
export default function App() {
  const [section, setSection] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const topRef = useRef(null);

  const [form, setForm] = useState({
    fullName: "", phone: "", email: "", city: "", socialProfile: "",
    purchasingForSelf: "", hasPurchasedBefore: "",
    purpose: "", budget: "",
    timeline: "",
    funding: "",
    landType: "", location: "", minSize: "", specificReq: "",
    siteVisitReady: "", whoAttends: "",
    dealHistory: "", declaration: false,
  });

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const scrollTop = () => {
    if (topRef.current) topRef.current.scrollIntoView({ behavior: "smooth" });
  };

  const canProceed = () => {
    switch (section) {
      case 1: return form.fullName && form.phone && form.email && form.city && form.socialProfile;
      case 2: return form.purchasingForSelf && form.hasPurchasedBefore;
      case 3: return form.purpose && form.budget;
      case 4: return form.timeline;
      case 5: return form.funding;
      case 6: return form.landType && form.location && form.minSize;
      case 7: return form.siteVisitReady && form.whoAttends;
      case 8: return form.dealHistory && form.declaration;
      default: return true;
    }
  };

  const handleNext = async () => {
    // Immediate broker rejection at Section 2
    if (section === 2 && form.purchasingForSelf === "no") {
      setFlagged(true);
      setSubmitted(true);
      return;
    }

    if (section < 8) {
      setSection((s) => s + 1);
      setTimeout(scrollTop, 50);
      return;
    }

    // Final submit
    const score = calcScore(form);
    const brokerFlagged = isBrokerFlagged(form);
    setFinalScore(score);
    setFlagged(brokerFlagged);
    setSubmitting(true);

    try {
      await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", // required for Apps Script
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, score, tag: getTag(score).label }),
      });
    } catch (err) {
      // no-cors means we can't read response — this is expected, data still submits
      console.log("Submitted (no-cors mode)");
    }

    setSubmitting(false);
    setSubmitted(true);
    setTimeout(scrollTop, 50);
  };

  const s = SECTIONS[section - 1];

  const styles = {
    wrap: {
      minHeight: "100vh",
      background: `radial-gradient(ellipse at 20% 0%, rgba(29,157,216,0.08) 0%, transparent 60%),
                   radial-gradient(ellipse at 80% 100%, rgba(243,108,38,0.06) 0%, transparent 60%),
                   ${BRAND.navy}`,
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "40px 16px 60px",
    },
    card: {
      width: "100%", maxWidth: 560,
      background: "linear-gradient(160deg, rgba(26,43,74,0.9) 0%, rgba(9,22,38,0.95) 100%)",
      borderRadius: 20,
      border: "1px solid rgba(255,255,255,0.07)",
      boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(29,157,216,0.05)",
      overflow: "hidden",
    },
    header: {
      padding: "28px 32px 24px",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      background: "rgba(255,255,255,0.02)",
    },
    body: { padding: "32px 32px 8px" },
    sectionTag: {
      display: "inline-flex", alignItems: "center", gap: 8,
      padding: "4px 12px", borderRadius: 20,
      background: BRAND.cyanLight,
      border: "1px solid rgba(29,157,216,0.2)",
      marginBottom: 20,
    },
    title: { fontSize: 22, fontWeight: 700, color: "#fff", margin: "0 0 4px", letterSpacing: "-0.02em", fontFamily: "'Playfair Display', serif" },
    subtitle: { fontSize: 13, color: "rgba(255,255,255,0.4)", margin: 0, fontFamily: "'DM Sans', sans-serif" },
    navRow: {
      display: "flex", gap: 12, padding: "20px 32px 28px",
      borderTop: "1px solid rgba(255,255,255,0.06)",
    },
    btnBack: {
      flex: 1, padding: "14px", borderRadius: 12,
      background: "rgba(255,255,255,0.05)",
      border: "1px solid rgba(255,255,255,0.08)",
      color: "rgba(255,255,255,0.5)", fontSize: 14, fontWeight: 600,
      cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
    },
  };

  const btnNext = (enabled) => ({
    flex: 2, padding: "14px", borderRadius: 12,
    background: enabled ? `linear-gradient(135deg, ${BRAND.cyan}, #1580b0)` : "rgba(255,255,255,0.05)",
    border: "none",
    color: enabled ? "#fff" : "rgba(255,255,255,0.25)",
    fontSize: 14, fontWeight: 700, letterSpacing: "0.02em",
    cursor: enabled ? "pointer" : "not-allowed",
    transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${BRAND.navy}; }
        input { -webkit-appearance: none; }
        input::placeholder { color: rgba(255,255,255,0.2); }
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .slide { animation: slideUp 0.35s ease forwards; }
        .fade { animation: fadeIn 0.4s ease forwards; }
      `}</style>

      <div style={styles.wrap} ref={topRef}>

        {/* Brand Header */}
        <div style={{ marginBottom: 28, textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 10,
            padding: "8px 20px", borderRadius: 40,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 6,
              background: `linear-gradient(135deg, ${BRAND.cyan}, ${BRAND.orange})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
            }}>🏡</div>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#fff" }}>
              SwiftSell Real Estate
            </span>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em", fontFamily: "'DM Sans', sans-serif" }}>
            PREMIUM GOA PROPERTY PORTAL · VERIFIED BUYERS ONLY
          </p>
        </div>

        <div style={styles.card}>

          {/* ── INTRO ── */}
          {section === 0 && (
            <div className="fade">
              <div style={{ padding: "36px 32px", textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 16 }}>🔐</div>
                <h1 style={{ ...styles.title, fontSize: 24, marginBottom: 12 }}>Buyer Qualification Form</h1>
                <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 1.75, maxWidth: 420, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
                  We work exclusively with <strong style={{ color: "#fff" }}>serious, verified direct buyers</strong> for
                  premium land transactions in Goa. To maintain quality and avoid unnecessary site visits,
                  we follow a structured qualification process.
                </p>

                {/* Warnings */}
                <div style={{
                  background: "rgba(243,108,38,0.08)", border: "1px solid rgba(243,108,38,0.2)",
                  borderRadius: 12, padding: "16px 20px", textAlign: "left", marginBottom: 20,
                }}>
                  {[
                    "We do not entertain broker / agent inquiries",
                    "Incomplete or vague responses will not be processed",
                    "Only qualified buyers will be contacted",
                    "Misrepresentation leads to permanent disqualification",
                  ].map((t, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: i < 3 ? 10 : 0, alignItems: "flex-start" }}>
                      <span style={{ color: BRAND.orange, fontSize: 13, flexShrink: 0, marginTop: 1 }}>⚠</span>
                      <span style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", fontFamily: "'DM Sans', sans-serif" }}>{t}</span>
                    </div>
                  ))}
                </div>

                {/* Brokerage note */}
                <div style={{
                  background: BRAND.cyanLight, border: "1px solid rgba(29,157,216,0.2)",
                  borderRadius: 12, padding: "14px 18px", textAlign: "left", marginBottom: 28,
                }}>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
                    ℹ️ <strong style={{ color: BRAND.cyan }}>Note on Brokerage:</strong> If you are a registered broker
                    representing a verified end-buyer, a <strong style={{ color: "#fff" }}>2% brokerage fee</strong> applies
                    on successful transaction closure. Brokers must disclose upfront and submit separate documentation.
                  </p>
                </div>

                <button
                  onClick={() => { setSection(1); setTimeout(scrollTop, 50); }}
                  style={{
                    width: "100%", padding: "16px",
                    background: `linear-gradient(135deg, ${BRAND.cyan}, #1580b0)`,
                    border: "none", borderRadius: 12,
                    color: "#fff", fontSize: 15, fontWeight: 700,
                    cursor: "pointer", letterSpacing: "0.03em", fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Begin Qualification →
                </button>
                <p style={{ marginTop: 12, fontSize: 12, color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif" }}>
                  8 sections · ~4 minutes · Strictly confidential
                </p>
              </div>
            </div>
          )}

          {/* ── FORM SECTIONS ── */}
          {section >= 1 && section <= 8 && !submitted && (
            <div className="slide">
              <div style={styles.header}>
                <ProgressBar current={section} total={8} />
                <div style={styles.sectionTag}>
                  <span style={{ fontSize: 14 }}>{s.icon}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: BRAND.cyan, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>
                    Section {section}
                  </span>
                </div>
                <h2 style={styles.title}>{s.title}</h2>
                <p style={styles.subtitle}>{s.subtitle}</p>
              </div>

              <div style={styles.body}>

                {/* Section 1 — Identity */}
                {section === 1 && <>
                  <Field label="Full Name (as per ID)" required>
                    <TextInput placeholder="e.g. Rajesh Kumar Mehta" value={form.fullName} onChange={v => set("fullName", v)} />
                  </Field>
                  <Field label="WhatsApp Number" required>
                    <TextInput placeholder="+91 98XXX XXXXX" value={form.phone} onChange={v => set("phone", v)} type="tel" />
                  </Field>
                  <Field label="Email Address" required>
                    <TextInput placeholder="rajesh@email.com" value={form.email} onChange={v => set("email", v)} type="email" />
                  </Field>
                  <Field label="City of Residence" required>
                    <TextInput placeholder="e.g. Mumbai, Dubai, Singapore" value={form.city} onChange={v => set("city", v)} />
                  </Field>
                  <Field label="Social Profile URL (Instagram / Facebook / LinkedIn)" required>
                    <TextInput placeholder="https://instagram.com/yourprofile" value={form.socialProfile} onChange={v => set("socialProfile", v)} />
                  </Field>
                </>}

                {/* Section 2 — Buyer Qualification */}
                {section === 2 && <>
                  <Field label="Are you purchasing for yourself?" required>
                    <RadioGroup
                      value={form.purchasingForSelf}
                      onChange={v => set("purchasingForSelf", v)}
                      options={[
                        { value: "yes", label: "Yes, for myself / my family" },
                        { value: "no", label: "No, on behalf of someone else" },
                      ]}
                      flagValues={["no"]}
                    />
                  </Field>
                  <Field label="Have you purchased property before?" required>
                    <RadioGroup
                      value={form.hasPurchasedBefore}
                      onChange={v => set("hasPurchasedBefore", v)}
                      options={[
                        { value: "yes", label: "Yes" },
                        { value: "no", label: "No, this is my first purchase" },
                      ]}
                    />
                  </Field>
                </>}

                {/* Section 3 — Investment Profile */}
                {section === 3 && <>
                  <Field label="Purpose of Purchase" required>
                    <RadioGroup
                      value={form.purpose}
                      onChange={v => set("purpose", v)}
                      options={[
                        { value: "personal", label: "Personal use / vacation home" },
                        { value: "investment", label: "Investment / capital appreciation" },
                        { value: "both", label: "Both personal & investment" },
                      ]}
                    />
                  </Field>
                  <Field label="Budget Range" required>
                    <RadioGroup
                      value={form.budget}
                      onChange={v => set("budget", v)}
                      options={[
                        { value: "50L_1Cr", label: "₹50 Lakh – ₹1 Crore" },
                        { value: "1Cr_3Cr", label: "₹1 Crore – ₹3 Crore" },
                        { value: "3Cr_5Cr", label: "₹3 Crore – ₹5 Crore" },
                        { value: "5Cr_plus", label: "₹5 Crore+" },
                      ]}
                    />
                  </Field>
                  <Field label="Your Exact Budget (in ₹)" hint="e.g. ₹1.5 Crore, ₹75 Lakh">
                    <TextInput placeholder="e.g. ₹1.5 Crore" value={form.budgetExact || ""} onChange={v => set("budgetExact", v)} />
                  </Field>
                </>}

                {/* Section 4 — Timeline */}
                {section === 4 && <>
                  <Field label="When are you planning to close?" required hint="We prioritise buyers in the first two categories.">
                    <RadioGroup
                      value={form.timeline}
                      onChange={v => set("timeline", v)}
                      options={[
                        { value: "immediate", label: "Immediate — within 0–30 days" },
                        { value: "1_3mo", label: "1–3 months" },
                        { value: "3_6mo", label: "3–6 months" },
                        { value: "exploring", label: "Just exploring (low priority)" },
                      ]}
                      flagValues={["exploring"]}
                    />
                  </Field>
                </>}

                {/* Section 5 — Funding */}
                {section === 5 && <>
                  <Field label="Funding Source" required>
                    <RadioGroup
                      value={form.funding}
                      onChange={v => set("funding", v)}
                      options={[
                        { value: "self_funded", label: "Self-funded / cash ready" },
                        { value: "loan_approved", label: "Home loan — pre-approved" },
                        { value: "loan_process", label: "Home loan — in process" },
                        { value: "not_decided", label: "Not yet decided (low priority)" },
                      ]}
                      flagValues={["not_decided"]}
                    />
                  </Field>
                </>}

                {/* Section 6 — Requirements */}
                {section === 6 && <>
                  <Field label="Type of Land" required>
                    <RadioGroup
                      value={form.landType}
                      onChange={v => set("landType", v)}
                      options={[
                        { value: "settlement", label: "Settlement / Residential" },
                        { value: "orchard", label: "Orchard / Plantation" },
                        { value: "agricultural", label: "Agricultural" },
                        { value: "commercial", label: "Commercial" },
                      ]}
                    />
                  </Field>
                  <Field label="Preferred Location in Goa" required>
                    <TextInput placeholder="e.g. North Goa, South Goa, Quepem, Anjuna…" value={form.location} onChange={v => set("location", v)} />
                  </Field>
                  <Field label="Minimum Land Size Required" required>
                    <TextInput placeholder="e.g. 2,000 sqm / 0.5 acres / 5 cents" value={form.minSize} onChange={v => set("minSize", v)} />
                  </Field>
                  <Field label="Specific Requirements">
                    <TextInput placeholder="e.g. Road touch, sea view, river facing, clear title…" value={form.specificReq} onChange={v => set("specificReq", v)} />
                  </Field>
                </>}

                {/* Section 7 — Site Visit */}
                {section === 7 && <>
                  <Field label="Are you ready for a site visit after shortlisting?" required hint="Key filter — brokers cannot usually commit on behalf of buyers.">
                    <RadioGroup
                      value={form.siteVisitReady}
                      onChange={v => set("siteVisitReady", v)}
                      options={[
                        { value: "yes", label: "Yes, I am ready to visit personally" },
                        { value: "no", label: "No, I need a virtual tour only" },
                      ]}
                      flagValues={["no"]}
                    />
                  </Field>
                  <Field label="Who will attend the site visit?" required>
                    <RadioGroup
                      value={form.whoAttends}
                      onChange={v => set("whoAttends", v)}
                      options={[
                        { value: "myself", label: "Myself" },
                        { value: "family", label: "Myself + Family" },
                        { value: "advisor", label: "With my legal / financial advisor" },
                      ]}
                    />
                  </Field>
                </>}

                {/* Section 8 — Declaration */}
                {section === 8 && <>
                  <Field label="Have you previously dealt in real estate on behalf of others?" required hint="Cross-checked against earlier responses.">
                    <RadioGroup
                      value={form.dealHistory}
                      onChange={v => set("dealHistory", v)}
                      options={[
                        { value: "no", label: "No, I have not" },
                        { value: "yes", label: "Yes, I have acted as an agent / broker" },
                      ]}
                      flagValues={["yes"]}
                    />
                  </Field>

                  <div style={{
                    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14, padding: "20px 22px", marginBottom: 24,
                  }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 14, letterSpacing: "0.02em", fontFamily: "'DM Sans', sans-serif" }}>
                      📜 Declaration & Agreement
                    </p>
                    {[
                      "I am a direct buyer and not acting as a broker or agent",
                      "All information provided in this form is accurate and truthful",
                      "I understand that a 2% brokerage fee applies only if I am a disclosed, registered broker representing a verified end-buyer",
                      "Any misrepresentation will result in immediate cancellation of all dealings",
                      "SwiftSell Real Estate reserves the right to verify my identity before proceeding",
                    ].map((clause, i) => (
                      <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                        <span style={{ color: BRAND.cyan, fontSize: 13, flexShrink: 0, marginTop: 1 }}>✓</span>
                        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{clause}</span>
                      </div>
                    ))}
                  </div>

                  <div
                    onClick={() => set("declaration", !form.declaration)}
                    style={{ display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer", marginBottom: 8 }}
                  >
                    <div style={{
                      width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1,
                      border: `2px solid ${form.declaration ? BRAND.cyan : "rgba(255,255,255,0.2)"}`,
                      background: form.declaration ? BRAND.cyan : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                    }}>
                      {form.declaration && <span style={{ color: "#fff", fontSize: 13, fontWeight: 800 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
                      I confirm all the above declarations are true and I agree to proceed under these terms.{" "}
                      <span style={{ color: BRAND.cyan }}>*</span>
                    </span>
                  </div>
                </>}

              </div>

              {/* Nav Buttons */}
              <div style={styles.navRow}>
                {section > 1 && (
                  <button style={styles.btnBack} onClick={() => { setSection(s => s - 1); setTimeout(scrollTop, 50); }}>
                    ← Back
                  </button>
                )}
                <button
                  style={btnNext(canProceed() && !submitting)}
                  onClick={handleNext}
                  disabled={!canProceed() || submitting}
                >
                  {submitting ? "Submitting…" : section === 8 ? "Submit Application →" : "Continue →"}
                </button>
              </div>
            </div>
          )}

          {/* ── BROKER REJECTED ── */}
          {submitted && flagged && (
            <div className="fade" style={{ padding: "48px 32px", textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
              <h2 style={{ ...styles.title, fontSize: 20, marginBottom: 12 }}>Application Not Eligible</h2>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, maxWidth: 380, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
                Based on your responses, your profile does not meet our direct buyer criteria at this time.
                We only proceed with verified end-buyers for premium Goa land transactions.
              </p>
              <div style={{
                background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)",
                borderRadius: 12, padding: "14px 18px", marginBottom: 28,
              }}>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif" }}>
                  If you are a registered broker with a verified buyer, please contact us directly on WhatsApp
                  with your client's details. A <strong style={{ color: BRAND.orange }}>2% brokerage fee</strong> applies on successful closure.
                </p>
              </div>
              <a
                href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}`}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 10,
                  padding: "13px 28px", borderRadius: 12,
                  background: "rgba(37,211,102,0.12)", border: "1px solid rgba(37,211,102,0.3)",
                  color: "#25d366", fontSize: 14, fontWeight: 700, textDecoration: "none",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                💬 Contact on WhatsApp
              </a>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {submitted && !flagged && (
            <div className="fade" style={{ padding: "48px 32px", textAlign: "center" }}>
              <div style={{
                width: 72, height: 72, borderRadius: "50%", margin: "0 auto 20px",
                background: "rgba(34,197,94,0.12)", border: "2px solid rgba(34,197,94,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32,
              }}>✅</div>
              <h2 style={{ ...styles.title, fontSize: 22, marginBottom: 10 }}>Application Received</h2>
              <ScoreTag score={finalScore} />
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, maxWidth: 380, margin: "20px auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
                Thank you, <strong style={{ color: "#fff" }}>{form.fullName.split(" ")[0]}</strong>.
                We review only a limited number of buyers each week.
                If shortlisted, our team will connect with curated opportunities within 24–48 hours.
              </p>
              <div style={{
                background: BRAND.cyanLight, border: "1px solid rgba(29,157,216,0.2)",
                borderRadius: 12, padding: "16px 20px", marginBottom: 28, textAlign: "left",
              }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: BRAND.cyan, marginBottom: 10, fontFamily: "'DM Sans', sans-serif" }}>
                  📍 Your Requirement Summary
                </p>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 2, fontFamily: "'DM Sans', sans-serif" }}>
                  <div>🏡 Land type: <strong style={{ color: "#fff" }}>{form.landType}</strong></div>
                  <div>📍 Location: <strong style={{ color: "#fff" }}>{form.location}</strong></div>
                  <div>📐 Min size: <strong style={{ color: "#fff" }}>{form.minSize}</strong></div>
                  <div>💰 Budget: <strong style={{ color: "#fff" }}>{form.budget?.replace("_", "–").replace("Cr", " Cr").replace("L", " Lakh").replace("plus", "+")}</strong></div>
                  <div>⏳ Timeline: <strong style={{ color: "#fff" }}>{form.timeline?.replace(/_/g, " ")}</strong></div>
                  <div>💵 Funding: <strong style={{ color: "#fff" }}>{form.funding?.replace(/_/g, " ")}</strong></div>
                </div>
              </div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif" }}>
                We only proceed with verified direct buyers. Your data is kept strictly confidential.
              </p>
            </div>
          )}

        </div>

        <p style={{ marginTop: 20, fontSize: 11, color: "rgba(255,255,255,0.2)", textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>
          © SwiftSell Real Estate · swiftsellrealestate.com · Goa, India
        </p>
      </div>
    </>
  );
}
