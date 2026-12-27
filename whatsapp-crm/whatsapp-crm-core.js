(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ToolNovaCrmCore = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function normalizePhone(value) {
    return String(value || "").replace(/[^\d]/g, "");
  }
  function isValidPhone(value) {
    var digits = normalizePhone(value);
    return digits.length >= 8 && digits.length <= 15 && digits.charAt(0) !== "0";
  }
  function interpolate(template, lead) {
    var values = {
      name: lead.name || "",
      business: lead.business || "",
      phone: lead.phone || "",
      website: lead.website || ""
    };
    return String(template || "").replace(/\{\{\s*(name|business|phone|website)\s*\}\}/gi, function (_, key) {
      return values[key.toLowerCase()] || "";
    });
  }
  function makeWhatsAppUrl(phone, message) {
    var digits = normalizePhone(phone);
    if (!isValidPhone(digits)) throw new Error("Enter a valid international phone number with country code.");
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(String(message || ""));
  }
  function isValidEmail(value) {
    var email = String(value || "").trim();
    return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  function makeEmailUrl(email, subject, body) {
    var address = String(email || "").trim();
    if (!isValidEmail(address)) throw new Error("Enter a valid email address for this contact.");
    return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(address) + "&su=" + encodeURIComponent(String(subject || "")) + "&body=" + encodeURIComponent(String(body || ""));
  }
  function base64Utf8(value) {
    var bytes = new TextEncoder().encode(String(value || ""));
    var binary = "";
    for (var i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary);
  }
  function buildRawEmail(to, subject, plainText, htmlBody) {
    if (!isValidEmail(to)) throw new Error("Enter a valid email address for this contact.");
    var boundary = "toolnova_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2);
    var encodedSubject = base64Utf8(subject).replace(/=+$/, "");
    var mime = [
      "To: " + String(to).trim(),
      "Subject: =?UTF-8?B?" + encodedSubject + "?=",
      "MIME-Version: 1.0",
      'Content-Type: multipart/alternative; boundary="' + boundary + '"',
      "",
      "--" + boundary,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      base64Utf8(plainText),
      "--" + boundary,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      base64Utf8(htmlBody),
      "--" + boundary + "--",
      ""
    ].join("\r\n");
    return base64Utf8(mime).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
    });
  }
  function renderEmailHtml(templateId, subject, body, lead) {
    var themes = {
      classic: { page:"#f3f5f8", card:"#ffffff", accent:"#243b53", button:"#243b53", text:"#263445", muted:"#65758b", border:"#e4e9f0" },
      blue: { page:"#edf5ff", card:"#ffffff", accent:"#155eef", button:"#155eef", text:"#172b4d", muted:"#526581", border:"#d8e6fb" },
      minimal: { page:"#ffffff", card:"#ffffff", accent:"#202124", button:"#202124", text:"#292929", muted:"#666666", border:"#e5e5e5" }
    };
    var theme = themes[templateId] || themes.classic;
    var finalSubject = lead ? interpolate(subject, lead) : String(subject || "");
    var finalBody = lead ? interpolate(body, lead) : String(body || "");
    var paragraphs = escapeHtml(finalBody).replace(/\r\n?/g, "\n").split(/\n\s*\n/).map(function (part) {
      return '<p style="margin:0 0 16px;color:' + theme.text + ';font:15px/1.65 Arial,Helvetica,sans-serif;white-space:pre-line;">' + part.replace(/\n/g, "<br>") + "</p>";
    }).join("");
    var safeSubject = escapeHtml(finalSubject);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + safeSubject + '</title></head>' +
      '<body style="margin:0;padding:24px 10px;background:' + theme.page + ';">' +
      '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;"><tr><td align="center">' +
      '<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;border:1px solid ' + theme.border + ';border-radius:12px;background:' + theme.card + ';border-collapse:separate;">' +
      '<tr><td style="padding:24px 28px;background:' + theme.accent + ';border-radius:11px 11px 0 0;"><div style="font:700 20px Arial,Helvetica,sans-serif;color:#ffffff;">Harshal Deore</div><div style="margin-top:5px;font:12px Arial,Helvetica,sans-serif;color:#e8eef8;">Website development for growing businesses</div></td></tr>' +
      '<tr><td style="padding:28px;">' + paragraphs +
      '<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 20px;"><tr><td style="background:' + theme.button + ';border-radius:6px;padding:11px 16px;"><a href="https://harshaldeore412.github.io/PortFolio-website/" style="font:700 14px Arial,Helvetica,sans-serif;color:#ffffff;text-decoration:none;">View my portfolio</a></td></tr></table>' +
      '<div style="padding-top:16px;border-top:1px solid ' + theme.border + ';font:12px/1.8 Arial,Helvetica,sans-serif;color:' + theme.muted + ';">Harshal Deore<br><a href="mailto:harshaldeore412@gmail.com" style="color:' + theme.accent + ';">harshaldeore412@gmail.com</a><br><a href="https://wa.me/919168043095" style="color:' + theme.accent + ';">WhatsApp: +91 9168043095</a><br><a href="https://harshaldeore412.github.io/PortFolio-website/" style="color:' + theme.accent + ';">Portfolio</a></div>' +
      '</td></tr></table></td></tr></table></body></html>';
  }
  function parseCSV(input) {
    var text = String(input || "").replace(/^\uFEFF/, "");
    var rows = [], row = [], cell = "", quoted = false;
    for (var i = 0; i < text.length; i += 1) {
      var ch = text[i], next = text[i + 1];
      if (quoted) {
        if (ch === '"' && next === '"') { cell += '"'; i += 1; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"' && cell.length === 0) quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
    if (quoted) throw new Error("The CSV file contains an unclosed quoted field.");
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (v) { return String(v).trim() !== ""; }); });
  }
  function csvEscape(value) {
    var text = String(value == null ? "" : value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }
  function serializeCSV(leads) {
    var headers = ["name","business","phone","email","website","status","followUp","notes","permissionConfirmed"];
    return [headers.join(",")].concat((leads || []).map(function (lead) {
      return headers.map(function (key) { return csvEscape(lead[key]); }).join(",");
    })).join("\r\n");
  }
  function importCSV(input) {
    var rows = parseCSV(input);
    if (!rows.length) return [];
    var headers = rows.shift().map(function (h) { return h.trim().toLowerCase().replace(/[\s-]+/g, ""); });
    var aliases = { company:"business", businessname:"business", phonenumber:"phone", mobile:"phone", whatsapp:"phone", followupdate:"followup", permission:"permissionconfirmed" };
    return rows.map(function (row) {
      var lead = {};
      headers.forEach(function (header, index) {
        var key = aliases[header] || header;
        if (["name","business","phone","email","website","status","followup","notes","permissionconfirmed"].indexOf(key) >= 0) {
          var field = key === "followup" ? "followUp" : (key === "permissionconfirmed" ? "permissionConfirmed" : key);
          lead[field] = row[index] || "";
        }
      });
      lead.phone = normalizePhone(lead.phone);
      lead.status = lead.status || "New";
      lead.permissionConfirmed = /^(true|yes|1)$/i.test(String(lead.permissionConfirmed || ""));
      return lead;
    }).filter(function (lead) { return lead.name && isValidPhone(lead.phone); });
  }
  function isDuplicate(leads, phone, exceptId) {
    var normalized = normalizePhone(phone);
    return (leads || []).some(function (lead) {
      return (!exceptId || lead.id !== exceptId) && normalizePhone(lead.phone) === normalized;
    });
  }
  return {
    normalizePhone: normalizePhone,
    isValidPhone: isValidPhone,
    interpolate: interpolate,
    makeWhatsAppUrl: makeWhatsAppUrl,
    isValidEmail: isValidEmail,
    makeEmailUrl: makeEmailUrl,
    buildRawEmail: buildRawEmail,
    renderEmailHtml: renderEmailHtml,
    parseCSV: parseCSV,
    serializeCSV: serializeCSV,
    importCSV: importCSV,
    isDuplicate: isDuplicate
  };
});
