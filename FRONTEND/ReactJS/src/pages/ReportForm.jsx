import React, { useState, useEffect, useRef, useCallback } from "react";
import { useReports, STATUS } from "../context/ReportsContext";
import { useTheme } from "../context/ThemeContext";
import Footer from "../components/Footer";
import * as config from "../config";

/* ── Leaflet Lazy Loader ── */
let L_CACHE = null;
function loadLeaflet() {
  if (L_CACHE) return Promise.resolve(L_CACHE);
  return new Promise((resolve) => {
    if (window.L) { L_CACHE = window.L; return resolve(window.L); }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => { L_CACHE = window.L; resolve(window.L); };
    document.head.appendChild(script);
  });
}

const TERMS = [
  { title: "Purpose of This Form", body: "This report form is strictly for submitting emergency alerts and incidents that fall within the jurisdiction of barangay-level response. Examples include: neighborhood disturbances, minor accidents, public nuisance, local flooding, or community safety concerns." },
  { title: "Truthful & Accurate Reporting", body: "You agree to provide truthful, accurate, and complete information. Filing a false report is a violation of community trust and may be subject to applicable local ordinances or laws." },
  { title: "Personal Information", body: "Your name and contact number will be collected solely for follow-up purposes by barangay officials. This information will not be shared with unauthorized third parties." }
];

