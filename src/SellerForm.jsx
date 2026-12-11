import { useState, useRef, useEffect } from "react";
import { CONFIG, C, cardStyle, Field, TInput, ProgressBar, Pill, HDR, TITLE, NAV, BACK, NEXT } from "./shared.jsx";

/* ───────────────────────── Owner listing portal: Sell / Rent out ─────────────────────────
 * 5 short steps. Files are uploaded one by one to the Apps Script (→ a private Google Drive
 * folder per listing), then the listing itself is submitted with the same upload key.
 */

export const ACCENT = { SELL: "#c98510", RENT: "#0f9a78" };

const NORTH = ["Pernem", "Bardez", "Tiswadi", "Bicholim", "Sattari", "Ponda"];
const SOUTH = ["Mormugao", "Salcete", "Quepem", "Sanguem", "Canacona", "Dharbandora"];

const PROP_TYPES = [
  { value: "land", label: "Land / Plot", icon: "🌳" },
  { value: "flat", label: "Flat / Apartment", icon: "🏢" },
  { value: "house", label: "Villa / House", icon: "🏡" },
  { value: "commercial", label: "Shop / Office", icon: "🏬" },
  { value: "farm", label: "Farmhouse / Orchard", icon: "🌴" },
  { value: "other", label: "Other", icon: "📦" },
];

const ZONES = [
  { value: "settlement", label: "Settlement (S1 / S2)" },
  { value: "sanad", label: "Converted — Sanad issued" },
  { value: "orchard", label: "Orchard" },
  { value: "agricultural", label: "Agricultural / Paddy" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "crz", label: "In CRZ area" },
  { value: "not_sure", label: "Not sure" },
];

const DOCS = {
  land: ["Form I & XIV", "Sale deed", "Survey plan", "Sanad / Conversion", "Mutation", "Zoning certificate", "Inheritance / Partition deed", "Power of Attorney"],
  flat: ["Sale deed / Agreement", "Occupancy Certificate (OC)", "Society / Maintenance NOC", "House tax receipt", "Electricity bill", "Builder documents", "Power of Attorney"],
  house: ["Sale deed", "Form I & XIV", "Construction licence", "Occupancy Certificate (OC)", "House tax receipt", "Survey plan", "Power of Attorney"],
  commercial: ["Sale deed", "Occupancy Certificate (OC)", "Trade licence", "House tax receipt", "Form I & XIV", "Power of Attorney"],
  farm: ["Form I & XIV", "Sale deed", "Survey plan", "Mutation", "Inheritance / Partition deed", "Power of Attorney"],
  other: ["Sale deed", "Form I & XIV", "Survey plan", "Tax receipt", "Power of Attorney"],
};

const MAX_PHOTOS = 12, MAX_DOCS = 10, MAX_DOC_MB = 10;
const F = "'DM Sans', sans-serif";

const uid = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).toUpperCase();
const mb = (b) => (b / 1048576).toFixed(b > 1048576 * 10 ? 0 : 1) + " MB";

/* ---------- small accent-aware inputs ---------- */
const ARadio = ({ options, value, onChange, accent, cols }) => (
  <div style={{ display: "grid", gridTemplateColumns: cols ? `repeat(${cols}, 1fr)` : "1fr", gap: 8 }}>
    {options.map((o) => {
      const sel = value === o.value;
      return (
        <div key={o.value} onClick={() => onChange(o.value)} style={{
          display: "flex", alignItems: "center", justifyContent: cols >= 3 && !o.icon ? "center" : "flex-start", textAlign: cols >= 3 ? "center" : "left", gap: cols >= 3 ? 6 : 10, padding: cols >= 3 ? "11px 8px" : cols ? "12px 12px" : "13px 16px", minWidth: 0, borderRadius: 10, cursor: "pointer",
          border: `1.5px solid ${sel ? accent : "rgba(0,0,0,0.10)"}`, background: sel ? accent + "12" : "#fafafa", transition: "all .15s",
        }}>
          {o.icon ? <span style={{ fontSize: 18 }}>{o.icon}</span> : cols >= 3 ? null : (
            <div style={{ width: 16, height: 16, borderRadius: "50%", flexShrink: 0, border: `2px solid ${sel ? accent : "#cbd5e1"}`, background: sel ? accent : "transparent" }} />
          )}
          <span style={{ color: sel ? C.textPrimary : C.textSecondary, fontSize: cols >= 3 ? 12.5 : 13.5, fontWeight: sel ? 700 : 400, fontFamily: F, lineHeight: 1.3, overflowWrap: "anywhere" }}>{o.label}</span>
        </div>
      );
    })}
  </div>
);

