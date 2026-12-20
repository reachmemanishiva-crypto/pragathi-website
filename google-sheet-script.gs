// Pragathi Proptech: save website enquiries to this Google Sheet.
// Paste into Extensions > Apps Script of the Sheet, save, then Deploy > New deployment > Web app.
const HEADERS = ["Date", "Name", "Phone", "Email", "City", "Topic", "Message", "Consent"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.company_website) return ContentService.createTextOutput("ok"); // spam trap
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    // A leading ' stops Sheets treating text as a formula.
    const clean = v => { v = String(v || "").slice(0, 5000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    sheet.appendRow([new Date(), p.name, p.phone, p.email, p.city, p.topic, p.message, p.consent].map((v, i) => i ? clean(v) : v));
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}
