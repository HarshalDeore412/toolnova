const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const hasAdLoader = (html) => /src=["'][^"']*\/assets\/js\/ad-loader\.js["']/i.test(html);
const hasGoogleAds = (html) => /pagead2?\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i.test(html);

const eligible = [
  "calculators/gst-calculator/index.html",
  "pdf-tools/pdf-merger/index.html",
  "blog/how-to-merge-pdf-files-online/index.html"
];
const excluded = [
  "index.html",
  "calculators/index.html",
  "blog/index.html",
  "blog/category/pdf/index.html",
  "contact/index.html",
  "privacy-policy/index.html",
  "terms-and-conditions/index.html",
  "disclaimer/index.html",
  "about/index.html"
];

for (const file of eligible) {
  const html = read(file);
  assert.ok(hasAdLoader(html), file + " should load ads on substantive content pages");
}
for (const file of excluded) {
  const html = read(file);
  assert.equal(hasAdLoader(html), false, file + " must not load AdSense");
  assert.equal(hasGoogleAds(html), false, file + " must not include the Google ad script");
}
const adsTxt = read("ads.txt").trim();
assert.equal(adsTxt, "google.com, pub-6654729011337755, DIRECT, f08c47fec0942fa0", "ads.txt must declare the verified Google publisher ID");
const privacy = read("privacy-policy/index.html");
assert.equal(hasGoogleAds(privacy), false, "Privacy Policy must not load the Google ad script");
assert.match(privacy, /does not contain its own cookie-consent banner or consent-management platform/i, "Privacy Policy must accurately disclose the current absence of an on-site CMP");

console.log("PASS: AdSense is restricted to substantive tool-detail pages and individual blog articles.");