const Chips = ({ options, value, onChange, accent }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    {options.map((o) => {
      const sel = value.includes(o);
      return (
        <div key={o} onClick={() => onChange(sel ? value.filter((x) => x !== o) : [...value, o])} style={{
          padding: "8px 13px", borderRadius: 20, cursor: "pointer", fontSize: 13, fontFamily: F, fontWeight: sel ? 600 : 400,
          border: `1.5px solid ${sel ? accent : "rgba(0,0,0,0.12)"}`, background: sel ? accent + "14" : "#fff", color: sel ? C.textPrimary : C.textSecondary,
        }}>{sel ? "✓ " : ""}{o}</div>
      );
    })}
  </div>
);

const TArea = ({ placeholder, value, onChange }) => (
  <textarea placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} rows={3}
    style={{ width: "100%", padding: "13px 16px", background: C.inputBg, border: `1.5px solid ${C.inputBorder}`, borderRadius: 10, color: C.textPrimary, fontSize: 14, fontFamily: F, outline: "none", resize: "vertical" }} />
);

const Row2 = ({ children }) => <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>;

const Note = ({ accent, children }) => (
  <div style={{ background: accent + "0d", border: `1px solid ${accent}33`, borderRadius: 10, padding: "11px 14px", fontSize: 12.5, color: C.textSecondary, lineHeight: 1.55, fontFamily: F, marginBottom: 20 }}>{children}</div>
);

/* ---------- image compression (keeps uploads small on mobile data) ---------- */
function compressImage(file) {
  return new Promise((resolve) => {
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size < 350 * 1024) return resolve(file);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1800, s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob((b) => { URL.revokeObjectURL(url); resolve(b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file); }, "image/jpeg", 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

const toBase64 = (file) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1]);
  r.onerror = rej;
  r.readAsDataURL(file);
});

/** POST JSON as text/plain (a "simple" request, so Apps Script's reply is readable). */
async function postScript(payload) {
  const r = await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", body: JSON.stringify(payload) });
  const t = await r.text();
  try { return JSON.parse(t); } catch (e) { return { result: "error", error: "Bad reply from server" }; }
}

