import { useState, useRef, useEffect } from "react";

const CONFIG = {
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzRt7yg8hsxMRiK0PWGDoUj0iu_dNZ9XaLGj3GDZPwrFKhsJvmpCiw2wdqCRr2jJZM/exec",
  WHATSAPP_NUMBER: "918668924908",
};

const BRAND = {
  navy: "#060f1e",
  cyan: "#1d9dd8",
  cyanBright: "#38bdf8",
  orange: "#f36c26",
  orangeLight: "rgba(243,108,38,0.15)",
  cyanLight: "rgba(29,157,216,0.12)",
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
          border: `1.5px solid ${sel ? BRAND.cyan : "rgba(255,255,255,0.12)"}`,
          background: sel ? BRAND.cyanLight : "rgba(255,255,255,0.04)",
          transition: "all 0.2s",
        }}>
          <div style={{
            width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${sel ? BRAND.cyan : "rgba(255,255,255,0.35)"}`,
            background: sel ? BRAND.cyan : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {sel && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ color: sel ? "#fff" : "rgba(255,255,255,0.75)", fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>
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
      display: "block", marginBottom: 8, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.08em", color: "rgba(255,255,255,0.55)",
      fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase",
    }}>
      {label} {required && <span style={{ color: BRAND.cyan }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>{hint}</p>}
  </div>
);

const TInput = ({ placeholder, value, onChange, type = "text" }) => (
  <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
    style={{
      width: "100%", padding: "13px 16px",
      background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.12)",
      borderRadius: 10, color: "#fff", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
      outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
    }}
    onFocus={(e) => e.target.style.borderColor = BRAND.cyan}
    onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.12)"}
  />
);

const ProgressBar = ({ current, total }) => (
  <div style={{ marginBottom: 28 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.05em" }}>STEP {current} OF {total}</span>
      <span style={{ fontSize: 11, color: BRAND.cyan, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "0.05em" }}>{Math.round((current / total) * 100)}% COMPLETE</span>
    </div>
    <div style={{ height: 2, background: "rgba(255,255,255,0.1)", borderRadius: 2 }}>
      <div style={{ height: "100%", borderRadius: 2, background: `linear-gradient(90deg, ${BRAND.cyan}, ${BRAND.cyanBright})`, width: `${(current / total) * 100}%`, transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)" }} />
    </div>
  </div>
);

// ── CARD: lighter background so it's clearly visible ──
const CARD = {
  width: "100%", maxWidth: 540,
  background: "linear-gradient(160deg, rgba(15,35,70,0.97) 0%, rgba(10,22,48,0.99) 100%)",
  borderRadius: 16, border: "1px solid rgba(255,255,255,0.10)",
  boxShadow: "0 40px 100px rgba(0,0,0,0.5), 0 0 0 1px rgba(29,157,216,0.08)",
  overflow: "hidden",
};

const HDR = { padding: "28px 32px 22px", borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" };
const TITLE = { fontSize: 20, fontWeight: 700, color: "#fff", margin: "0 0 4px", letterSpacing: "-0.02em", fontFamily: "'Cormorant Garamond', serif" };
const NAV = { display: "flex", gap: 12, padding: "20px 32px 28px", borderTop: "1px solid rgba(255,255,255,0.08)" };
const BACK_BTN = { flex: 1, padding: "13px", borderRadius: 10, background: "transparent", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" };
const nextBtn = (ok) => ({ flex: 2, padding: "13px", borderRadius: 10, background: ok ? `linear-gradient(135deg, ${BRAND.cyan}, #1274a8)` : "rgba(255,255,255,0.06)", border: "none", color: ok ? "#fff" : "rgba(255,255,255,0.25)", fontSize: 13, fontWeight: 700, cursor: ok ? "pointer" : "not-allowed", transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif" });

function BrokerForm({ onBack }) {
  const [sec, setSec] = useState(1);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });
  const [f, setF] = useState({ brokerName: "", brokerPhone: "", brokerEmail: "", agencyName: "", reraNumber: "", clientBudget: "", clientLocation: "", clientLandType: "", clientLandTypeOther: "", clientTimeline: "", declaration: false });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const ok = () => {
    if (sec === 1) return f.brokerName && f.brokerPhone && f.brokerEmail && f.agencyName;
    if (sec === 2) return f.clientBudget && f.clientLocation && f.clientLandType && f.clientTimeline && (f.clientLandType !== "other" || f.clientLandTypeOther);
    if (sec === 3) return f.declaration;
    return true;
  };

  const next = async () => {
    if (sec < 3) { setSec(s => s + 1); setTimeout(scroll, 50); return; }
    setBusy(true);
    const submitData = { ...f, clientLandType: f.clientLandType === "other" ? f.clientLandTypeOther : f.clientLandType, type: "BROKER", score: 0, tag: "🏢 BROKER" };
    try { await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify(submitData) }); } catch (e) { }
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
      <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.orange}, transparent)` }} />
      {!done && <>
        <div style={HDR}>
          <ProgressBar current={sec} total={3} />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "3px 10px", borderRadius: 20, background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)", marginBottom: 16 }}>
            <span style={{ fontSize: 10 }}>{s.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: BRAND.orange, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>Broker · Section {sec}</span>
          </div>
          <h2 style={TITLE}>{s.title}</h2>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{s.subtitle}</p>
        </div>
        <div style={{ padding: "28px 32px 8px" }}>
          {sec === 1 && <>
            <Field label="Your Full Name" required><TInput placeholder="e.g. Priya Sharma" value={f.brokerName} onChange={v => set("brokerName", v)} /></Field>
            <Field label="WhatsApp Number" required>
              <TInput placeholder="+91 98XXX XXXXX" value={f.brokerPhone} onChange={v => set("brokerPhone", v)} type="tel" />
              {f.brokerPhone && (
                <a href={`tel:${f.brokerPhone.replace(/\D/g, "")}`} style={{ display: "inline-block", marginTop: 6, fontSize: 12, color: BRAND.cyan, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}>
                  📞 Tap to call {f.brokerPhone}
                </a>
              )}
            </Field>
            <Field label="Email Address" required><TInput placeholder="priya@agency.com" value={f.brokerEmail} onChange={v => set("brokerEmail", v)} type="email" /></Field>
            <Field label="Agency / Company Name" required><TInput placeholder="e.g. Sharma Properties" value={f.agencyName} onChange={v => set("agencyName", v)} /></Field>
            <Field label="RERA Registration Number" hint="Leave blank if not registered"><TInput placeholder="e.g. RERAGOA12345" value={f.reraNumber} onChange={v => set("reraNumber", v)} /></Field>
          </>}
          {sec === 2 && <>
            <Field label="Client's Budget" required><TInput placeholder="e.g. ₹1.5 Crore" value={f.clientBudget} onChange={v => set("clientBudget", v)} /></Field>
            <Field label="Preferred Location in Goa" required><TInput placeholder="e.g. North Goa, Quepem…" value={f.clientLocation} onChange={v => set("clientLocation", v)} /></Field>
            <Field label="Type of Land Required" required>
              <RadioGroup value={f.clientLandType} onChange={v => set("clientLandType", v)} options={LAND_TYPE_OPTIONS} />
              {f.clientLandType === "other" && <div style={{ marginTop: 10 }}><TInput placeholder="Please describe..." value={f.clientLandTypeOther} onChange={v => set("clientLandTypeOther", v)} /></div>}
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
            <div style={{ background: "rgba(243,108,38,0.06)", border: "1px solid rgba(243,108,38,0.18)", borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: BRAND.orange, marginBottom: 12, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>📜 Broker Declaration</p>
              {["I confirm I am a registered broker representing a verified end-buyer", "All information provided is accurate and truthful", "I acknowledge that a 2% brokerage fee applies on successful transaction closure", "My client is aware of and has authorised this inquiry", "Any misrepresentation will result in cancellation of all dealings"].map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                  <span style={{ color: BRAND.orange, fontSize: 12, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{c}</span>
                </div>
              ))}
            </div>
            <div onClick={() => set("declaration", !f.declaration)} style={{ display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
              <div style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1, border: `2px solid ${f.declaration ? BRAND.orange : "rgba(255,255,255,0.25)"}`, background: f.declaration ? BRAND.orange : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                {f.declaration && <span style={{ color: "#fff", fontSize: 12, fontWeight: 800 }}>✓</span>}
              </div>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>I confirm all the above declarations are true. <span style={{ color: BRAND.orange }}>*</span></span>
            </div>
          </>}
        </div>
        <div style={NAV}>
          <button style={BACK_BTN} onClick={() => sec === 1 ? onBack() : setSec(s => s - 1)}>← Back</button>
          <button style={nextBtn(ok() && !busy)} onClick={next} disabled={!ok() || busy}>{busy ? "Submitting…" : sec === 3 ? "Submit Inquiry →" : "Continue →"}</button>
        </div>
      </>}
      {done && (
        <div style={{ padding: "48px 32px", textAlign: "center" }}>
          <div style={{ fontSize: 44, marginBottom: 16 }}>🏢</div>
          <h2 style={{ ...TITLE, fontSize: 20, marginBottom: 10 }}>Broker Inquiry Received</h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.7, maxWidth: 360, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: "#fff" }}>{f.brokerName.split(" ")[0]}</strong>. Our team will review your client's requirement and reach out if there is a suitable match within 24–48 hours.
          </p>
          <div style={{ background: BRAND.orangeLight, border: "1px solid rgba(243,108,38,0.2)", borderRadius: 10, padding: "12px 16px" }}>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif" }}>A <strong style={{ color: BRAND.orange }}>2% brokerage fee</strong> applies on successful closure.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function BuyerForm({ onBack }) {
  const [sec, setSec] = useState(1);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState(0);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });

  const [f, setF] = useState({
    fullName: "", phone: "", email: "", city: "", socialProfile: "",
    purchasingForSelf: "", hasPurchasedBefore: "",
    purpose: "", purposeOther: "", budget: "",
    timeline: "", funding: "",
    landType: "", landTypeOther: "", location: "", minSize: "", specificReq: "", propertyRef: "",
    siteVisitReady: "", whoAttends: "",
    dealHistory: "", declaration: false,
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const ok = () => {
    switch (sec) {
      case 1: return f.fullName && f.phone && f.email && f.city && f.socialProfile;
      case 2: return f.purchasingForSelf && f.hasPurchasedBefore;
      case 3: return f.purpose && f.budget && (f.purpose !== "other" || f.purposeOther);
      case 4: return f.timeline;
      case 5: return f.funding;
      case 6: return f.landType && f.location && f.minSize && (f.landType !== "other" || f.landTypeOther);
      case 7: return f.siteVisitReady && f.whoAttends;
      case 8: return f.dealHistory && f.declaration;
      default: return true;
    }
  };

  const next = async () => {
    if (sec < 8) { setSec(s => s + 1); setTimeout(scroll, 50); return; }
    const s = calcScore(f);
    setScore(s); setBusy(true);
    const submitData = { ...f, purpose: f.purpose === "other" ? f.purposeOther : f.purpose, landType: f.landType === "other" ? f.landTypeOther : f.landType, score: s, tag: getTag(s).label, type: "BUYER" };
    try { await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify(submitData) }); } catch (e) { }
    setBusy(false); setDone(true); setTimeout(scroll, 50);
  };

  const s = BUYER_SECTIONS[sec - 1];

  return (
    <div ref={ref} style={CARD}>
      <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.cyan}, ${BRAND.cyanBright}, transparent)` }} />
      {!done && <>
        <div style={HDR}>
          <ProgressBar current={sec} total={8} />
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "3px 10px", borderRadius: 20, background: BRAND.cyanLight, border: "1px solid rgba(29,157,216,0.2)", marginBottom: 16 }}>
            <span style={{ fontSize: 10 }}>{s.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: BRAND.cyan, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>Section {sec}</span>
          </div>
          <h2 style={TITLE}>{s.title}</h2>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{s.subtitle}</p>
        </div>
        <div style={{ padding: "28px 32px 8px" }}>
          {sec === 1 && <>
            <Field label="Full Name (as per ID)" required><TInput placeholder="e.g. Rajesh Kumar Mehta" value={f.fullName} onChange={v => set("fullName", v)} /></Field>
            <Field label="WhatsApp Number" required>
              <TInput placeholder="+91 98XXX XXXXX" value={f.phone} onChange={v => set("phone", v)} type="tel" />
              {f.phone && (
                <a href={`tel:${f.phone.replace(/\D/g, "")}`} style={{ display: "inline-block", marginTop: 6, fontSize: 12, color: BRAND.cyan, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}>
                  📞 Tap to call {f.phone}
                </a>
              )}
            </Field>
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
              <RadioGroup value={f.purpose} onChange={v => set("purpose", v)} options={PURPOSE_OPTIONS} />
              {f.purpose === "other" && <div style={{ marginTop: 10 }}><TInput placeholder="Please describe your purpose..." value={f.purposeOther} onChange={v => set("purposeOther", v)} /></div>}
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
              <RadioGroup value={f.landType} onChange={v => set("landType", v)} options={LAND_TYPE_OPTIONS} />
              {f.landType === "other" && <div style={{ marginTop: 10 }}><TInput placeholder="Please describe the land type..." value={f.landTypeOther} onChange={v => set("landTypeOther", v)} /></div>}
            </Field>
            <Field label="Preferred Location in Goa" required><TInput placeholder="e.g. North Goa, South Goa, Quepem…" value={f.location} onChange={v => set("location", v)} /></Field>
            <Field label="Minimum Land Size Required" required><TInput placeholder="e.g. 2,000 sqm / 0.5 acres / 5 cents" value={f.minSize} onChange={v => set("minSize", v)} /></Field>
            <Field label="Specific Requirements"><TInput placeholder="e.g. Road touch, sea view, river facing…" value={f.specificReq} onChange={v => set("specificReq", v)} /></Field>
            <Field label="Property ID or Listing Link" hint="Optional — if you saw a specific SwiftSell listing">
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
            <div style={{ background: "rgba(29,157,216,0.06)", border: "1px solid rgba(29,157,216,0.15)", borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: BRAND.cyan, marginBottom: 12, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>📜 Declaration & Agreement</p>
              {["I am a direct buyer and not acting as a broker or agent", "All information provided in this form is accurate and truthful", "I understand that a 2% brokerage fee applies only if I am a disclosed, registered broker", "Any misrepresentation will result in immediate cancellation of all dealings", "SwiftSell Real Estate reserves the right to verify my identity before proceeding"].map((c, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                  <span style={{ color: BRAND.cyan, fontSize: 12, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif" }}>{c}</span>
                </div>
              ))}
            </div>
            <div onClick={() => set("declaration", !f.declaration)} style={{ display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
              <div style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1, border: `2px solid ${f.declaration ? BRAND.cyan : "rgba(255,255,255,0.25)"}`, background: f.declaration ? BRAND.cyan : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                {f.declaration && <span style={{ color: "#fff", fontSize: 12, fontWeight: 800 }}>✓</span>}
              </div>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, fontFamily: "'DM Sans', sans-serif" }}>I confirm all the above declarations are true and agree to proceed. <span style={{ color: BRAND.cyan }}>*</span></span>
            </div>
          </>}
        </div>
        <div style={NAV}>
          <button style={BACK_BTN} onClick={() => { sec === 1 ? onBack() : setSec(s => s - 1); setTimeout(scroll, 50); }}>← Back</button>
          <button style={nextBtn(ok() && !busy)} onClick={next} disabled={!ok() || busy}>{busy ? "Submitting…" : sec === 8 ? "Submit Application →" : "Continue →"}</button>
        </div>
      </>}

      {done && (
        <div style={{ padding: "48px 32px", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", margin: "0 auto 20px", background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>✅</div>
          <h2 style={{ ...TITLE, fontSize: 22, marginBottom: 10 }}>Application Received</h2>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 20, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", marginBottom: 20 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ fontSize: 11, color: "#22c55e", fontWeight: 700, letterSpacing: "0.08em", fontFamily: "'DM Sans', sans-serif" }}>YOU WILL BE CONTACTED SHORTLY</span>
          </div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", lineHeight: 1.7, maxWidth: 360, margin: "0 auto 24px", fontFamily: "'DM Sans', sans-serif" }}>
            Thank you, <strong style={{ color: "#fff" }}>{f.fullName.split(" ")[0]}</strong>. We review a limited number of buyers each week. If shortlisted, our team will connect within 24–48 hours.
          </p>
          <div style={{ background: "rgba(29,157,216,0.07)", border: "1px solid rgba(29,157,216,0.18)", borderRadius: 12, padding: "16px 20px", marginBottom: 24, textAlign: "left" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: BRAND.cyan, marginBottom: 10, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>📍 Your Requirement Summary</p>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 2, fontFamily: "'DM Sans', sans-serif" }}>
              <div>🏡 Land type: <strong style={{ color: "#fff" }}>{f.landType === "other" ? f.landTypeOther : f.landType}</strong></div>
              <div>📍 Location: <strong style={{ color: "#fff" }}>{f.location}</strong></div>
              <div>📐 Min size: <strong style={{ color: "#fff" }}>{f.minSize}</strong></div>
              <div>💰 Budget: <strong style={{ color: "#fff" }}>{f.budget}</strong></div>
              <div>⏳ Timeline: <strong style={{ color: "#fff" }}>{f.timeline?.replace(/_/g, " ")}</strong></div>
              {f.propertyRef && <div>🔗 Property ref: <strong style={{ color: "#fff" }}>{f.propertyRef}</strong></div>}
            </div>
          </div>
          <a href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=Hi%20SwiftSell%2C%20I%20just%20submitted%20my%20buyer%20qualification%20form.%20My%20name%20is%20${encodeURIComponent(f.fullName)}.`}
            target="_blank" rel="noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 10, background: "rgba(37,211,102,0.1)", border: "1px solid rgba(37,211,102,0.25)", color: "#25d366", fontSize: 13, fontWeight: 700, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}>
            💬 Message us on WhatsApp
          </a>
          <p style={{ marginTop: 20, fontSize: 11, color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif" }}>Your data is kept strictly confidential.</p>
        </div>
      )}
    </div>
  );
}

function IntroCard({ onSelect }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  return (
    <div style={{ ...CARD, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s cubic-bezier(0.4,0,0.2,1)" }}>
      <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.cyan}, ${BRAND.cyanBright}, transparent)` }} />
      <div style={{ padding: "40px 32px 36px" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: "rgba(29,157,216,0.1)", border: "1px solid rgba(29,157,216,0.18)", marginBottom: 20 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: BRAND.cyan, boxShadow: `0 0 6px ${BRAND.cyan}` }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: BRAND.cyan, letterSpacing: "0.12em", fontFamily: "'DM Sans', sans-serif" }}>VERIFIED BUYERS ONLY · GOA</span>
          </div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 700, color: "#fff", margin: "0 0 12px", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            Premium Land<br /><span style={{ color: BRAND.cyan }}>Qualification Portal</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, lineHeight: 1.7, maxWidth: 360, margin: "0 auto", fontFamily: "'DM Sans', sans-serif" }}>
            We work exclusively with <strong style={{ color: "rgba(255,255,255,0.85)" }}>serious, verified buyers</strong> for premium land transactions across Goa.
          </p>
        </div>

        <div style={{ display: "flex", gap: 0, marginBottom: 28, background: "rgba(255,255,255,0.04)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
          {[["Premium", "Listings"], ["Direct", "Transactions"], ["Verified", "Buyers Only"]].map(([t, b], i) => (
            <div key={i} style={{ flex: 1, padding: "14px 8px", textAlign: "center", borderRight: i < 2 ? "1px solid rgba(255,255,255,0.07)" : "none" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: BRAND.cyan, fontFamily: "'DM Sans', sans-serif", marginBottom: 2 }}>{t}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>{b}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
          <div onClick={() => onSelect("buyer")} style={{ padding: "18px 20px", borderRadius: 12, cursor: "pointer", background: "linear-gradient(135deg, rgba(29,157,216,0.12), rgba(29,157,216,0.05))", border: "1px solid rgba(29,157,216,0.22)", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(29,157,216,0.5)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(29,157,216,0.22)"}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: `linear-gradient(135deg, ${BRAND.cyan}, #1274a8)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👤</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 2, fontFamily: "'DM Sans', sans-serif" }}>Direct Buyer</p>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>Purchasing for myself or my family</p>
              </div>
              <span style={{ color: BRAND.cyan, fontSize: 16, opacity: 0.6 }}>→</span>
            </div>
          </div>

          <div onClick={() => onSelect("broker")} style={{ padding: "18px 20px", borderRadius: 12, cursor: "pointer", background: "linear-gradient(135deg, rgba(243,108,38,0.1), rgba(243,108,38,0.04))", border: "1px solid rgba(243,108,38,0.2)", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(243,108,38,0.45)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(243,108,38,0.2)"}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, flexShrink: 0, background: `linear-gradient(135deg, ${BRAND.orange}, #c45a1f)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏢</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 2, fontFamily: "'DM Sans', sans-serif" }}>Broker / Agent</p>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>Representing a client · 2% brokerage applies</p>
              </div>
              <span style={{ color: BRAND.orange, fontSize: 16, opacity: 0.6 }}>→</span>
            </div>
          </div>
        </div>

        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "12px 16px" }}>
          {["Incomplete or vague responses will not be processed", "Only qualified buyers will be contacted", "Misrepresentation leads to permanent disqualification"].map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: i < 2 ? 6 : 0, alignItems: "flex-start" }}>
              <span style={{ color: BRAND.orange, fontSize: 10, flexShrink: 0, marginTop: 3 }}>▸</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif" }}>{t}</span>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 14, fontSize: 10, color: "rgba(255,255,255,0.2)", textAlign: "center", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.06em" }}>~4 MINUTES · STRICTLY CONFIDENTIAL</p>
      </div>
      <div style={{ height: 1, background: `linear-gradient(90deg, transparent, rgba(29,157,216,0.15), transparent)` }} />
    </div>
  );
}

export default function App() {
  const [path, setPath] = useState(null);
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=Cormorant+Garamond:wght@600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #060f1e; }
        input { -webkit-appearance: none; }
        input::placeholder { color: rgba(255,255,255,0.25); }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div ref={ref} style={{
        minHeight: "100vh",
        background: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(29,157,216,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(243,108,38,0.06) 0%, transparent 50%), #060f1e`,
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "36px 16px 60px",
      }}>

        {/* ── LOGO: bigger, more visible ── */}
        <div style={{ marginBottom: 28, textAlign: "center", animation: "fadeUp 0.5s ease forwards" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 50, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }}>
            <img src="/favicon.png" alt="SwiftSell" style={{ width: 48, height: 48, objectFit: "contain", filter: "drop-shadow(0 0 12px rgba(29,157,216,0.55))" }} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em", lineHeight: 1 }}>SwiftSell</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", letterSpacing: "0.1em", fontFamily: "'DM Sans', sans-serif", marginTop: 3 }}>REAL ESTATE · GOA</div>
            </div>
          </div>
        </div>

        {!path && <IntroCard onSelect={(p) => { setPath(p); setTimeout(scroll, 50); }} />}
        {path === "buyer" && <BuyerForm onBack={() => { setPath(null); setTimeout(scroll, 50); }} />}
        {path === "broker" && <BrokerForm onBack={() => { setPath(null); setTimeout(scroll, 50); }} />}

        <p style={{ marginTop: 24, fontSize: 10, color: "rgba(255,255,255,0.15)", textAlign: "center", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.06em" }}>
          © SWIFTSELL REAL ESTATE · SWIFTSELLREALESTATE.COM · GOA, INDIA
        </p>
      </div>
    </>
  );
}