/* ── Red Pin Marker Icon Factory ── */
function makePinIcon(L) {
  return L.divIcon({
    className: "",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));">
        <div style="width:26px;height:26px;background:#e74c3c;border:3px solid #fff;border-radius:50%;"></div>
        <div style="width:3px;height:10px;background:#e74c3c;margin-top:-1px;border-radius:0 0 2px 2px;"></div>
      </div>`,
    iconSize: [26, 38],
    iconAnchor: [13, 38],
    popupAnchor: [0, -40],
  });
}

/* ══════════════════════════════════════════
   Location Picker Component (Map Integration)
══════════════════════════════════════════ */
const LocationPicker = ({ onPick, theme: t }) => {
  const mapRef      = useRef(null);
  const mapInst     = useRef(null);
  const markerRef   = useRef(null);
  const debounceRef = useRef(null);

  const [query,       setQuery]       = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching,   setSearching]   = useState(false);
  const [geocoding,   setGeocoding]   = useState(false);
  const [pinned,      setPinned]      = useState(null);
  const [mapReady,    setMapReady]    = useState(false);

  // Set Default View Coordinates over San Juan, La Union (Lorma Campus region)
  const defaultLat = 16.6592;
  const defaultLng = 120.3204;

  useEffect(() => {
    let alive = true;
    loadLeaflet().then((L) => {
      if (!alive || !mapRef.current || mapInst.current) return;

      const map = L.map(mapRef.current, { zoomControl: true }).setView([defaultLat, defaultLng], 15);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (e) => {
        placePin(L, map, e.latlng.lat, e.latlng.lng);
      });

      mapInst.current = map;
      setMapReady(true);
    });
    return () => { alive = false; };
  }, []);

  const placePin = useCallback(async (L, map, lat, lng) => {
    if (!L) L = window.L;
    if (!map) map = mapInst.current;
    if (!L || !map) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], { icon: makePinIcon(L) }).addTo(map);
    }
    map.setView([lat, lng], Math.max(map.getZoom(), 16), { animate: true });

    setGeocoding(true);
    let address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    try {
      const res  = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data.display_name) address = data.display_name;
    } catch (_) {}
    setGeocoding(false);

    const pin = { lat, lng, address };
    setPinned(pin);
    setQuery(address);
    setSuggestions([]);
    onPick(pin);

    markerRef.current
      .bindPopup(`<div style="font-size:12px;max-width:200px;line-height:1.4;color:#000;">${address}</div>`)
      .openPopup();
  }, [onPick]);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (pinned) { setPinned(null); onPick(null); }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim() || val.length < 3) { setSuggestions([]); return; }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res  = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=6&countrycodes=ph`,
          { headers: { "Accept-Language": "en" } }
        );
        const data = await res.json();
        setSuggestions(data);
      } catch (_) { setSuggestions([]); }
      setSearching(false);
    }, 420);
  };

  const handleSuggestionClick = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    placePin(window.L, mapInst.current, lat, lng);
  };

  const clearPin = () => {
    if (markerRef.current && mapInst.current) {
      mapInst.current.removeLayer(markerRef.current);
      markerRef.current = null;
    }
    setPinned(null);
    setQuery("");
    setSuggestions([]);
    onPick(null);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* Search Input field */}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", background: `${t.accent}0d`, border: `1.5px solid ${t.cardBorder}`, borderRadius: 10 }}>
          <span style={{ padding: "0 10px", color: t.textMuted, fontSize: 15, flexShrink: 0 }}>🔍</span>
          <input
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search street, school, landmark, building..."
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", padding: "11px 6px 11px 0", color: t.text, fontSize: 13, fontFamily: "Open Sans, sans-serif" }}
          />
          {searching && <span style={{ padding: "0 10px", color: t.textMuted, fontSize: 11, flexShrink: 0 }}>searching…</span>}
          {(query || pinned) && !searching && (
            <button type="button" onClick={clearPin} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, fontSize: 16, padding: "0 10px", flexShrink: 0 }}>✕</button>
          )}
        </div>

        {/* Search Suggestion Dropdown Panel */}
        {suggestions.length > 0 && (
          <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: t.card, border: `1px solid ${t.cardBorder}`, borderRadius: 10, overflow: "hidden", zIndex: 9999, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
            {suggestions.map((item, i) => (
              <div
                key={i}
                onClick={() => handleSuggestionClick(item)}
                style={{ padding: "10px 14px", cursor: "pointer", fontSize: 12, color: t.text, borderBottom: i < suggestions.length - 1 ? `1px solid ${t.cardBorder}` : "none", display: "flex", alignItems: "flex-start", gap: 8, transition: "background 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = `${t.accent}15`}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <span style={{ flexShrink: 0, marginTop: 1 }}>📍</span>
                <span style={{ lineHeight: 1.45 }}>{item.display_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leaflet Frame Layout Map Wrapper */}
      <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: `1.5px solid ${pinned ? t.accent : t.cardBorder}`, transition: "all 0.25s", boxShadow: pinned ? `0 0 0 3px ${t.accent}22` : "none" }}>
        {!mapReady && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10, color: "#fff", fontSize: 12 }}>
            Loading map rendering elements…
          </div>
        )}
        <div ref={mapRef} style={{ height: 280, width: "100%" }} />
        {mapReady && !pinned && (
          <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,0.65)", color: "#fff", borderRadius: 20, padding: "5px 14px", fontSize: 11, zIndex: 500, pointerEvents: "none", whiteSpace: "nowrap" }}>
            Click or tap the map to anchor your report pin
          </div>
        )}
      </div>
      {geocoding && <div style={{ fontSize: 11, color: t.textMuted }}>📍 Requesting pinpoint address details...</div>}
    </div>
  );
};

