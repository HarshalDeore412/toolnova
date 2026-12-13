"use strict";
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const base = "http://127.0.0.1:8766";
const outputDir = path.join(root, "test-results", "full-site");
fs.mkdirSync(outputDir, { recursive: true });
const developer = [
  "uuid-generator","hash-generator","jwt-decoder","regex-tester",
  "cron-expression-builder","yaml-to-json","xml-formatter","csv-json-converter"
];
const results = [];
const errors = [];
function record(name, status, detail = "") {
  results.push({ name, status, detail });
  process.stdout.write(status + ": " + name + (detail ? " — " + detail : "") + "\n");
}
function collectHtml(dir, rel = "") {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || ["node_modules","test-results"].includes(entry.name)) continue;
    const abs = path.join(dir, entry.name);
    const next = path.join(rel, entry.name);
    if (entry.isDirectory()) found.push(...collectHtml(abs, next));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) { const normalized = next.replace(/\\/g,"/"); found.push(normalized.endsWith("/index.html") ? "/" + normalized.slice(0,-"index.html".length) : "/" + normalized); }
  }
  return found;
}
async function main() {
  const server = spawn("python3", ["-m","http.server","8766","--bind","127.0.0.1"], { cwd: root, stdio: "ignore" });
  let browser;
  try {
    await new Promise((resolve,reject) => {
      const start=Date.now();
      const poll=async()=>{try{const r=await fetch(base);if(r.ok)return resolve();}catch{}if(Date.now()-start>15000)return reject(new Error("Local server did not start"));setTimeout(poll,250);};
      poll();
    });
    browser = await chromium.launch({ headless:true, args:["--no-sandbox"] });
    const context = await browser.newContext({ acceptDownloads:true });
    const page = await context.newPage();
    page.on("pageerror", e => errors.push("route=" + page.url() + " | " + (e.stack || e.message)));
    const pages = [...new Set(collectHtml(root))].sort();
    for (const viewport of [{name:"desktop",width:1365,height:900},{name:"mobile",width:390,height:844}]) {
      await page.setViewportSize({width:viewport.width,height:viewport.height});
      for (const route of pages) {
        const response = await page.goto(base + route, {waitUntil:"domcontentloaded"});
        if (!response || !response.ok()) throw new Error(viewport.name+" HTTP failure "+route+": "+(response?.status()||"no response"));
        await page.locator("body").waitFor();
        const info = await page.evaluate(() => ({
          title: document.title,
          h1: document.querySelector("h1")?.innerText || "",
          width: document.documentElement.scrollWidth,
          viewport: innerWidth,
          brokenImages: [...document.images].filter(i=>i.getAttribute("src") && i.complete && i.naturalWidth===0).map(i=>i.src),
          yearElements: document.querySelectorAll("#year").length
        }));
        if (!info.title || !info.h1) throw new Error(viewport.name+" missing title/H1: "+route);
        if (info.yearElements !== 1) throw new Error(viewport.name+" expected exactly one #year footer element on "+route+", found "+info.yearElements);
        if (info.width > info.viewport + 1) throw new Error(viewport.name+" horizontal overflow "+route+" ("+info.width+"/"+info.viewport+")");
        if (info.brokenImages.length) throw new Error(viewport.name+" broken images "+route+": "+info.brokenImages.join(", "));
        record(viewport.name+" page smoke: "+route,"PASS","HTTP 200; title/H1; no overflow; images OK");
        if (route === "/" || route === "/developer-tools/" || route.startsWith("/developer-tools/")) {
          await page.screenshot({path:path.join(outputDir,viewport.name+route.replace(/\W+/g,"-")+".png"),fullPage:true});
        }
      }
    }
    async function open(slug) {
      await page.setViewportSize({width:1365,height:900});
      const route="/developer-tools/"+slug+"/";
      const response=await page.goto(base+route,{waitUntil:"domcontentloaded"});
      if(!response?.ok()) throw new Error("Could not open "+route);
      await page.locator("#adv-run").waitFor({state:"visible"});
      await page.locator("#adv-input").waitFor({state:"attached"});
      const expectedModes = {
        "uuid-generator":"uuid","hash-generator":"hash","jwt-decoder":"jwt",
        "regex-tester":"regex","cron-expression-builder":"cron",
        "yaml-to-json":"yaml","xml-formatter":"xml","csv-json-converter":"csv"
      };
      const actualMode = await page.locator("#advanced-tool-app").getAttribute("data-tool-mode");
      if (actualMode !== expectedModes[slug]) {
        throw new Error("Wrong tool mode for " + slug + ": expected " + expectedModes[slug] + ", got " + actualMode);
      }
    }
    async function run() {
      await page.locator("#adv-run").click();
      await page.waitForFunction(()=>document.querySelector("#adv-status")?.textContent.includes("Complete") || document.querySelector("#adv-status")?.textContent.startsWith("Error:"),null,{timeout:20000});
      const status=await page.locator("#adv-status").innerText();
      if(!status.includes("Complete")) throw new Error(status);
      return page.locator("#adv-output").inputValue();
    }
    await open("uuid-generator");
    await page.locator("#adv-count").fill("4");
    const uuids=(await run()).trim().split(/\r?\n/);
    if(uuids.length!==4 || uuids.some(x=>! /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x))) throw new Error("UUID batch output invalid");
    record("UUID Generator functional test","PASS","4 valid UUID v4 values");

    await open("hash-generator");
    await page.locator("#adv-input").fill("abc");
    const hash=await run();
    if(hash!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad") throw new Error("SHA-256 known-vector mismatch: "+hash);
    record("Hash Generator functional test","PASS","SHA-256 known vector for abc");

    await open("jwt-decoder");
    await page.locator("#adv-input").fill("eyJhbGciOiJub25lIn0.eyJzdWIiOiIxMjMifQ.sig");
    const jwt=JSON.parse(await run());
    if(jwt.payload.sub!=="123" || !jwt.warning.includes("NOT been verified")) throw new Error("JWT decode or warning mismatch");
    record("JWT Decoder functional test","PASS","Header/payload decoded; non-verification warning present");

    await open("regex-tester");
    await page.locator("#adv-input").fill("one two");
    await page.locator("#adv-pattern").fill("([A-Za-z]+)");
    const matches=JSON.parse(await run());
    if(matches.length!==2 || matches[1].groups[0]!=="two") throw new Error("Regex matching/capture groups incorrect");
    record("Regex Tester functional test","PASS","Two matches and capture groups");

    await open("cron-expression-builder");
    await page.locator("#adv-input").fill("*/15 * * * *");
    const cron=JSON.parse(await run());
    if(cron.next.length!==5) throw new Error("Cron preview did not return five upcoming runs");
    record("Cron Builder functional test","PASS","Five upcoming runs for */15 * * * *");

    await open("yaml-to-json");
    await page.waitForFunction(()=>document.querySelector("#adv-status")?.textContent.includes("ready"),null,{timeout:20000});
    await page.locator("#adv-input").fill("name: ToolNova\nfeatures:\n  - format\n  - validate");
    const yaml=JSON.parse(await run());
    if(yaml.name!=="ToolNova" || yaml.features.length!==2) throw new Error("YAML conversion output mismatch");
    record("YAML to JSON functional test","PASS","Nested YAML list converted");

    await open("xml-formatter");
    await page.locator("#adv-input").fill("<root><item>Example</item></root>");
    const xml=await run();
    if(!xml.includes("<root>") || !xml.includes("<item>Example</item>")) throw new Error("XML formatting output mismatch");
    record("XML Formatter functional test","PASS","Valid XML formatted");

    await open("csv-json-converter");
    await page.locator("#adv-input").fill('name,city\n"Ada, A.","New\nYork"');
    const csv=JSON.parse(await run());
    if(csv[0].name!=="Ada, A." || csv[0].city!=="New\nYork") throw new Error("CSV quoted field conversion mismatch");
    await page.locator("#adv-direction").selectOption("json-csv");
    await page.locator("#adv-input").fill('[{"name":"Ada","city":"New York"}]');
    const back=await run();
    if(!back.includes("name,city") || !back.includes("Ada,New York")) throw new Error("JSON to CSV output mismatch");
    record("CSV / JSON Converter functional test","PASS","Quoted CSV fields and reverse conversion");

    if(errors.length) throw new Error("Uncaught browser errors: "+errors.join(" | "));
    record("Uncaught browser JavaScript errors","PASS","None observed during full suite");
    process.stdout.write("\nFULL SITE BROWSER QA PASSED: "+results.length+" checks across "+pages.length+" HTML pages at desktop and mobile, plus 8 developer-tool functional tests.\n");
  } catch(e) {
    record("Full site browser QA","FAIL",e.stack||e.message);
    process.exitCode=1;
  } finally {
    if(browser) await browser.close();
    server.kill("SIGTERM");
    fs.writeFileSync(path.join(outputDir,"qa-results.json"),JSON.stringify(results,null,2));
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});