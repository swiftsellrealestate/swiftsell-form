import { useState, useRef, useEffect } from "react";

export const CONFIG = {
  GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzRt7yg8hsxMRiK0PWGDoUj0iu_dNZ9XaLGj3GDZPwrFKhsJvmpCiw2wdqCRr2jJZM/exec",
  WHATSAPP_NUMBER: "918668924908",
};

export const C = {
  cyan: "#1d9dd8",
  cyanBright: "#0f7ab5",
  orange: "#f36c26",
  pageBg: "#f5f7fa",
  cardBg: "#ffffff",
  cardBorder: "rgba(0,0,0,0.09)",
  hdrBg: "#f8fafc",
  hdrBorder: "rgba(0,0,0,0.07)",
  inputBg: "#f8fafc",
  inputBorder: "rgba(0,0,0,0.13)",
  textPrimary: "#111827",
  textSecondary: "#4b5563",
  textMuted: "#6b7280",
  textHint: "#9ca3af",
};

export const BUYER_SECTIONS = [
  { id: 1, title: "Identity Verification", icon: "👤", subtitle: "Basic details for verification" },
  { id: 2, title: "Buyer Qualification", icon: "✅", subtitle: "Eligibility screening" },
  { id: 3, title: "Investment Profile", icon: "📊", subtitle: "Purpose & budget" },
  { id: 4, title: "Purchase Timeline", icon: "🗓️", subtitle: "How soon are you looking?" },
  { id: 5, title: "Financial Readiness", icon: "💰", subtitle: "Funding status" },
  { id: 6, title: "Requirement Details", icon: "📍", subtitle: "What you're looking for" },
  { id: 7, title: "Site Visit Readiness", icon: "🚗", subtitle: "Commitment check" },
  { id: 8, title: "Declaration", icon: "📜", subtitle: "Binding confirmation" },
];

export const LAND_TYPE_OPTIONS = [
  { value: "settlement", label: "Settlement / Residential" },
  { value: "orchard", label: "Orchard / Plantation" },
  { value: "agricultural", label: "Agricultural" },
  { value: "flat", label: "Flat / Apartment" },
  { value: "villa", label: "Villa / Independent house" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial Zone" },
  { value: "other", label: "Other" },
];

export const PURPOSE_OPTIONS = [
  { value: "personal", label: "Personal use / vacation home" },
  { value: "investment", label: "Investment / capital appreciation" },
  { value: "both", label: "Both personal & investment" },
  { value: "other", label: "Other" },
];

export function calcScore(form) {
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

export function getTag(score) {
  if (score >= 60) return { label: "🔥 HOT", color: "#16a34a" };
  if (score >= 40) return { label: "🌡 WARM", color: C.orange };
  return { label: "❄️ COLD", color: "#dc2626" };
}

export const cardStyle = {
  width: "100%", maxWidth: 560,
  background: C.cardBg,
  borderRadius: 20,
  border: `1px solid ${C.cardBorder}`,
  boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.05)",
  overflow: "hidden",
};

export const RadioGroup = ({ options, value, onChange }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    {options.map((opt) => {
      const sel = value === opt.value;
      return (
        <div key={opt.value} onClick={() => onChange(opt.value)} style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "13px 18px", borderRadius: 10, cursor: "pointer",
          border: `1.5px solid ${sel ? C.cyan : "rgba(0,0,0,0.10)"}`,
          background: sel ? "rgba(29,157,216,0.07)" : "#fafafa",
          transition: "all 0.18s",
        }}>
          <div style={{
            width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${sel ? C.cyan : "#cbd5e1"}`,
            background: sel ? C.cyan : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {sel && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
          </div>
          <span style={{ color: sel ? C.textPrimary : C.textSecondary, fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>
            {opt.label}
          </span>
        </div>
      );
    })}
  </div>
);

export const Field = ({ label, required, children, hint }) => (
  <div style={{ marginBottom: 22 }}>
    <label style={{
      display: "block", marginBottom: 8, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.08em", color: C.textMuted,
      fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase",
    }}>
      {label} {required && <span style={{ color: C.cyan }}>*</span>}
    </label>
    {children}
    {hint && <p style={{ marginTop: 6, fontSize: 12, color: C.textHint, fontFamily: "'DM Sans', sans-serif" }}>{hint}</p>}
  </div>
);

export const TInput = ({ placeholder, value, onChange, type = "text" }) => (
  <input
    type={type} placeholder={placeholder} value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      width: "100%", padding: "13px 16px",
      background: C.inputBg, border: `1.5px solid ${C.inputBorder}`,
      borderRadius: 10, color: C.textPrimary, fontSize: 14,
      fontFamily: "'DM Sans', sans-serif",
      outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
    }}
    onFocus={(e) => { e.target.style.borderColor = C.cyan; e.target.style.background = "rgba(29,157,216,0.04)"; }}
    onBlur={(e) => { e.target.style.borderColor = C.inputBorder; e.target.style.background = C.inputBg; }}
  />
);

export const ProgressBar = ({ current, total, accent }) => (
  <div style={{ marginBottom: 26 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: C.textMuted, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.05em" }}>STEP {current} OF {total}</span>
      <span style={{ fontSize: 11, color: accent, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "0.05em" }}>{Math.round((current / total) * 100)}% COMPLETE</span>
    </div>
    <div style={{ height: 3, background: "rgba(0,0,0,0.07)", borderRadius: 3 }}>
      <div style={{ height: "100%", borderRadius: 3, background: accent, width: `${(current / total) * 100}%`, transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)" }} />
    </div>
  </div>
);

export const Pill = ({ children, color, bg }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: bg, border: `1px solid ${color}33`, marginBottom: 16 }}>
    <div style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
    <span style={{ fontSize: 10, fontWeight: 700, color, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif" }}>{children}</span>
  </div>
);

export const HDR = { padding: "26px 32px 20px", borderBottom: `1px solid rgba(0,0,0,0.07)`, background: "#f8fafc" };
export const TITLE = { fontSize: 21, fontWeight: 700, color: C.textPrimary, margin: "0 0 4px", letterSpacing: "-0.02em", fontFamily: "'Cormorant Garamond', serif" };
export const NAV = { display: "flex", gap: 12, padding: "20px 32px 28px", borderTop: `1px solid rgba(0,0,0,0.07)`, background: "#f8fafc" };
export const BACK = { flex: 1, padding: "13px", borderRadius: 10, background: "#f1f5f9", border: "1px solid #e2e8f0", color: C.textSecondary, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" };
export const NEXT = (ok, accent) => ({ flex: 2, padding: "13px", borderRadius: 10, background: ok ? accent : "#e2e8f0", border: "none", color: ok ? "#fff" : "#9ca3af", fontSize: 13, fontWeight: 700, cursor: ok ? "pointer" : "not-allowed", transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif", boxShadow: ok ? `0 4px 14px ${accent}44` : "none" });

