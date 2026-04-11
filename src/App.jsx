import { useState, useRef } from "react";

const CONFIG = {
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzRt7yg8hsxMRiK0PWGDoUj0iu_dNZ9XaLGj3GDZPwrFKhsJvmpCiw2wdqCRr2jJZM/exec",
  WHATSAPP_NUMBER: "918668924908",
};

const C = {
  cyan: "#1d9dd8",
  cyanBright: "#0f7ab5",
  orange: "#f36c26",
  pageBg: "#f5f7fa",
  cardBg: "#ffffff",
  cardBorder: "rgba(0,0,0,0.09)",
  hdrBg: "#f8fafc",
  inputBg: "#f8fafc",
  inputBorder: "rgba(0,0,0,0.13)",
  textPrimary: "#111827",
  textSecondary: "#4b5563",
  textMuted: "#6b7280",
  textHint: "#9ca3af",
};

const LAND_TYPE_OPTIONS = [
  { value: "settlement", label: "Settlement / Residential" },
  { value: "orchard", label: "Orchard / Plantation" },
  { value: "agricultural", label: "Agricultural" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial Zone" },
  { value: "other", label: "Other" },
];

const PURPOSE_OPTIONS = [
  { value: "personal", label: "Personal use / vacation home" },
  { value: "investment", label: "Investment / capital appreciation" },
  { value: "both", label: "Both personal & investment" },
  { value: "other", label: "Other" },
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

function getTag(score) {
  if (score >= 60) return "🔥 HOT";
  if (score >= 40) return "🌡 WARM";
  return "❄️ COLD";
}

const cardStyle = {
  width: "100%",
  maxWidth: 580,
  background: C.cardBg,
  borderRadius: 20,
  border: `1px solid ${C.cardBorder}`,
  boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.05)",
  overflow: "hidden",
};

const RadioGroup = ({ options, value, onChange, accent = C.cyan }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    {options.map((opt) => {
      const sel = value === opt.value;
      return (
        <div
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "12px 16px", borderRadius: 10, cursor: "pointer",
            border: `1.5px solid ${sel ? accent : "rgba(0,0,0,0.10)"}`,
            background: sel ? `${accent}11` : "#fafafa",
            transition: "all 0.18s",
          }}
        >
          <div style={{
            width: 17, height: 17, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${sel ? accent : "#cbd5e1"}`,
            background: sel ? accent : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {sel && <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ color: sel ? C.textPrimary : C.textSecondary, fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
            {opt.label}
          </span>
        </div>
      );
    })}
  </div>
);

const Field = ({ label, required, children, hint, accent = C.cyan }) => (
  <div style={{ marginBottom: 20 }}>
    <label style={{
      display: "block", marginBottom: 7, fontSize: 10, fontWeight: 700,
      letterSpacing: "0.08em", color: C.textMuted,
      fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase",
    }}>
      {label} {required && <span style={{ color: accent }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ marginTop: 5, fontSize: 11, color: C.textHint, fontFamily: "'DM Sans', sans-serif" }}>{hint}</p>}
  </div>
);

const TInput = ({ placeholder, value, onChange, type = "text", accent = C.cyan }) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      width: "100%", padding: "12px 14px",
      background: C.inputBg, border: `1.5px solid ${C.inputBorder}`,
      borderRadius: 10, color: C.textPrimary, fontSize: 14,
      fontFamily: "'DM Sans', sans-serif",
      outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
    }}
    onFocus={(e) => { e.target.style.borderColor = accent; e.target.style.background = `${accent}08`; }}
    onBlur={(e) => { e.target.style.borderColor = C.inputBorder; e.target.style.background = C.inputBg; }}
  />
);

const SectionHeader = ({ icon, title, subtitle }) => (
  <div style={{
    display: "flex", alignItems: "center", gap: 10,
    padding: "14px 0 12px",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    marginBottom: 20, marginTop: 10,
  }}>
    <span style={{ fontSize: 16 }}>{icon}</span>
    <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{title}</span>
    <span style={{ fontSize: 11, color: C.textHint, marginLeft: "auto" }}>{subtitle}</span>
  </div>
);

const Pill = ({ children, color, bg }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "4px 12px", borderRadius: 20, background: bg,
    border: `1px solid ${color}33`, marginBottom: 14,
  }}>
    <div style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
    <span style={{ fontSize: 10, fontWeight: 700, color, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>
      {children}
    </span>
  </div>
);

const DeclarationBox = ({ items, accent }) => (
  <div style={{
    background: `${accent}0d`, border: `1px solid ${accent}2e`,
    borderRadius: 12, padding: "16px 18px", marginBottom: 20,
  }}>
    <p style={{ fontSize: 10, fontWeight: 700, color: accent, marginBottom: 10, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
      📜 Declaration
    </p>
    {items.map((c, i) => (
      <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, alignItems: "flex-start" }}>
        <span style={{ color: accent, fontSize: 11, flexShrink: 0, marginTop: 1 }}>✓</span>
        <span style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{c}</span>
      </div>
    ))}
  </div>
);

const Checkbox = ({ checked, onChange, label, accent }) => (
  <div onClick={onChange} style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", marginBottom: 24 }}>
    <div style={{
      width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1,
      border: `2px solid ${checked ? accent : "#cbd5e1"}`,
      background: checked ? accent : "transparent",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "all 0.2s",
    }}>
      {checked && <span style={{ color: "#fff", fontSize: 11, fontWeight: 800 }}>✓</span>}
    </div>
    <span style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>
      {label} <span style={{ color: accent }}>*</span>
    </span>
  </div>
);

// ─── BUYER FORM ──────────────────────────────────────────────────────────────

function BuyerForm({ onBack }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const [f, setF] = useState({
    fullName: "", phone: "", email: "", city: "", socialProfile: "",
    purchasingForSelf: "", hasPurchasedBefore: "",
    purpose: "", purposeOther: "", budget: "",
    timeline: "", funding: "",
    landType: "", landTypeOther: "", location: "", minSize: "", specificReq: "", propertyRef: "",
    siteVisitReady: "", whoAttends: "",
    dealHistory: "", declaration: false,
  });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    const land = f.landType === "other" ? f.landTypeOther : f.landType;
    const purpose = f.purpose === "other" ? f.purposeOther : f.purpose;
    const required = [
      f.fullName, f.phone, f.email, f.city, f.socialProfile,
      f.purchasingForSelf, f.hasPurchasedBefore,
      purpose, f.budget, f.timeline, f.funding,
      land, f.location, f.minSize,
      f.siteVisitReady, f.whoAttends, f.dealHistory,
    ];
    if (required.some((v) => !v) || !f.declaration) {
      alert("Please complete all required fields and accept the declaration.");
      return;
    }
    setBusy(true);
    const score = calcScore(f);
    const payload = {
      ...f, purpose, landType: land, score, tag: getTag(score), type: "BUYER",
    };
    try {
      await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {}
    setBusy(false);
    setDone(true);
    setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const HDR = { padding: "22px 28px 18px", background: C.hdrBg, borderBottom: "1px solid rgba(0,0,0,0.07)" };
  const BODY = { padding: "24px 28px 0" };
  const FOOT = { padding: "20px 28px 28px", background: C.hdrBg, borderTop: "1px solid rgba(0,0,0,0.07)" };

  return (
    <div ref={ref} style={cardStyle}>
      <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${C.cyan} 40%, ${C.cyanBright})` }} />

      {!done ? (
        <>
          <div style={HDR}>
            <button
              onClick={onBack}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: C.textMuted, fontFamily: "'DM Sans', sans-serif", padding: 0, marginBottom: 12 }}
            >
              ← Back to selection
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `linear-gradient(135deg, ${C.cyan}, #1060a0)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>👤</div>
              <div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>Direct Buyer Application</div>
                <div style={{ fontSize: 13, color: C.textMuted, marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>Complete all sections below to submit your qualification</div>
              </div>
            </div>
          </div>

          <div style={BODY}>
            {/* Section 1: Identity */}
            <SectionHeader icon="👤" title="Identity Verification" subtitle="Basic details" />
            <Field label="Full Name (as per ID)" required accent={C.cyan}><TInput placeholder="e.g. Rajesh Kumar Mehta" value={f.fullName} onChange={(v) => set("fullName", v)} accent={C.cyan} /></Field>
            <Field label="WhatsApp Number" required accent={C.cyan}><TInput placeholder="+91 98XXX XXXXX" value={f.phone} onChange={(v) => set("phone", v)} type="tel" accent={C.cyan} /></Field>
            <Field label="Email Address" required accent={C.cyan}><TInput placeholder="rajesh@email.com" value={f.email} onChange={(v) => set("email", v)} type="email" accent={C.cyan} /></Field>
            <Field label="City of Residence" required accent={C.cyan}><TInput placeholder="e.g. Mumbai, Dubai, Singapore" value={f.city} onChange={(v) => set("city", v)} accent={C.cyan} /></Field>
            <Field label="Social Profile URL (Instagram / Facebook / LinkedIn)" required accent={C.cyan}><TInput placeholder="https://instagram.com/yourprofile" value={f.socialProfile} onChange={(v) => set("socialProfile", v)} accent={C.cyan} /></Field>

            {/* Section 2: Qualification */}
            <SectionHeader icon="✅" title="Buyer Qualification" subtitle="Eligibility screening" />
            <Field label="Are you purchasing for yourself?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.purchasingForSelf} onChange={(v) => set("purchasingForSelf", v)} options={[{ value: "yes", label: "Yes, for myself / my family" }, { value: "no", label: "No, on behalf of someone else" }]} />
            </Field>
            <Field label="Have you purchased property before?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.hasPurchasedBefore} onChange={(v) => set("hasPurchasedBefore", v)} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No, this is my first purchase" }]} />
            </Field>

            {/* Section 3: Investment Profile */}
            <SectionHeader icon="📊" title="Investment Profile" subtitle="Purpose & budget" />
            <Field label="Purpose of Purchase" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.purpose} onChange={(v) => { set("purpose", v); }} options={PURPOSE_OPTIONS} />
              {f.purpose === "other" && (
                <div style={{ marginTop: 8 }}><TInput placeholder="Please describe your purpose..." value={f.purposeOther} onChange={(v) => set("purposeOther", v)} accent={C.cyan} /></div>
              )}
            </Field>
            <Field label="Your Budget" required accent={C.cyan} hint="e.g. ₹1.5 Crore, ₹75 Lakh, ₹50 Lakh">
              <TInput placeholder="e.g. ₹1.5 Crore" value={f.budget} onChange={(v) => set("budget", v)} accent={C.cyan} />
            </Field>

            {/* Section 4: Timeline */}
            <SectionHeader icon="🗓️" title="Purchase Timeline" subtitle="How soon?" />
            <Field label="When are you planning to close?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.timeline} onChange={(v) => set("timeline", v)} options={[
                { value: "immediate", label: "Immediate — within 0–30 days" },
                { value: "1_3mo", label: "1–3 months" },
                { value: "3_6mo", label: "3–6 months" },
                { value: "exploring", label: "Just exploring" },
              ]} />
            </Field>

            {/* Section 5: Financial */}
            <SectionHeader icon="💰" title="Financial Readiness" subtitle="Funding status" />
            <Field label="Funding Source" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.funding} onChange={(v) => set("funding", v)} options={[
                { value: "self_funded", label: "Self-funded / cash ready" },
                { value: "loan_approved", label: "Home loan — pre-approved" },
                { value: "loan_process", label: "Home loan — in process" },
                { value: "not_decided", label: "Not yet decided" },
              ]} />
            </Field>

            {/* Section 6: Requirement */}
            <SectionHeader icon="📍" title="Requirement Details" subtitle="What you need" />
            <Field label="Type of Land" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.landType} onChange={(v) => set("landType", v)} options={LAND_TYPE_OPTIONS} />
              {f.landType === "other" && (
                <div style={{ marginTop: 8 }}><TInput placeholder="Please describe the land type..." value={f.landTypeOther} onChange={(v) => set("landTypeOther", v)} accent={C.cyan} /></div>
              )}
            </Field>
            <Field label="Preferred Location in Goa" required accent={C.cyan}><TInput placeholder="e.g. North Goa, South Goa, Quepem…" value={f.location} onChange={(v) => set("location", v)} accent={C.cyan} /></Field>
            <Field label="Minimum Land Size Required" required accent={C.cyan}><TInput placeholder="e.g. 2,000 sqm / 0.5 acres / 5 cents" value={f.minSize} onChange={(v) => set("minSize", v)} accent={C.cyan} /></Field>
            <Field label="Specific Requirements"><TInput placeholder="e.g. Road touch, sea view, river facing…" value={f.specificReq} onChange={(v) => set("specificReq", v)} accent={C.cyan} /></Field>
            <Field label="Property ID or Listing Link" hint="Optional — if you saw a specific SwiftSell listing"><TInput placeholder="e.g. SGA-154 or swiftsellrealestate.com/..." value={f.propertyRef} onChange={(v) => set("propertyRef", v)} accent={C.cyan} /></Field>

            {/* Section 7: Site Visit */}
            <SectionHeader icon="🚗" title="Site Visit Readiness" subtitle="Commitment check" />
            <Field label="Ready for a site visit after shortlisting?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.siteVisitReady} onChange={(v) => set("siteVisitReady", v)} options={[
                { value: "yes", label: "Yes, I am ready to visit personally" },
                { value: "no", label: "No, I need a virtual tour only" },
              ]} />
            </Field>
            <Field label="Who will attend the site visit?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.whoAttends} onChange={(v) => set("whoAttends", v)} options={[
                { value: "myself", label: "Myself" },
                { value: "family", label: "Myself + Family" },
                { value: "advisor", label: "With my legal / financial advisor" },
              ]} />
            </Field>

            {/* Section 8: Declaration */}
            <SectionHeader icon="📜" title="Declaration" subtitle="Binding confirmation" />
            <Field label="Previously dealt in real estate on behalf of others?" required accent={C.cyan}>
              <RadioGroup accent={C.cyan} value={f.dealHistory} onChange={(v) => set("dealHistory", v)} options={[
                { value: "no", label: "No, I have not" },
                { value: "yes", label: "Yes, I have acted as an agent / broker" },
              ]} />
            </Field>
            <DeclarationBox accent={C.cyan} items={[
              "I am a direct buyer and not acting as a broker or agent",
              "All information provided in this form is accurate and truthful",
              "I understand that a 2% brokerage fee applies only if I am a disclosed, registered broker",
              "Any misrepresentation will result in immediate cancellation of all dealings",
              "SwiftSell Real Estate reserves the right to verify my identity before proceeding",
            ]} />
            <Checkbox
              checked={f.declaration}
              onChange={() => set("declaration", !f.declaration)}
              label="I confirm all the above declarations are true and agree to proceed."
              accent={C.cyan}
            />
          </div>

          <div style={FOOT}>
            <button
              onClick={handleSubmit}
              disabled={busy}
              style={{
                width: "100%", padding: "14px", borderRadius: 10, border: "none",
                background: busy ? "#e2e8f0" : C.cyan, color: busy ? "#9ca3af" : "#fff",
                fontSize: 14, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer",
                fontFamily: "'DM Sans', sans-serif",
                boxShadow: busy ? "none" : `0 4px 14px ${C.cyan}55`,
                transition: "all 0.2s",
              }}
            >
              {busy ? "Submitting…" : "Submit Application →"}
            </button>
          </div>
        </>
      ) : (
        <div style={{ padding: "52px 32px", textAlign: "center", background: C.cardBg }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 20px", background: "rgba(22,163,74,0.10)", border: "1px solid rgba(22,163,74,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>✅</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: C.textPrimary, marginBottom: 10, letterSpacing: "-0.02em" }}>Application Received</h2>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 20, background: "rgba(22,163,74,0.08)", border: "1px solid rgba(22,163,74,0.22)", marginBottom: 18 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a" }} />
            <span style={{ fontSize: 11, color: "#16a34a", fontWeight: 700, letterSpacing: "0.08em", fontFamily: "'DM Sans', sans-serif" }}>YOU WILL BE CONTACTED SHORTLY</span>
          </div>
          <p style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.7, maxWidth: 360, margin: "0 auto 22px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: C.textPrimary }}>{f.fullName.split(" ")[0]}</strong>. We review a limited number of buyers each week. If shortlisted, our team will connect within 24–48 hours.
          </p>
          <div style={{ background: "rgba(29,157,216,0.05)", border: "1px solid rgba(29,157,216,0.14)", borderRadius: 12, padding: "14px 18px", marginBottom: 22, textAlign: "left" }}>
            <p style={{ fontSize: 10, fontWeight: 700, color: C.cyan, marginBottom: 10, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>📍 Your Requirement Summary</p>
            <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 2.1, fontFamily: "'DM Sans', sans-serif" }}>
              <div>🏡 Land type: <strong style={{ color: C.textPrimary }}>{f.landType === "other" ? f.landTypeOther : f.landType}</strong></div>
              <div>📍 Location: <strong style={{ color: C.textPrimary }}>{f.location}</strong></div>
              <div>📐 Min size: <strong style={{ color: C.textPrimary }}>{f.minSize}</strong></div>
              <div>💰 Budget: <strong style={{ color: C.textPrimary }}>{f.budget}</strong></div>
              <div>⏳ Timeline: <strong style={{ color: C.textPrimary }}>{f.timeline?.replace(/_/g, " ")}</strong></div>
              {f.propertyRef && <div>🔗 Ref: <strong style={{ color: C.textPrimary }}>{f.propertyRef}</strong></div>}
            </div>
          </div>
          <a
            href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=Hi%20SwiftSell%2C%20I%20just%20submitted%20my%20buyer%20qualification%20form.%20My%20name%20is%20${encodeURIComponent(f.fullName)}.`}
            target="_blank" rel="noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 22px", borderRadius: 10, background: "rgba(37,211,102,0.08)", border: "1px solid rgba(37,211,102,0.25)", color: "#16a34a", fontSize: 13, fontWeight: 700, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}
          >
            💬 Message us on WhatsApp
          </a>
          <p style={{ marginTop: 18, fontSize: 11, color: C.textHint, fontFamily: "'DM Sans', sans-serif" }}>Your data is kept strictly confidential.</p>
        </div>
      )}
    </div>
  );
}