/* ---------- file picker ---------- */
function FilePicker({ kind, files, setFiles, accent, docTypes, max }) {
  const inp = useRef(null);
  const [docType, setDocType] = useState(docTypes ? docTypes[0] : "");
  const [err, setErr] = useState("");
  const add = async (list) => {
    setErr("");
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= max) { setErr(`Up to ${max} files.`); break; }
      if (kind === "doc" && f.size > MAX_DOC_MB * 1048576) { setErr(`${f.name} is over ${MAX_DOC_MB} MB — please upload a smaller scan.`); continue; }
      if (kind === "photo" && !/^image\//.test(f.type)) { setErr(`${f.name} is not a photo.`); continue; }
      const file = kind === "photo" ? await compressImage(f) : f;
      next.push({ id: uid(), file, name: file.name, size: file.size, docType: kind === "doc" ? docType : "Photo", preview: /^image\//.test(file.type) ? URL.createObjectURL(file) : "" });
    }
    setFiles(next);
    if (inp.current) inp.current.value = "";
  };
  return (
    <div>
      {docTypes && (
        <div style={{ marginBottom: 10 }}>
          <p style={{ fontSize: 12, color: C.textMuted, marginBottom: 7, fontFamily: F }}>Which document are you adding?</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {docTypes.map((d) => (
              <div key={d} onClick={() => setDocType(d)} style={{ padding: "6px 11px", borderRadius: 16, fontSize: 12, cursor: "pointer", fontFamily: F, border: `1.5px solid ${docType === d ? accent : "rgba(0,0,0,0.12)"}`, background: docType === d ? accent + "14" : "#fff", color: docType === d ? C.textPrimary : C.textSecondary, fontWeight: docType === d ? 600 : 400 }}>{d}</div>
            ))}
          </div>
        </div>
      )}
      <div onClick={() => inp.current?.click()}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
        style={{ border: `2px dashed ${accent}66`, borderRadius: 12, padding: "18px 14px", textAlign: "center", cursor: "pointer", background: accent + "08" }}>
        <div style={{ fontSize: 26 }}>{kind === "photo" ? "📷" : "📄"}</div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: C.textPrimary, fontFamily: F, marginTop: 4 }}>{kind === "photo" ? "Add photos" : `Add ${docType || "document"}`}</div>
        <div style={{ fontSize: 11.5, color: C.textHint, fontFamily: F, marginTop: 2 }}>{kind === "photo" ? `Tap to choose · up to ${max}` : `PDF or photo · max ${MAX_DOC_MB} MB each`}</div>
        <input ref={inp} type="file" multiple accept={kind === "photo" ? "image/*" : "application/pdf,image/*"} style={{ display: "none" }} onChange={(e) => add(e.target.files)} />
      </div>
      {err && <p style={{ color: "#dc2626", fontSize: 12, marginTop: 6, fontFamily: F }}>{err}</p>}
      {files.length > 0 && (
        <div style={{ display: kind === "photo" ? "grid" : "block", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 10 }}>
          {files.map((f) => kind === "photo" ? (
            <div key={f.id} style={{ position: "relative", paddingTop: "100%", borderRadius: 8, overflow: "hidden", background: "#eef1f5" }}>
              {f.preview && <img src={f.preview} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
              <button onClick={() => setFiles(files.filter((x) => x.id !== f.id))} style={{ position: "absolute", top: 3, right: 3, width: 22, height: 22, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 12, cursor: "pointer" }}>✕</button>
            </div>
          ) : (
            <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", border: "1px solid rgba(0,0,0,0.09)", borderRadius: 9, marginBottom: 6, background: "#fff" }}>
              <span>📄</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary, fontFamily: F }}>{f.docType}</div>
                <div style={{ fontSize: 11.5, color: C.textMuted, fontFamily: F, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name} · {mb(f.size)}</div>
              </div>
              <button onClick={() => setFiles(files.filter((x) => x.id !== f.id))} style={{ border: "none", background: "none", color: "#9ca3af", fontSize: 15, cursor: "pointer" }}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- the form ---------- */
export default function SellerForm({ mode, onBack, source }) {
  const SELL = mode === "SELL";
  const accent = ACCENT[mode];
  const [sec, setSec] = useState(1);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [done, setDone] = useState(null);
  const [gps, setGps] = useState("");
  const [photos, setPhotos] = useState([]);
  const [docs, setDocs] = useState([]);
  const key = useRef(uid());
  const ref = useRef(null);
  const scroll = () => ref.current?.scrollIntoView({ behavior: "smooth" });
  const [f, setF] = useState({
    name: "", phone: "", email: "", city: "", relation: "",
    propType: "", area: "", areaUnit: "sqm", builtUp: "", bhk: "", floor: "", project: "", furnished: "", age: "", oc: "",
    zone: "", road: "", surveyNo: "",
    taluka: "", village: "", landmark: "", mapsLink: "", lat: "", lng: "",
    price: "", deposit: "", negotiable: "", docsHave: [], coOwners: "", dispute: "", available: "",
    notes: "", visit: "", consent: false,
  });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const t = f.propType;
  const isLand = t === "land" || t === "farm";
  const builtType = ["flat", "house", "commercial"].includes(t);

  const STEPS = [
    { title: "About You", subtitle: "So we can reach you", icon: "👤" },
    { title: "The Property", subtitle: "Type, size and key details", icon: "🏠" },
    { title: "Location", subtitle: "Where exactly is it?", icon: "📍" },
    { title: SELL ? "Price & Documents" : "Rent & Documents", subtitle: "Photos and papers help us list faster", icon: "📄" },
    { title: "Confirm", subtitle: "Final check before we receive it", icon: "✅" },
  ];

  const ok = () => {
    switch (sec) {
      case 1: return f.name.trim() && f.phone.replace(/\D/g, "").length >= 10 && f.relation;
      case 2: return t && (isLand ? f.area && f.zone : true) && (t === "flat" ? f.bhk : true) && (builtType ? f.area || f.builtUp : true);
      case 3: return f.taluka && f.village.trim();
      case 4: return f.price.trim() && f.negotiable && f.coOwners && f.dispute;
      case 5: return f.consent && f.visit;
      default: return true;
    }
  };

  const locate = () => {
    if (!navigator.geolocation) { setGps("Location is not available on this device."); return; }
    setGps("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => { set("lat", p.coords.latitude.toFixed(6)); set("lng", p.coords.longitude.toFixed(6)); setGps(`📍 Pinned (accuracy ±${Math.round(p.coords.accuracy)} m). Only use this if you are at the property.`); },
      () => setGps("Couldn't get your location. Paste a Google Maps link instead."),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const submit = async () => {
    setBusy(true);
    const all = [...photos.map((p) => ({ ...p, kind: "photo" })), ...docs.map((d) => ({ ...d, kind: "doc" }))];
    const failed = [];
    for (let i = 0; i < all.length; i++) {
      const x = all[i];
      setProgress(`Uploading ${i + 1} of ${all.length}…`);
      try {
        const r = await postScript({ action: "upload", key: key.current, kind: x.kind, docType: x.docType, name: x.name, mime: x.file.type || "application/octet-stream", data: await toBase64(x.file) });
        if (r.result !== "success") failed.push(x.name);
      } catch (e) { failed.push(x.name); }
    }
    setProgress("Sending your details…");
    const payload = {
      ...f, type: mode, key: key.current, source: source || "",
      propTypeLabel: (PROP_TYPES.find((p) => p.value === t) || {}).label || t,
      zoneLabel: (ZONES.find((z) => z.value === f.zone) || {}).label || "",
      photoCount: photos.length - failed.filter((n) => photos.some((p) => p.name === n)).length,
      docList: docs.filter((d) => !failed.includes(d.name)).map((d) => d.docType),
      failedUploads: failed,
    };
    let r = null;
    try { r = await postScript(payload); } catch (e) { r = null; }
    if (!r) { // reply unreadable (network / CORS) — send once more blind so the lead is never lost
      try { await fetch(CONFIG.GOOGLE_SCRIPT_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ ...payload, retry: true }) }); } catch (e) {}
      r = { result: "success" };
    }
    setBusy(false); setProgress("");
    if (r.result === "success") { setDone({ id: r.id || "", failed }); setTimeout(scroll, 50); }
    else setProgress("⚠️ Something went wrong: " + (r.error || "please try again") + ". You can also WhatsApp us.");
  };

  const next = () => {
    if (sec < 5) { setSec((s) => s + 1); setTimeout(scroll, 50); return; }
    submit();
  };

  const s = STEPS[sec - 1];
  const docOptions = DOCS[t] || DOCS.other;

  if (done) {
    const waText = `Hi SwiftSell, I just listed my property to ${SELL ? "sell" : "rent out"}${done.id ? ` (ref ${done.id})` : ""}. My name is ${f.name}.`;
    return (
      <div ref={ref} style={cardStyle}>
        <div style={{ height: 3, background: accent }} />
        <div style={{ padding: "48px 30px", textAlign: "center" }}>
          <div style={{ fontSize: 46, marginBottom: 14 }}>🏡</div>
          <h2 style={{ ...TITLE, fontSize: 24, marginBottom: 8 }}>Property received</h2>
          {done.id && <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: 20, background: accent + "14", color: accent, fontWeight: 700, fontSize: 13, fontFamily: F, marginBottom: 16 }}>Your reference: {done.id}</div>}
          <p style={{ fontSize: 13.5, color: C.textSecondary, lineHeight: 1.7, maxWidth: 380, margin: "0 auto 20px", fontFamily: F }}>
            Thank you, <strong style={{ color: C.textPrimary }}>{f.name.split(" ")[0]}</strong>. Our team will check the details and call you within 24–48 hours. Your documents stay private and are never published.
          </p>
          {done.failed.length > 0 && <Note accent="#dc2626">{done.failed.length} file(s) could not be uploaded: {done.failed.join(", ")}. Please send them to us on WhatsApp.</Note>}
          <a href={`https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 10, background: "rgba(37,211,102,0.08)", border: "1px solid rgba(37,211,102,0.25)", color: "#16a34a", fontSize: 13, fontWeight: 700, textDecoration: "none", fontFamily: F }}>
            💬 Message us on WhatsApp
          </a>
          <div><button onClick={onBack} style={{ marginTop: 18, border: "none", background: "none", color: C.textMuted, fontSize: 12.5, cursor: "pointer", fontFamily: F, textDecoration: "underline" }}>List another property</button></div>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} style={cardStyle}>
      <div style={{ height: 3, background: `linear-gradient(90deg, transparent 0%, ${accent} 40%, ${accent} 100%)` }} />
      <div style={HDR}>
        <ProgressBar current={sec} total={5} accent={accent} />
        <Pill color={accent} bg={accent + "14"}>{SELL ? "Sell" : "Rent out"} · Step {sec} · {s.icon}</Pill>
        <h2 style={TITLE}>{s.title}</h2>
        <p style={{ fontSize: 13, color: C.textMuted, margin: 0, fontFamily: F }}>{s.subtitle}</p>
      </div>

      <div style={{ padding: "26px 28px 8px", background: C.cardBg }}>
        {sec === 1 && <>
          <Field label="Your Full Name" required><TInput placeholder="e.g. Anthony D'Souza" value={f.name} onChange={(v) => set("name", v)} /></Field>
          <Field label="WhatsApp Number" required hint="With country code if you live abroad"><TInput placeholder="+91 98XXX XXXXX" value={f.phone} onChange={(v) => set("phone", v)} type="tel" /></Field>
          <Field label="Email"><TInput placeholder="you@email.com" value={f.email} onChange={(v) => set("email", v)} type="email" /></Field>
          <Field label="Where do you live?"><TInput placeholder="e.g. Margao, Mumbai, London, Dubai" value={f.city} onChange={(v) => set("city", v)} /></Field>
          <Field label="You are the…" required>
            <ARadio accent={accent} value={f.relation} onChange={(v) => set("relation", v)} options={[
              { value: "owner", label: "Owner" }, { value: "co_owner", label: "Co-owner / family share" },
              { value: "poa", label: "Power of Attorney holder" }, { value: "family", label: "Family member of the owner" },
              { value: "broker", label: "Broker / agent" },
            ]} />
          </Field>
          {f.relation === "broker" && <Note accent={accent}>We do co-broking with registered agents. Please share the owner's consent when we call — listings without it can't go live.</Note>}
        </>}

        {sec === 2 && <>
          <Field label="Property Type" required><ARadio accent={accent} cols={2} value={t} onChange={(v) => set("propType", v)} options={PROP_TYPES} /></Field>
          {isLand && <>
            <Field label="Plot Area" required>
              <TInput placeholder="e.g. 1200" value={f.area} onChange={(v) => set("area", v)} />
              <div style={{ marginTop: 8 }}><ARadio accent={accent} cols={4} value={f.areaUnit} onChange={(v) => set("areaUnit", v)} options={[{ value: "sqm", label: "sq m" }, { value: "sqft", label: "sq ft" }, { value: "acre", label: "acre" }, { value: "hectare", label: "hectare" }]} /></div>
            </Field>
            <Field label="Zone" required hint="As per Form I & XIV / Regional Plan"><ARadio accent={accent} cols={2} value={f.zone} onChange={(v) => set("zone", v)} options={ZONES} /></Field>
            <Field label="Road Access"><ARadio accent={accent} cols={2} value={f.road} onChange={(v) => set("road", v)} options={[{ value: "tar", label: "Tar road touch" }, { value: "kaccha", label: "Mud road" }, { value: "none", label: "No direct road" }, { value: "not_sure", label: "Not sure" }]} /></Field>
          </>}
          {t === "flat" && <>
            <Field label="BHK" required><ARadio accent={accent} cols={5} value={f.bhk} onChange={(v) => set("bhk", v)} options={["1RK", "1", "2", "3", "4+"].map((x) => ({ value: x, label: x }))} /></Field>
            <Row2>
              <Field label="Area (sq ft)"><TInput placeholder="e.g. 950" value={f.area} onChange={(v) => set("area", v)} /></Field>
              <Field label="Floor"><TInput placeholder="e.g. 2 of 4" value={f.floor} onChange={(v) => set("floor", v)} /></Field>
            </Row2>
            <Field label="Building / Project Name"><TInput placeholder="e.g. Prabhu Violetta" value={f.project} onChange={(v) => set("project", v)} /></Field>
          </>}
          {(t === "house" || t === "commercial") && <Row2>
            <Field label={t === "house" ? "Plot Area (sq m)" : "Carpet Area (sq ft)"}><TInput placeholder="e.g. 400" value={f.area} onChange={(v) => set("area", v)} /></Field>
            <Field label={t === "house" ? "Built-up (sq ft)" : "Floor"}><TInput placeholder={t === "house" ? "e.g. 2200" : "e.g. Ground"} value={t === "house" ? f.builtUp : f.floor} onChange={(v) => set(t === "house" ? "builtUp" : "floor", v)} /></Field>
          </Row2>}
          {t === "house" && <Field label="Bedrooms"><ARadio accent={accent} cols={5} value={f.bhk} onChange={(v) => set("bhk", v)} options={["1", "2", "3", "4", "5+"].map((x) => ({ value: x, label: x }))} /></Field>}
          {builtType && <>
            <Field label="Furnishing"><ARadio accent={accent} cols={3} value={f.furnished} onChange={(v) => set("furnished", v)} options={[{ value: "furnished", label: "Furnished" }, { value: "semi", label: "Semi" }, { value: "unfurnished", label: "Bare" }]} /></Field>
            <Row2>
              <Field label="Age of building"><TInput placeholder="e.g. 5 years / new" value={f.age} onChange={(v) => set("age", v)} /></Field>
              <Field label="OC received?"><ARadio accent={accent} cols={3} value={f.oc} onChange={(v) => set("oc", v)} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }, { value: "na", label: "?" }]} /></Field>
            </Row2>
          </>}
          {t === "other" && <Field label="Describe the property"><TInput placeholder="e.g. Ancestral Goan house on 2000 sqm" value={f.area} onChange={(v) => set("area", v)} /></Field>}
          {t && t !== "flat" && <Field label="Survey Number" hint="From Form I & XIV, e.g. 123/4-A. Helps us verify title quickly."><TInput placeholder="e.g. 123/4-A" value={f.surveyNo} onChange={(v) => set("surveyNo", v)} /></Field>}
        </>}

        {sec === 3 && <>
          <Field label="Taluka" required>
            <p style={{ fontSize: 11, color: C.textHint, margin: "0 0 6px", fontFamily: F, letterSpacing: ".06em" }}>NORTH GOA</p>
            <ARadio accent={accent} cols={3} value={f.taluka} onChange={(v) => set("taluka", v)} options={NORTH.map((x) => ({ value: x, label: x }))} />
            <p style={{ fontSize: 11, color: C.textHint, margin: "12px 0 6px", fontFamily: F, letterSpacing: ".06em" }}>SOUTH GOA</p>
            <ARadio accent={accent} cols={3} value={f.taluka} onChange={(v) => set("taluka", v)} options={SOUTH.map((x) => ({ value: x, label: x }))} />
          </Field>
          <Field label="Village / Area" required><TInput placeholder="e.g. Assagao, Dabolim, Loliem" value={f.village} onChange={(v) => set("village", v)} /></Field>
          <Field label="Nearby Landmark"><TInput placeholder="e.g. behind St. Anne's Church" value={f.landmark} onChange={(v) => set("landmark", v)} /></Field>
          <Field label="Exact Location" hint="Either pin it (if you are at the property) or paste a Google Maps link">
            <button type="button" onClick={locate} style={{ width: "100%", padding: "12px", borderRadius: 10, border: `1.5px solid ${accent}`, background: accent + "0f", color: accent, fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: F, marginBottom: 8 }}>📍 Use my current location</button>
            {gps && <p style={{ fontSize: 12, color: C.textSecondary, margin: "0 0 8px", fontFamily: F }}>{gps}</p>}
            {f.lat && <a href={`https://maps.google.com/?q=${f.lat},${f.lng}`} target="_blank" rel="noreferrer" style={{ display: "block", fontSize: 12, color: accent, marginBottom: 8, fontFamily: F }}>Check the pin on Google Maps ↗</a>}
            <TInput placeholder="or paste Google Maps link" value={f.mapsLink} onChange={(v) => set("mapsLink", v)} />
          </Field>
        </>}

        {sec === 4 && <>
          {SELL ? (
            <Field label="Expected Price" required hint="Total price, e.g. ₹1.2 Crore, or ₹6,500 per sq m"><TInput placeholder="e.g. ₹1.2 Crore" value={f.price} onChange={(v) => set("price", v)} /></Field>
          ) : (
            <Row2>
              <Field label="Monthly Rent" required><TInput placeholder="e.g. ₹35,000" value={f.price} onChange={(v) => set("price", v)} /></Field>
              <Field label="Deposit"><TInput placeholder="e.g. 3 months" value={f.deposit} onChange={(v) => set("deposit", v)} /></Field>
            </Row2>
          )}
          <Field label="Is the price negotiable?" required><ARadio accent={accent} cols={3} value={f.negotiable} onChange={(v) => set("negotiable", v)} options={[{ value: "fixed", label: "Fixed" }, { value: "slightly", label: "Slightly" }, { value: "open", label: "Open" }]} /></Field>
          <Field label="Which papers do you have?" hint="Tick what you have — you can upload them below"><Chips accent={accent} options={docOptions} value={f.docsHave} onChange={(v) => set("docsHave", v)} /></Field>
          <Field label={SELL ? "Do all owners agree to sell?" : "Do all owners agree to rent it out?"} required><ARadio accent={accent} cols={3} value={f.coOwners} onChange={(v) => set("coOwners", v)} options={[{ value: "single", label: "Single owner" }, { value: "yes", label: "Yes, all" }, { value: "no", label: "Not yet" }]} /></Field>
          <Field label="Any court case, loan or dispute on it?" required><ARadio accent={accent} cols={3} value={f.dispute} onChange={(v) => set("dispute", v)} options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes" }, { value: "not_sure", label: "Not sure" }]} /></Field>
          {!SELL && <Field label="Available from"><TInput placeholder="e.g. Immediately / 1 Feb" value={f.available} onChange={(v) => set("available", v)} /></Field>}
          <Field label="Photos" hint="Front view, road, inside rooms, the view — good photos sell faster">
            <FilePicker kind="photo" files={photos} setFiles={setPhotos} accent={accent} max={MAX_PHOTOS} />
          </Field>
          <Field label="Documents" hint="Private — only our team sees them. Never published.">
            <FilePicker kind="doc" files={docs} setFiles={setDocs} accent={accent} docTypes={docOptions} max={MAX_DOCS} />
          </Field>
        </>}

        {sec === 5 && <>
          <Field label="When can we visit the property?" required><ARadio accent={accent} value={f.visit} onChange={(v) => set("visit", v)} options={[{ value: "anytime", label: "Anytime with a call first" }, { value: "weekends", label: "Weekends only" }, { value: "keys", label: "Keys are with a caretaker / neighbour" }, { value: "later", label: "Not right now" }]} /></Field>
          <Field label="Anything else we should know?"><TArea placeholder="e.g. river view, well on property, need sale within 3 months…" value={f.notes} onChange={(v) => set("notes", v)} /></Field>
          <div style={{ background: "#f8fafc", border: "1px solid rgba(0,0,0,0.07)", borderRadius: 12, padding: "14px 16px", marginBottom: 18, fontSize: 13, color: C.textSecondary, fontFamily: F, lineHeight: 1.9 }}>
            <div>🏠 <strong style={{ color: C.textPrimary }}>{(PROP_TYPES.find((p) => p.value === t) || {}).label}</strong>{f.bhk ? ` · ${f.bhk} BHK` : ""}{f.area ? ` · ${f.area} ${isLand ? f.areaUnit : ""}` : ""}</div>
            <div>📍 {f.village}, {f.taluka}{f.lat || f.mapsLink ? " · location added ✓" : ""}</div>
            <div>💰 {f.price}{SELL ? "" : " / month"}</div>
            <div>📷 {photos.length} photo(s) · 📄 {docs.length} document(s)</div>
          </div>
          <div onClick={() => set("consent", !f.consent)} style={{ display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer" }}>
            <div style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1, border: `2px solid ${f.consent ? accent : "#cbd5e1"}`, background: f.consent ? accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {f.consent && <span style={{ color: "#fff", fontSize: 12, fontWeight: 800 }}>✓</span>}
            </div>
            <span style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.6, fontFamily: F }}>
              I own this property or am authorised by the owner. The details are true, and SwiftSell Real Estate may contact me and verify the title. My documents are used only for verification and are not published. <span style={{ color: accent }}>*</span>
            </span>
          </div>
        </>}
        {progress && <p style={{ marginTop: 16, fontSize: 13, color: /⚠️/.test(progress) ? "#dc2626" : accent, fontWeight: 600, fontFamily: F, textAlign: "center" }}>{progress}</p>}
      </div>

      <div style={NAV}>
        <button style={BACK} disabled={busy} onClick={() => { sec === 1 ? onBack() : setSec((x) => x - 1); setTimeout(scroll, 50); }}>← Back</button>
        <button style={NEXT(ok() && !busy, accent)} onClick={next} disabled={!ok() || busy}>{busy ? "Please wait…" : sec === 5 ? "Submit Property →" : "Continue →"}</button>
      </div>
    </div>
  );
}
