/**
 * BAEDA website form handler (Google Apps Script).
 *
 * Saves "Get involved" messages and newsletter signups from the website
 * into this Google Sheet, on two tabs: "Messages" and "Newsletter".
 * Newsletter signups are de-duplicated by email address.
 *
 * Setup (once):
 *  1. Create a Google Sheet, e.g. "BAEDA website submissions".
 *  2. Extensions → Apps Script. Replace the contents of Code.gs with this file. Save.
 *  3. Optional: set NOTIFY_EMAIL below to get an email for each new message.
 *  4. Deploy → New deployment → type "Web app".
 *       Execute as: Me.   Who has access: Anyone.
 *     Approve the permissions prompt, then copy the Web app URL.
 *  5. Paste that URL into src/_data/site.json as "formEndpoint" and commit.
 */

var NOTIFY_EMAIL = ""; // e.g. "you@example.com"; leave empty for no emails

var TABS = {
  Messages: ["Received", "Name", "Email", "Organization", "Interests", "Message", "Newsletter opt-in", "Page"],
  Newsletter: ["Signed up", "Email", "Source", "Page"]
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (p.website) return reply_({ ok: true }); // spam trap filled in

    var email = clean_(p.email, 200).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply_({ ok: false, error: "invalid email" });

    var now = new Date();
    if (p.type === "contact") {
      var message = clean_(p.message, 5000);
      if (!message) return reply_({ ok: false, error: "empty message" });
      var optIn = p.newsletter === "yes";
      sheet_("Messages").appendRow([
        now, clean_(p.name, 200), email, clean_(p.organization, 200),
        clean_(p.interests, 500), message, optIn ? "Yes" : "No", clean_(p.page, 200)
      ]);
      if (optIn) addSubscriber_(email, "Get involved form", p.page, now);
      if (NOTIFY_EMAIL) {
        MailApp.sendEmail(NOTIFY_EMAIL, "New BAEDA website message from " + (clean_(p.name, 200) || email),
          message + "\n\nFrom: " + clean_(p.name, 200) + " <" + email + ">\nOrganization: " + clean_(p.organization, 200) +
          "\nInterests: " + clean_(p.interests, 500), { replyTo: email });
      }
      return reply_({ ok: true });
    }

    if (p.type === "newsletter") {
      var added = addSubscriber_(email, "Newsletter form", p.page, now);
      return reply_({ ok: true, duplicate: !added });
    }

    return reply_({ ok: false, error: "unknown form type" });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return reply_({ ok: true, service: "BAEDA forms" });
}

// Adds an email to the Newsletter tab unless it is already there.
function addSubscriber_(email, source, page, when) {
  var sh = sheet_("Newsletter");
  var last = sh.getLastRow();
  if (last > 1) {
    var existing = sh.getRange(2, 2, last - 1, 1).getValues();
    for (var i = 0; i < existing.length; i++) {
      if (String(existing[i][0]).toLowerCase() === email) return false;
    }
  }
  sh.appendRow([when, email, source, clean_(page, 200)]);
  return true;
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(TABS[name]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, TABS[name].length).setFontWeight("bold");
  }
  return sh;
}

// Trims, limits length, and stops spreadsheet formula injection.
function clean_(v, max) {
  var s = String(v == null ? "" : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
