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
    parseCSV: parseCSV,
    serializeCSV: serializeCSV,
    importCSV: importCSV,
    isDuplicate: isDuplicate
  };
});