// ─── BROKER FORM ─────────────────────────────────────────────────────────────

function BrokerForm({ onBack }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const [f, setF] = useState({
    brokerName: "", brokerPhone: "", brokerEmail: "", agencyName: "", reraNumber: "",
    clientBudget: "", clientLocation: "", clientLandType: "", clientLandTypeOther: "",
    clientTimeline: "", declaration: false,
  });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    const land = f.clientLandType === "other" ? f.clientLandTypeOther : f.clientLandType;
    const required = [f.brokerName, f.brokerPhone, f.brokerEmail, f.agencyName, f.clientBudget, f.clientLocation, land, f.clientTimeline];
    if (required.some((v) => !v) || !f.declaration) {
      alert("Please complete all required fields and accept the declaration.");
      return;
    }
    setBusy(true);
    const payload = { ...f, clientLandType: land, type: "BROKER", score: 0, tag: "🏢 BROKER" };
    try {
      await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {}
    setBusy(false);
    setDone(true);
    setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const HDR = { padding: "22px 28px 18px", background: C.hdrBg, borderBottom: "1px solid rgba(0,0,0,0.07)" };
  const BODY = { padding: "24px 28px 0" };
  const FOOT = { padding: "20px 28px 28px", background: C.hdrBg, borderTop: "1px solid rgba(0,0,0,0.07)" };

  return (
    <div ref={ref} style={cardStyle}>
      <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${C.orange} 40%, ${C.orange}cc)` }} />

      {!done ? (
        <>
          <div style={HDR}>
            <button
              onClick={onBack}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: C.textMuted, fontFamily: "'DM Sans', sans-serif", padding: 0, marginBottom: 12 }}
            >
              ← Back to selection
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `linear-gradient(135deg, ${C.orange}, #b04f18)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>🏢</div>
              <div>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>Broker Inquiry Form</div>
                <div style={{ fontSize: 13, color: C.textMuted, marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>Complete all sections below to submit your client's requirement</div>
              </div>
            </div>
          </div>

          <div style={BODY}>
            <SectionHeader icon="🧑‍💼" title="Your Details" subtitle="Broker / agency info" />
            <Field label="Your Full Name" required accent={C.orange}><TInput placeholder="e.g. Priya Sharma" value={f.brokerName} onChange={(v) => set("brokerName", v)} accent={C.orange} /></Field>
            <Field label="WhatsApp Number" required accent={C.orange}><TInput placeholder="+91 98XXX XXXXX" value={f.brokerPhone} onChange={(v) => set("brokerPhone", v)} type="tel" accent={C.orange} /></Field>
            <Field label="Email Address" required accent={C.orange}><TInput placeholder="priya@agency.com" value={f.brokerEmail} onChange={(v) => set("brokerEmail", v)} type="email" accent={C.orange} /></Field>
            <Field label="Agency / Company Name" required accent={C.orange}><TInput placeholder="e.g. Sharma Properties" value={f.agencyName} onChange={(v) => set("agencyName", v)} accent={C.orange} /></Field>
            <Field label="RERA Registration Number" hint="Leave blank if not registered"><TInput placeholder="e.g. RERAGOA12345" value={f.reraNumber} onChange={(v) => set("reraNumber", v)} accent={C.orange} /></Field>

            <SectionHeader icon="📋" title="Client Requirement" subtitle="What they need" />
            <Field label="Client's Budget" required accent={C.orange}><TInput placeholder="e.g. ₹1.5 Crore" value={f.clientBudget} onChange={(v) => set("clientBudget", v)} accent={C.orange} /></Field>
            <Field label="Preferred Location in Goa" required accent={C.orange}><TInput placeholder="e.g. North Goa, Quepem…" value={f.clientLocation} onChange={(v) => set("clientLocation", v)} accent={C.orange} /></Field>
            <Field label="Type of Land Required" required accent={C.orange}>
              <RadioGroup accent={C.orange} value={f.clientLandType} onChange={(v) => set("clientLandType", v)} options={LAND_TYPE_OPTIONS} />
              {f.clientLandType === "other" && (
                <div style={{ marginTop: 8 }}><TInput placeholder="Please describe..." value={f.clientLandTypeOther} onChange={(v) => set("clientLandTypeOther", v)} accent={C.orange} /></div>
              )}
            </Field>
            <Field label="Client's Purchase Timeline" required accent={C.orange}>
              <RadioGroup accent={C.orange} value={f.clientTimeline} onChange={(v) => set("clientTimeline", v)} options={[
                { value: "immediate", label: "Immediate — within 0–30 days" },
                { value: "1_3mo", label: "1–3 months" },
                { value: "3_6mo", label: "3–6 months" },
                { value: "exploring", label: "Exploring options" },
              ]} />
            </Field>

            <SectionHeader icon="📜" title="Declaration" subtitle="Binding confirmation" />
            <DeclarationBox accent={C.orange} items={[
              "I confirm I am a registered broker representing a verified end-buyer",
              "All information provided is accurate and truthful",
              "I acknowledge that a 2% brokerage fee applies on successful transaction closure",
              "My client is aware of and has authorised this inquiry",
              "Any misrepresentation will result in cancellation of all dealings",
            ]} />
            <Checkbox
              checked={f.declaration}
              onChange={() => set("declaration", !f.declaration)}
              label="I confirm all the above declarations are true."
              accent={C.orange}
            />
          </div>

          <div style={FOOT}>
            <button
              onClick={handleSubmit}
              disabled={busy}
              style={{
                width: "100%", padding: "14px", borderRadius: 10, border: "none",
                background: busy ? "#e2e8f0" : C.orange, color: busy ? "#9ca3af" : "#fff",
                fontSize: 14, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer",
                fontFamily: "'DM Sans', sans-serif",
                boxShadow: busy ? "none" : `0 4px 14px ${C.orange}55`,
                transition: "all 0.2s",
              }}
            >
              {busy ? "Submitting…" : "Submit Inquiry →"}
            </button>
          </div>
        </>
      ) : (
        <div style={{ padding: "52px 32px", textAlign: "center", background: C.cardBg }}>
          <div style={{ fontSize: 48, marginBottom: 18 }}>🏢</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: C.textPrimary, marginBottom: 10, letterSpacing: "-0.02em" }}>Broker Inquiry Received</h2>
          <p style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.7, maxWidth: 360, margin: "0 auto 22px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: C.textPrimary }}>{f.brokerName.split(" ")[0]}</strong>. Our team will review your client's requirement and reach out within 24–48 hours if a match exists.
          </p>
          <div style={{ background: "rgba(243,108,38,0.06)", border: "1px solid rgba(243,108,38,0.18)", borderRadius: 12, padding: "14px 18px" }}>
            <p style={{ fontSize: 13, color: C.textSecondary, fontFamily: "'DM Sans', sans-serif" }}>A <strong style={{ color: C.orange }}>2% brokerage fee</strong> applies on successful closure.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── INTRO CARD ───────────────────────────────────────────────────────────────

function IntroCard({ onSelect }) {
  return (
    <div style={cardStyle}>
      <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${C.cyan} 40%, ${C.cyanBright})` }} />
      <div style={{ padding: "40px 32px 32px", background: C.cardBg }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Pill color={C.cyan} bg="rgba(29,157,216,0.08)">Verified Buyers Only · Goa</Pill>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, fontWeight: 700, color: C.textPrimary, margin: "0 0 12px", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            Premium Land<br /><span style={{ color: C.cyan }}>Qualification Portal</span>
          </h1>
          <p style={{ color: C.textSecondary, fontSize: 13, lineHeight: 1.75, maxWidth: 360, margin: "0 auto", fontFamily: "'DM Sans', sans-serif" }}>
            We work exclusively with <strong style={{ color: C.textPrimary }}>serious, verified buyers</strong> for premium land transactions across Goa.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", marginBottom: 26, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(0,0,0,0.07)", background: "#f8fafc" }}>
          {[["Premium", "Listings"], ["Direct", "Transactions"], ["Verified", "Buyers Only"]].map(([t, b], i) => (
            <div key={i} style={{ padding: "14px 10px", textAlign: "center", borderRight: i < 2 ? "1px solid rgba(0,0,0,0.06)" : "none" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.cyan, fontFamily: "'DM Sans', sans-serif", marginBottom: 2 }}>{t}</div>
              <div style={{ fontSize: 11, color: C.textMuted, fontFamily: "'DM Sans', sans-serif" }}>{b}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
          {[
            { key: "buyer", label: "Direct Buyer", sub: "Purchasing for myself or my family", icon: "👤", color: C.cyan, iconBg: `linear-gradient(135deg, ${C.cyan}, #1060a0)`, borderC: "rgba(29,157,216,0.22)", bgC: "rgba(29,157,216,0.05)", hoverBg: "rgba(29,157,216,0.10)", hoverBorder: "rgba(29,157,216,0.45)" },
            { key: "broker", label: "Broker / Agent", sub: "Representing a client · 2% brokerage applies", icon: "🏢", color: C.orange, iconBg: `linear-gradient(135deg, ${C.orange}, #b04f18)`, borderC: "rgba(243,108,38,0.20)", bgC: "rgba(243,108,38,0.05)", hoverBg: "rgba(243,108,38,0.10)", hoverBorder: "rgba(243,108,38,0.42)" },
          ].map(({ key, label, sub, icon, color, iconBg, borderC, bgC }) => (
            <div
              key={key}
              onClick={() => onSelect(key)}
              style={{ padding: "18px 20px", borderRadius: 14, cursor: "pointer", background: bgC, border: `1.5px solid ${borderC}`, transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = key === "buyer" ? "rgba(29,157,216,0.10)" : "rgba(243,108,38,0.10)"; e.currentTarget.style.borderColor = key === "buyer" ? "rgba(29,157,216,0.45)" : "rgba(243,108,38,0.42)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = bgC; e.currentTarget.style.borderColor = borderC; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, flexShrink: 0, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{icon}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, color: C.textPrimary, fontSize: 14, marginBottom: 2, fontFamily: "'DM Sans', sans-serif" }}>{label}</p>
                  <p style={{ fontSize: 12, color: C.textSecondary, fontFamily: "'DM Sans', sans-serif" }}>{sub}</p>
                </div>
                <span style={{ color, fontSize: 16, opacity: 0.6 }}>→</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "#f8fafc", border: "1px solid rgba(0,0,0,0.07)", borderRadius: 10, padding: "12px 16px" }}>
          {["Incomplete or vague responses will not be processed", "Only qualified buyers will be contacted", "Misrepresentation leads to permanent disqualification"].map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: i < 2 ? 6 : 0, alignItems: "flex-start" }}>
              <span style={{ color: C.orange, fontSize: 10, flexShrink: 0, marginTop: 3 }}>▸</span>
              <span style={{ fontSize: 12, color: C.textMuted, fontFamily: "'DM Sans', sans-serif" }}>{t}</span>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 14, fontSize: 10, color: C.textHint, textAlign: "center", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.06em" }}>~4 MINUTES · STRICTLY CONFIDENTIAL</p>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath] = useState(null);
  const ref = useRef(null);
  const scroll = () => setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth" }), 50);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Cormorant+Garamond:wght@600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.pageBg}; }
        input { -webkit-appearance: none; }
        input::placeholder { color: #aab0bb; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div
        ref={ref}
        style={{
          minHeight: "100vh",
          background: `radial-gradient(ellipse 90% 55% at 50% -5%, rgba(29,157,216,0.06) 0%, transparent 65%), ${C.pageBg}`,
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "36px 16px 64px",
        }}
      >
        {/* Logo */}
        <div style={{ marginBottom: 28, animation: "fadeUp 0.5s ease forwards" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 16,
            padding: "10px 22px 10px 10px", borderRadius: 60,
            background: "#ffffff", border: "1px solid rgba(0,0,0,0.09)",
            boxShadow: "0 2px 14px rgba(0,0,0,0.07)",
          }}>
            <img
              src="https://res.cloudinary.com/dkuawsi8s/image/upload/v1772011223/logo-300_qsxv9l.webp"
              alt="SwiftSell Real Estate"
              style={{ width: 64, height: 64, objectFit: "contain" }}
            />
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: "#111827", letterSpacing: "-0.01em", lineHeight: 1 }}>SwiftSell</div>
              <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.12em", fontFamily: "'DM Sans', sans-serif", marginTop: 4, textTransform: "uppercase" }}>Real Estate · Goa</div>
            </div>
          </div>
        </div>

        {!path && <IntroCard onSelect={(p) => { setPath(p); scroll(); }} />}
        {path === "buyer" && <BuyerForm onBack={() => { setPath(null); scroll(); }} />}
        {path === "broker" && <BrokerForm onBack={() => { setPath(null); scroll(); }} />}

        <p style={{ marginTop: 24, fontSize: 10, color: "#9ca3af", textAlign: "center", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.07em" }}>
          © SWIFTSELL REAL ESTATE · SWIFTSELLREALESTATE.COM · GOA, INDIA
        </p>
      </div>
    </>
  );
}
