/**
 * generateReportPDF.js
 * Location: src/pages/generateReportPDF.js
 *
 * Generates a formatted A4 PDF for a single solved report.
 * - jsPDF + jspdf-autotable loaded from CDN at runtime (no npm install)
 * - AlertaNet logo imported from src/images/ALERTANET_TEXTIMAGE.png
 *
 * Usage:
 *   import { generateReportPDF } from "./generateReportPDF";
 *   await generateReportPDF(report);
 */

import logoSrc from "../images/ALERTANET_TEXTIMAGE.png";

/* ── CDN loader (runs once, idempotent) ─────────────────────────────────── */
const loadJsPDF = () =>
  new Promise((resolve, reject) => {
    if (window.jspdf && window.jspdf.jsPDF) {
      return resolve(window.jspdf);
    }
    const addScript = (src, cb) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = cb;
      s.onerror = () => reject(new Error("Failed to load: " + src));
      document.head.appendChild(s);
    };
    addScript(
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
      () =>
        addScript(
          "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js",
          () => resolve(window.jspdf)
        )
    );
  });

/* ── Load logo as base64 from the imported PNG ──────────────────────────── */
const getLogoBase64 = () =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = logoSrc;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
  });

/* ── Colour palette (RGB arrays for jsPDF) ──────────────────────────────── */
const C = {
  darkMaroon:  [58,  10,   0],
  maroon:      [139, 26,  26],
  amber:       [240, 165,  0],
  green:       [39, 174,  96],
  greenLight:  [234, 250, 241],
  greenDark:   [30, 132,  73],
  white:       [255, 255, 255],
  offWhite:    [253, 245, 240],
  borderLight: [248, 230, 225],
  gray:        [127, 140, 141],
  grayLight:   [242, 243, 244],
  dark:        [28,  28,  28],
  textMid:     [80,  80,  80],
};

