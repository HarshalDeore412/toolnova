"use strict";
const assert = require("node:assert/strict");
const core = require("../whatsapp-crm/whatsapp-crm-core.js");

assert.equal(core.normalizePhone("+1 (415) 555-0123"), "14155550123");
assert.equal(core.isValidPhone("14155550123"), true);
assert.equal(core.isValidPhone("123"), false);
assert.equal(
  core.interpolate("Hi {{name}} at {{business}}", {name:"Asha",business:"Blue Sky"}),
  "Hi Asha at Blue Sky"
);
assert.equal(
  core.makeWhatsAppUrl("+14155550123", "Hello there"),
  "https://wa.me/14155550123?text=Hello%20there"
);
assert.throws(() => core.makeWhatsAppUrl("123", "Hi"), /valid international/);
assert.equal(core.isValidEmail("alex@example.com"), true);
assert.equal(core.isValidEmail("not-an-email"), false);
const gmailComposeUrl = new URL(core.makeEmailUrl("alex@example.com", "Hello Alex", "Hi Alex"));
assert.equal(gmailComposeUrl.origin + gmailComposeUrl.pathname, "https://mail.google.com/mail/");
assert.equal(gmailComposeUrl.searchParams.get("view"), "cm");
assert.equal(gmailComposeUrl.searchParams.get("fs"), "1");
assert.equal(gmailComposeUrl.searchParams.get("to"), "alex@example.com");
assert.equal(gmailComposeUrl.searchParams.get("su"), "Hello Alex");
assert.equal(gmailComposeUrl.searchParams.get("body"), "Hi Alex");
assert.throws(() => core.makeEmailUrl("bad-address", "Hello", "Hi"), /valid email address/);
const rawDraft = core.buildRawEmail("alex@example.com", "Hello Alex", "Plain body", "<p>HTML body</p>");
assert.match(rawDraft, /^[A-Za-z0-9_-]+$/);
const decodedMime = Buffer.from(rawDraft.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
assert.match(decodedMime, /To: alex@example.com/);
assert.match(decodedMime, /multipart\/alternative/);
assert.match(decodedMime, /Content-Type: text\/html; charset=UTF-8/);
assert.match(decodedMime, /Content-Type: text\/plain; charset=UTF-8/);
assert.throws(() => core.buildRawEmail("invalid", "Hello", "Plain", "<p>HTML</p>"), /valid email address/);
const classicHtml = core.renderEmailHtml("classic", "Hello {{name}}", "Hi {{name}},\n\nWelcome <script>alert(1)</script>", {name:"Alex"});
assert.match(classicHtml, /Hello Alex/);
assert.match(classicHtml, /Hi Alex,/);
assert.ok(classicHtml.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
assert.match(classicHtml, /role="presentation"/);
assert.ok(classicHtml.includes("https://harshaldeore412.github.io/PortFolio-website/"));
assert.match(core.renderEmailHtml("unknown", "Subject", "Body"), /background:#f3f5f8/);
assert.match(core.renderEmailHtml("blue", "Subject", "Body"), /background:#edf5ff/);
assert.match(core.renderEmailHtml("minimal", "Subject", "Body"), /background:#ffffff/);
const rows = core.parseCSV('name,notes\n"Ada","Line one, line two"\n"Sam","Said ""hello"""');
assert.deepEqual(rows, [["name","notes"],["Ada","Line one, line two"],["Sam",'Said "hello"']]);
assert.throws(() => core.parseCSV('name,notes\nAda,"unfinished'), /unclosed quoted/);
const imported = core.importCSV('name,company,mobile,status,permission\nAsha,Studio,+14155550123,Interested,yes\nBad,Studio,123,New,no');
assert.equal(imported.length, 1);
assert.equal(imported[0].business, "Studio");
assert.equal(imported[0].permissionConfirmed, true);
assert.equal(core.isDuplicate([{phone:"+14155550123"}], "14155550123"), true);
const exported = core.serializeCSV([{name:'A "quoted" name',phone:"14155550123",notes:"one,two"}]);
assert.match(exported, /"A ""quoted"" name"/);
assert.match(exported, /"one,two"/);
console.log("WhatsApp CRM core tests passed.");