/* ══════════════════════════════════════════
   Main Form Entrypoint Component
══════════════════════════════════════════ */
const ReportForm = () => {
  const { addOrUpdateReport } = useReports();
  const { theme: t } = useTheme();

  const [displayTime, setDisplayTime]   = useState("");
  const [formData, setFormData]         = useState({ reporter: "", contact: "", location: "", description: "" });
  const [pinpoint, setPinpoint]         = useState(null);
  const [showTerms, setShowTerms]       = useState(true);
  const [agreed, setAgreed]             = useState(false);
  const [imageFile, setImageFile]       = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting]     = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const tick = () => setDisplayTime(new Date().toLocaleString("en-PH", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Package payload fields matching Backend Double and String object schema precisely
      const payload = {
        reporter:        formData.reporter.trim() || "Anonymous",
        contact:         formData.contact,
        location:        formData.location,
        description:     formData.description,
        timestamp:       new Date().toISOString(),
        attachedImage:   imagePreview || null,
        latitude:        pinpoint ? pinpoint.lat : 16.6592, 
        longitude:       pinpoint ? pinpoint.lng : 120.3204,
        pinpointAddress: pinpoint ? pinpoint.address : formData.location || "San Juan, La Union"
      };

      const res = await fetch(`${config.API_URL}/api/reports/submit`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Server execution error status returned: ${res.status}`);
      const saved = await res.json();
      
      addOrUpdateReport(saved);
      alert("Report Submitted and Broadcasted Successfully!");
      setFormData({ reporter: "", contact: "", location: "", description: "" });
      setPinpoint(null);
      removeImage();
    } catch (err) {
      console.error("Submission pipeline failed:", err);
      alert("Could not submit incident metrics. Review system server networks.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Open+Sans:wght@400;500;600&display=swap');
        .tc-overlay { position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Open Sans',sans-serif; }
        .tc-modal { background:#1a0a0a;border:1px solid rgba(240,165,0,0.25);border-radius:18px;width:100%;max-width:560px;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.6); }
        .tc-header { padding:22px 26px 16px;border-bottom:1px solid rgba(240,165,0,0.15);flex-shrink:0; }
        .tc-logo-row { display:flex;align-items:center;gap:10px;margin-bottom:8px; }
        .tc-logo-icon { width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,#c0392b,#8b1a1a);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0; }
        .tc-logo-name { font-family:'Montserrat',sans-serif;font-size:18px;font-weight:800;color:#f0a500;letter-spacing:1px; }
        .tc-title { font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;color:#e8d5c4;margin-bottom:2px; }
        .tc-subtitle { font-size:11px;color:#a08080; }
        .tc-body { overflow-y:auto;padding:20px 26px;flex:1; }
        .tc-body::-webkit-scrollbar { width:4px; }
        .tc-body::-webkit-scrollbar-thumb { background:#f0a50044;border-radius:2px; }
        .tc-section { margin-bottom:16px; }
        .tc-section-title { font-family:'Montserrat',sans-serif;font-size:11px;font-weight:700;color:#f0a500;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:5px; }
        .tc-section-body { font-size:12px;color:#c9a8a8;line-height:1.65; }
        .tc-divider { border:none;border-top:1px solid rgba(240,165,0,0.1);margin:4px 0 16px; }
        .tc-footer { padding:16px 26px 20px;border-top:1px solid rgba(240,165,0,0.12);flex-shrink:0; }
        .tc-check-row { display:flex;align-items:flex-start;gap:10px;margin-bottom:14px;cursor:pointer; }
        .tc-checkbox { width:16px;height:16px;border-radius:4px;border:1.5px solid rgba(240,165,0,0.45);background:rgba(240,165,0,0.07);cursor:pointer;flex-shrink:0;margin-top:1px;accent-color:#f0a500; }
        .tc-check-label { font-size:12px;color:#c9a8a8;line-height:1.5; }
        .tc-check-label strong { color:#e8d5c4; }
        .tc-btn-row { display:flex;gap:10px; }
        .tc-btn-agree { flex:1;background:#f0a500;border:none;color:#1a0a0a;padding:12px 24px;border-radius:10px;font-family:'Montserrat',sans-serif;font-size:13px;font-weight:700;letter-spacing:0.8px;cursor:pointer;transition:background 0.2s; }
        .tc-btn-agree:hover:not(:disabled) { background:#ffbb22; }
        .tc-btn-agree:disabled { opacity:0.4;cursor:not-allowed; }
        .tc-btn-decline { background:none;border:1.5px solid rgba(255,255,255,0.12);color:#888;padding:12px 20px;border-radius:10px;font-family:'Montserrat',sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s; }
        .tc-btn-decline:hover { border-color:rgba(192,57,43,0.5);color:#c0392b; }

        .rf-outer { flex:1;overflow-y:auto;display:flex;flex-direction:column;background:${t.bg}; }
        .rf-outer::-webkit-scrollbar { width:5px; }
        .rf-outer::-webkit-scrollbar-thumb { background:${t.accent}66;border-radius:3px; }
        .rf-wrap { flex:1;padding:24px;font-family:'Open Sans',sans-serif; }
        .rf-page-title { font-family:'Montserrat',sans-serif;font-size:20px;font-weight:800;color:${t.accent};margin-bottom:6px; }
        .rf-page-sub { font-size:12px;color:${t.textMuted};margin-bottom:24px; }
        .rf-card { background:${t.card};border:1px solid ${t.cardBorder};border-radius:16px;padding:28px;max-width:620px; margin: 0 auto;}
        .rf-grid { display:grid;grid-template-columns:1fr 1fr;gap:16px; }
        @media(max-width:600px) { .rf-grid { grid-template-columns:1fr; } }
        .rf-fg { display:flex;flex-direction:column;gap:6px; }
        .rf-fg.full { grid-column:1 / -1; }
        .rf-fg label { font-size:12px;font-weight:600;color:${t.text};opacity:0.8; }
        .rf-fi,.rf-ft { background:${t.accent}0d;border:1.5px solid ${t.cardBorder};border-radius:10px;padding:11px 14px;color:${t.text};font-size:13px;outline:none;font-family:'Open Sans',sans-serif;transition:border-color 0.2s,background 0.2s;width:100%;box-sizing:border-box; }
        .rf-fi:focus,.rf-ft:focus { border-color:${t.accent};background:${t.card}; }
        .rf-fi[readonly] { opacity:0.65;cursor:not-allowed; }
        .rf-ft { resize:vertical;min-height:100px; }
        .rf-fi::placeholder,.rf-ft::placeholder { color:${t.textMuted}; }
        .rf-submit-btn { background:#1c1c1c;border:none;color:#fff;padding:13px 32px;border-radius:10px;font-family:'Montserrat',sans-serif;font-size:14px;font-weight:700;letter-spacing:1px;cursor:pointer;transition:background 0.2s;margin-top:8px; width:100%;}
        .rf-submit-btn:hover:not(:disabled) { background:${t.accent}; color:#000; }
        .rf-submit-btn:disabled { opacity:0.5;cursor:wait; }
        .rf-img-upload-zone { border:2px dashed ${t.cardBorder};border-radius:10px;padding:18px 14px;text-align:center;cursor:pointer;transition:border-color 0.2s,background 0.2s;background:${t.accent}07; }
        .rf-img-upload-zone:hover { border-color:${t.accent}88;background:${t.accent}0f; }
        .rf-img-upload-icon { font-size:26px;margin-bottom:6px; }
        .rf-img-upload-text { font-size:12px;color:${t.textMuted};margin-bottom:3px; }
        .rf-img-upload-hint { font-size:10.5px;color:${t.textMuted};opacity:0.6; }
        .rf-img-preview-wrap { position:relative;border-radius:10px;overflow:hidden;border:1.5px solid ${t.cardBorder};background:#000; }
        .rf-img-preview { width:100%;max-height:220px;object-fit:contain;display:block; }
        .rf-img-remove-btn { position:absolute;top:8px;right:8px;background:rgba(0,0,0,0.7);border:1.5px solid rgba(255,255,255,0.2);color:#fff;border-radius:6px;padding:4px 10px;font-size:11px;font-family:'Montserrat',sans-serif;font-weight:600;cursor:pointer;transition:background 0.2s; }
        .rf-img-remove-btn:hover { background:rgba(192,57,43,0.85); }
        .rf-img-filename { padding:6px 10px;font-size:11px;color:${t.textMuted};border-top:1px solid ${t.cardBorder};font-family:monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
        .rf-card .leaflet-pane { z-index:1; }
        .rf-card .leaflet-top,.rf-card .leaflet-bottom { z-index:2; }
      `}</style>

      {showTerms && (
        <div className="tc-overlay">
          <div className="tc-modal">
            <div className="tc-header">
              <div className="tc-logo-row"><div className="tc-logo-icon">🚨</div><div className="tc-logo-name">AlertaNet</div></div>
              <div className="tc-title">Terms &amp; Conditions</div>
              <div className="tc-subtitle">Please read before submitting an active alert report</div>
            </div>
            <div className="tc-body">
              {TERMS.map((section, i) => (
                <div className="tc-section" key={i}>
                  <div className="tc-section-title">{i + 1}. {section.title}</div>
                  <div className="tc-section-body">{section.body}</div>
                  {i < TERMS.length - 1 && <hr className="tc-divider" />}
                </div>
              ))}
            </div>
            <div className="tc-footer">
              <label className="tc-check-row">
                <input type="checkbox" className="tc-checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span className="tc-check-label">I agree to provide truthful and precise geolocated data fields.</span>
              </label>
              <div className="tc-btn-row">
                <button className="tc-btn-agree" disabled={!agreed} onClick={() => setShowTerms(false)}>AGREE &amp; CONTINUE</button>
                <button className="tc-btn-decline" onClick={() => window.history.back()}>Decline</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rf-outer">
        <div className="rf-wrap">
          <div className="rf-page-title">Report Form</div>
          <div className="rf-page-sub">Submit an accurate community geolocated situational dashboard alert</div>

          <div className="rf-card">
            <form onSubmit={handleSubmit}>
              <div className="rf-grid">
                <div className="rf-fg">
                  <label>Reporter Name <span style={{ fontWeight: 400, color: t.textMuted, fontSize: "11px" }}>(optional)</span></label>
                  <input type="text" className="rf-fi" placeholder="Leave blank for Anonymous" value={formData.reporter} onChange={(e) => setFormData({ ...formData, reporter: e.target.value })} />
                </div>
                <div className="rf-fg">
                  <label>Contact Number</label>
                  <input type="tel" className="rf-fi" placeholder="09XXXXXXXXX" required value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
                </div>
                <div className="rf-fg full">
                  <label>Date &amp; Time <span style={{ fontWeight: 400, color: t.textMuted, fontSize: "11px" }}>(auto-filled)</span></label>
                  <input type="text" className="rf-fi" value={displayTime} readOnly />
                </div>
                <div className="rf-fg full">
                  <label>Incident Description</label>
                  <textarea className="rf-ft" placeholder="Describe the incident in full detail..." required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                </div>
                <div className="rf-fg full">
                  <label>Exact Location / Landmark Description</label>
                  <input type="text" className="rf-fi" placeholder="e.g. Lorma Colleges San Juan Campus" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                </div>

                {/* ── INTERACTIVE LOCATION PICKER EMBEDDED FRAME ── */}
                <div className="rf-fg full">
                  <label>Pinpoint Location on Interactive Map <span style={{ fontWeight: 400, color: t.textMuted, fontSize: "11px" }}>(Click anywhere to set precise dot position)</span></label>
                  <LocationPicker onPick={setPinpoint} theme={t} />
                </div>

                <div className="rf-fg full">
                  <label>Attach Image <span style={{ fontWeight: 400, color: t.textMuted, fontSize: "11px" }}>(optional)</span></label>
                  {!imagePreview ? (
                    <div className="rf-img-upload-zone" onClick={() => fileInputRef.current?.click()}>
                      <div className="rf-img-upload-icon">📷</div>
                      <div className="rf-img-upload-text">Click to append incident verification imagery</div>
                      <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
                    </div>
                  ) : (
                    <div className="rf-img-preview-wrap">
                      <img src={imagePreview} alt="Attached" className="rf-img-preview" />
                      <button type="button" className="rf-img-remove-btn" onClick={removeImage}>✕ Remove</button>
                    </div>
                  )}
                </div>
              </div>
              <button type="submit" className="rf-submit-btn" disabled={submitting}>{submitting ? "Processing Transaction..." : "Submit Report"}</button>
            </form>
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default ReportForm;