/* ── Helpers ─────────────────────────────────────────────────────────────── */
const fmtDate = (v) => {
  if (!v) return "N/A";
  return new Date(v).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const safe = (v) => (v ? String(v) : "N/A");

const rptNo = (id) =>
  "RPT-" + String(id != null ? id : "").padStart(6, "0").toUpperCase();

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════════════════════ */
export const generateReportPDF = async (report) => {
  const { jsPDF } = await loadJsPDF();
  const logoBase64 = await getLogoBase64();

  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const PW = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  const ML = 42;
  const MR = PW - 42;
  const CW = MR - ML;

  doc.setProperties({
    title: "AlertaNet - " + rptNo(report.id),
    subject: "Incident Report",
    author: "AlertaNet Admin",
    creator: "AlertaNet",
  });

  /* ── HEADER ─────────────────────────────────────────────────────────────── */
  // Dark maroon background
  doc.setFillColor(...C.maroon);
  doc.rect(0, 0, PW, 88, "F");

  // Amber left accent strip
  doc.setFillColor(...C.amber);
  doc.rect(0, 0, 5, 88, "F");

  // Logo
  if (logoBase64) {
    const tmpImg = new Image();
    await new Promise((res) => {
      tmpImg.onload = res;
      tmpImg.src = logoBase64;
    });
    const aspect = tmpImg.naturalWidth / tmpImg.naturalHeight;
    const logoH = 52;
    const logoW = Math.min(logoH * aspect, 210);
    doc.addImage(logoBase64, "PNG", ML + 2, (88 - logoH) / 2, logoW, logoH);
  } else {
    doc.setTextColor(...C.amber);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("AlertaNet", ML + 4, 52);
  }

  // Right-side label
  doc.setTextColor(...C.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("INCIDENT REPORT", MR, 34, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  // NOTE: setTextColor only takes 3 args (R,G,B) - no alpha in jsPDF
  doc.setTextColor(200, 180, 180);
  doc.text("Official Admin Copy  |  Solved Report", MR, 47, { align: "right" });

  // Report ID pill
  var rno = rptNo(report.id);
  var chipW = 115;
  var chipH = 18;
  var chipX = MR - chipW;
  var chipY = 64;
  doc.setFillColor(...C.amber);
  doc.roundedRect(chipX, chipY, chipW, chipH, 4, 4, "F");
  doc.setTextColor(...C.darkMaroon);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(rno, chipX + chipW / 2, chipY + 12, { align: "center" });

  /* ── STATUS RIBBON ───────────────────────────────────────────────────────── */
  doc.setFillColor(...C.green);
  doc.rect(0, 88, PW, 22, "F");
  doc.setTextColor(...C.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(
    "REPORT RESOLVED & CLOSED     |     Generated: " + fmtDate(new Date()),
    PW / 2,
    103,
    { align: "center" }
  );

  /* ── SECTION / ROW HELPERS ───────────────────────────────────────────────── */
  var Y = 128;

  var checkPageBreak = function (needed) {
    needed = needed || 50;
    if (Y + needed > PH - 50) {
      doc.addPage();
      Y = 40;
    }
  };

  var sectionLabel = function (title) {
    checkPageBreak(30);
    doc.setFillColor(...C.maroon);
    doc.rect(ML, Y, 3, 16, "F");
    doc.setFillColor(...C.offWhite);
    doc.rect(ML + 3, Y, CW - 3, 16, "F");
    doc.setTextColor(...C.maroon);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(title.toUpperCase(), ML + 11, Y + 11);
    Y += 22;
  };

  var twoCol = function (l1, v1, l2, v2, shade) {
    checkPageBreak(32);
    var rowH = 28;
    var half = CW / 2;
    if (shade) {
      doc.setFillColor(...C.grayLight);
      doc.rect(ML, Y, CW, rowH, "F");
    }
    doc.setDrawColor(...C.borderLight);
    doc.setLineWidth(0.4);
    doc.line(ML, Y + rowH, MR, Y + rowH);
    doc.line(ML + half, Y + 2, ML + half, Y + rowH - 2);

    doc.setTextColor(...C.gray);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(l1.toUpperCase(), ML + 8, Y + 10);
    doc.setTextColor(...C.dark);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(safe(v1), ML + 8, Y + 22);

    var x2 = ML + half + 8;
    doc.setTextColor(...C.gray);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(l2.toUpperCase(), x2, Y + 10);
    doc.setTextColor(...C.dark);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(safe(v2), x2, Y + 22);

    Y += rowH;
  };

  var fullRow = function (label, value, shade) {
    var lines = doc.splitTextToSize(safe(value), CW - 16);
    var rowH = Math.max(28, lines.length * 13 + 14);
    checkPageBreak(rowH + 4);
    if (shade) {
      doc.setFillColor(...C.grayLight);
      doc.rect(ML, Y, CW, rowH, "F");
    }
    doc.setDrawColor(...C.borderLight);
    doc.setLineWidth(0.4);
    doc.line(ML, Y + rowH, MR, Y + rowH);

    doc.setTextColor(...C.gray);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(label.toUpperCase(), ML + 8, Y + 10);

    doc.setTextColor(...C.dark);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.text(lines, ML + 8, Y + 22);
    Y += rowH;
  };

  /* ── SECTION 1: Reporter Information ────────────────────────────────────── */
  sectionLabel("Reporter Information");
  twoCol("Reporter Name", report.reporter, "Contact Number", report.contact, false);
  twoCol(
    "Date & Time Submitted",
    fmtDate(report.timestamp || report.submittedAt),
    "Report ID",
    rno,
    true
  );

  Y += 8;

  /* ── SECTION 2: Incident Details ────────────────────────────────────────── */
  sectionLabel("Incident Details");
  fullRow("Incident Location", report.location, false);
  fullRow("Description", report.description, true);

  Y += 8;

  /* ── SECTION 3: Resolution Summary ─────────────────────────────────────── */
  sectionLabel("Resolution Summary");

  var resolvedAt = report.resolvedAt
    ? fmtDate(report.resolvedAt)
    : report.updatedAt
    ? fmtDate(report.updatedAt)
    : "N/A";

  twoCol("Date & Time Resolved", resolvedAt, "Resolved By", report.resolvedBy || "Admin", false);
  fullRow(
    "Remarks / Notes",
    report.remarks || report.notes || "No additional remarks.",
    true
  );

  Y += 12;

  /* ── SOLVED BADGE ───────────────────────────────────────────────────────── */
  checkPageBreak(54);
  doc.setFillColor(...C.greenLight);
  doc.setDrawColor(...C.green);
  doc.setLineWidth(1.2);
  doc.roundedRect(ML, Y, CW, 46, 6, 6, "FD");

  doc.setFillColor(...C.green);
  doc.circle(ML + 30, Y + 23, 14, "F");
  doc.setTextColor(...C.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("OK", ML + 30, Y + 28, { align: "center" });

  doc.setTextColor(...C.greenDark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("REPORT RESOLVED & CLOSED", ML + 52, Y + 19);
  doc.setTextColor(...C.textMid);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    "This report has been reviewed and resolved by the AlertaNet admin team.",
    ML + 52,
    Y + 33
  );

  Y += 60;

  /* ── SIGNATURE LINES ────────────────────────────────────────────────────── */
  checkPageBreak(70);
  Y += 8;

  var sigLabels = ["Admin Signature & Name", "Date Signed", "Designation / Position"];
  var sigW = 145;
  var sigGap = (CW - sigW * 3) / 2;

  sigLabels.forEach(function (lbl, i) {
    var x = ML + i * (sigW + sigGap);
    doc.setDrawColor(...C.gray);
    doc.setLineWidth(0.8);
    doc.line(x, Y + 32, x + sigW, Y + 32);
    doc.setTextColor(...C.gray);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(lbl.toUpperCase(), x + sigW / 2, Y + 44, { align: "center" });
  });

  Y += 56;

  /* ── FOOTER (all pages) ─────────────────────────────────────────────────── */
  var totalPages = doc.internal.getNumberOfPages();
  for (var p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFillColor(...C.darkMaroon);
    doc.rect(0, PH - 34, PW, 34, "F");
    doc.setFillColor(...C.amber);
    doc.rect(0, PH - 34, 4, 34, "F");
    doc.setTextColor(...C.amber);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("ALERTANET - Barangay Alert Monitoring System", ML, PH - 18);
    doc.setTextColor(...C.white);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(
      "Confidential Document  |  Page " + p + " of " + totalPages + "  |  " + rno,
      MR,
      PH - 18,
      { align: "right" }
    );
  }

  /* ── SAVE ───────────────────────────────────────────────────────────────── */
  var safeName = safe(report.reporter)
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_]/g, "")
    .slice(0, 28);
  if (!safeName) safeName = "Report";

  var dateStr = new Date().toISOString().slice(0, 10);
  doc.save("AlertaNet_" + rno + "_" + safeName + "_" + dateStr + ".pdf");
};