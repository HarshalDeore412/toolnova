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

    // Exercise the browser UI wiring for all calculator and text tools.
    async function openFormTool(category, slug) {
      const route="/" + category + "/" + slug + "/";
      const response=await page.goto(base+route,{waitUntil:"domcontentloaded"});
      if(!response?.ok()) throw new Error("Could not open "+route);
      await page.locator("#tool-form").waitFor({state:"visible"});
    }
    async function calculate(slug, values) {
      await openFormTool("calculators",slug);
      for (const [name,value] of Object.entries(values)) {
        const field=page.locator('#tool-form [name="'+name+'"]');
        if(await field.count()) {
          if(await field.evaluate(el=>el.tagName==="SELECT")) await field.selectOption(String(value));
          else await field.fill(String(value));
        }
      }
      await page.locator('#tool-form button[type="submit"]').click();
      return page.locator("#result").innerText();
    }
    const calculatorCases=[
      ["age-calculator",{date:"2000-01-01"},/years/],
      ["percentage-calculator",{a:"200",b:"15"},/30/],
      ["bmi-calculator",{height:"170",weight:"65"},/BMI: 22\.5/],
      ["discount-calculator",{price:"1000",discount:"20"},/₹800/],
      ["gst-calculator",{amount:"1000",rate:"18",mode:"exclusive"},/₹180/],
      ["loan-emi-calculator",{principal:"100000",rate:"12",years:"1"},/Monthly EMI/],
      ["simple-interest-calculator",{principal:"1000",rate:"10",years:"2"},/₹200/],
      ["compound-interest-calculator",{principal:"1000",rate:"10",years:"2",frequency:"1"},/₹1,210/],
      ["date-difference-calculator",{start:"2026-01-01",end:"2026-01-11"},/10 days/],
      ["salary-calculator",{gross:"30000",pf:"1800",tax:"500",other:"200"},/₹27,500/]
    ];
    for(const [slug,values,expected] of calculatorCases){
      const result=await calculate(slug,values);
      if(!expected.test(result)) throw new Error(slug+" UI returned unexpected result: "+result);
      record("Calculator UI: "+slug,"PASS",result);
    }

    async function processText(slug, values, expected) {
      await openFormTool("text-tools",slug);
      for(const [name,value] of Object.entries(values)){
        const field=page.locator('#tool-form [name="'+name+'"]');
        if(await field.evaluate(el=>el.tagName==="SELECT")) await field.selectOption(String(value));
        else await field.fill(String(value));
      }
      if(slug!=="word-counter" && slug!=="character-counter") await page.locator('#tool-form button[type="submit"]').click();
      const result=await page.locator("#result").evaluate(el=>el.textContent);
      if(!expected.test(result)) throw new Error(slug+" UI returned unexpected result: "+result);
      record("Text tool UI: "+slug,"PASS",result.slice(0,100));
    }
    await processText("word-counter",{text:"Hello world.\nAgain!"},/Words: 3/);
    await processText("character-counter",{text:"ab c"},/Characters: 4/);
    await processText("case-converter",{text:"hello world",mode:"upper"},/^HELLO WORLD$/);
    await processText("remove-extra-spaces",{text:" hello   world \n\n next ",keepBlank:"no"},/^hello world\nnext$/);
    await processText("text-reverser",{text:"one two",mode:"words"},/^two one$/);
    await processText("duplicate-line-remover",{text:"Apple\nPear\napple",ignoreCase:"yes"},/^Apple\nPear$/);
    await processText("lorem-ipsum-generator",{count:"2",unit:"paragraphs"},/\n\n/);
    await processText("text-to-slug-converter",{text:"Hello, World! 2026"},/^hello-world-2026$/);
    await processText("reading-time-calculator",{text:Array(250).fill("word").join(" "),rate:"100"},/3 minute/);
    await processText("text-diff-checker",{original:"a\nb",updated:"a\nc"},/Added lines \(1\):\nc/);

    // Exercise the seven basic developer tools through their actual page controls.
    async function runBasicDeveloper(slug,input,action,expected){
      const response=await page.goto(base+"/developer-tools/"+slug+"/",{waitUntil:"domcontentloaded"});
      if(!response?.ok()) throw new Error("Could not open basic developer tool "+slug);
      await page.locator("#dev-input").fill(input);
      const actionField=page.locator("#dev-action");
      if(action && await actionField.count()) await actionField.selectOption(action);
      await page.locator("#dev-run").click();
      const result=await page.locator("#dev-output").inputValue();
      const status=await page.locator("#dev-status").innerText();
      if(!expected.test(result+" "+status)) throw new Error(slug+" UI output mismatch: "+result+" / "+status);
      record("Basic developer tool UI: "+slug,"PASS",result.slice(0,100)||status);
    }
    await runBasicDeveloper("json-formatter",'{"a":1}',null,/"a": 1/);
    await runBasicDeveloper("json-validator",'{"ok":true}',null,/valid/i);
    await runBasicDeveloper("base64-encoder-decoder","hello","encode",/aGVsbG8=/);
    await runBasicDeveloper("url-encoder-decoder","hello world &","encode",/hello%20world%20%26/);
    await runBasicDeveloper("html-formatter","<main><p>Hello</p></main>",null,/<p>[\s\S]*Hello[\s\S]*<\/p>/);
    await runBasicDeveloper("css-minifier","/*x*/ .a { color: red; }",null,/\.a\{color:red\}/);
    await runBasicDeveloper("javascript-minifier","// comment\nconst x = 1;",null,/const x = 1/);

    // Cover the remaining everyday-tool interfaces; QR is tested with a real decode in image QA.
    await page.goto(base+"/everyday-tools/password-generator/",{waitUntil:"domcontentloaded"});
    await page.locator("#pw-length").fill("16");
    await page.locator("#pw-generate").click();
    const generatedPassword=await page.locator("#pw-output").inputValue();
    if(generatedPassword.length!==16) throw new Error("Password Generator did not return the requested length");
    record("Password Generator UI","PASS","Generated 16-character password");

    await page.goto(base+"/everyday-tools/unit-converter/",{waitUntil:"domcontentloaded"});
    await page.locator("#unit-category").selectOption("temperature");
    await page.locator("#unit-from").selectOption("C");
    await page.locator("#unit-to").selectOption("F");
    await page.locator("#unit-value").fill("0");
    await page.locator("#unit-convert").click();
    if(await page.locator("#unit-result").inputValue()!=="32") throw new Error("Unit Converter UI did not convert 0°C to 32°F");
    record("Unit Converter UI","PASS","0°C = 32°F");

    await page.goto(base+"/everyday-tools/time-zone-converter/",{waitUntil:"domcontentloaded"});
    await page.locator("#tz-date").fill("2026-01-01T09:00");
    await page.locator("#tz-from").selectOption("Asia/Kolkata");
    await page.locator("#tz-to").selectOption("America/New_York");
    await page.locator("#tz-convert").click();
    if(!(await page.locator("#tz-output").inputValue()).includes("America/New_York")) throw new Error("Time Zone Converter UI did not return the destination zone");
    record("Time Zone Converter UI","PASS","Converted a dated Asia/Kolkata time to America/New_York");

    await page.goto(base+"/everyday-tools/countdown-timer/",{waitUntil:"domcontentloaded"});
    await page.locator("#timer-h").fill("0");
    await page.locator("#timer-m").fill("0");
    await page.locator("#timer-s").fill("1");
    await page.locator("#timer-reset").click();
    await page.locator("#timer-start").click();
    await page.waitForFunction(()=>document.querySelector("#every-status")?.textContent==="Time is up!",null,{timeout:5000});
    record("Countdown Timer UI","PASS","One-second countdown completed and announced");

    // Exercise the browser-only WhatsApp CRM. Mock Google OAuth and Gmail API so QA verifies actual MIME HTML draft payloads without accessing a real account.
    const capturedGmailDrafts=[];
    await page.addInitScript(()=>{
      window.google={accounts:{oauth2:{
        initTokenClient:({callback})=>({requestAccessToken:()=>callback({access_token:"qa-access-token"})}),
        revoke:(_token,callback)=>{if(callback)callback();}
      }}};
    });
    await page.route("https://accounts.google.com/gsi/client",route=>route.abort());
    await page.route("https://gmail.googleapis.com/gmail/v1/users/me/drafts",async route=>{
      const request=route.request();
      if(request.method()!=="POST") return route.fulfill({status:405,body:"Method not allowed"});
      const payload=request.postDataJSON();
      const raw=String(payload?.message?.raw||"");
      const decoded=Buffer.from(raw.replace(/-/g,"+").replace(/_/g,"/"),"base64").toString("utf8");
      const mimeParts=decoded.split(/\r\n--toolnova_[^\r\n]+\r\n/).slice(1).map(part=>{
        const payload=part.split(/\r\n\r\n/).slice(1).join("\r\n\r\n").trim();
        try { return Buffer.from(payload,"base64").toString("utf8"); } catch { return ""; }
      });
      capturedGmailDrafts.push({mime:decoded,parts:mimeParts});
      return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({id:"qa-draft-"+capturedGmailDrafts.length,message:{id:"qa-message-"+capturedGmailDrafts.length}})});
    });
    await page.goto(base+"/whatsapp-crm/",{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>localStorage.removeItem("toolnova_whatsapp_crm_v1"));
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator('#lead-form [name="name"]').fill("CRM QA Contact");
    await page.locator('#lead-form [name="business"]').fill("QA Studio");
    await page.locator('#lead-form [name="phone"]').fill("+14155550123");
    await page.locator('#lead-form [name="email"]').fill("crm-qa-one@example.com");
    await page.locator("#save-lead").click();
    const crmCard=page.locator("#lead-list .lead-card").filter({hasText:"CRM QA Contact"});
    if(await crmCard.count()!==1) throw new Error("WhatsApp CRM did not save a new lead; browser errors: "+errors.join(" | "));
    if(!(await crmCard.locator(".prepare-message").isDisabled())) throw new Error("WhatsApp CRM consent gate should disable draft preparation");
    await crmCard.locator(".edit-lead").click();
    await page.locator("#permission-confirmed").check();
    await page.locator("#save-lead").click();
    const crmPopupPromise=page.waitForEvent("popup");
    await crmCard.locator(".prepare-message").click();
    const crmPopup=await crmPopupPromise;
    const crmDraftUrl=new URL(crmPopup.url());
    const crmDraftPhone=crmDraftUrl.hostname==="wa.me" ? crmDraftUrl.pathname.startsWith("/") ? crmDraftUrl.pathname.slice(1) : crmDraftUrl.pathname : crmDraftUrl.searchParams.get("phone");
    const crmDraftText=crmDraftUrl.searchParams.get("text") || "";
    if(!["wa.me","api.whatsapp.com"].includes(crmDraftUrl.hostname) || crmDraftPhone!=="14155550123") throw new Error("WhatsApp CRM opened an unexpected draft URL: "+crmPopup.url());
    if(!crmDraftText.includes("professional, mobile-friendly websites")) throw new Error("WhatsApp CRM did not use the selected WhatsApp template");
    await crmPopup.close();

    await page.locator('#lead-form [name="name"]').fill("CRM QA Second");
    await page.locator('#lead-form [name="business"]').fill("Second QA Studio");
    await page.locator('#lead-form [name="phone"]').fill("+14155550124");
    await page.locator('#lead-form [name="email"]').fill("crm-qa-two@example.com");
    await page.locator("#save-lead").click();
    if(await page.locator("#lead-list .lead-card").count()!==2) throw new Error("WhatsApp CRM did not save both QA leads");

    await page.locator(".crm-template-settings > summary").click();
    await page.locator("#email-template-preset").selectOption("followup");
    if(!(await page.locator("#email-template").inputValue()).includes("following up")) throw new Error("Email template selector did not populate the draft message");
    const emailSelects=page.locator(".lead-select-email:not(:disabled)");
    await emailSelects.nth(0).check();
    await emailSelects.nth(1).check();
    if(await page.locator("#prepare-selected-email").isDisabled()) throw new Error("Bulk email draft button did not enable after selecting leads");
    await page.locator("#gmail-client-id").fill("1234567890-abcdefghijklmnopqrstuvwxyz012345.apps.googleusercontent.com");
    await page.locator("#save-gmail-client").click();
    await page.locator("#connect-gmail").click();
    await page.waitForFunction(()=>document.querySelector("#gmail-connection-status")?.textContent.includes("Connected to Google"));
    await page.locator("#prepare-selected-email").click();
    await page.waitForFunction(()=>document.querySelector("#crm-status")?.textContent.includes("Successfully created 2 formatted HTML draft"));
    if(capturedGmailDrafts.length!==2) throw new Error("Bulk Gmail action created "+capturedGmailDrafts.length+" drafts instead of 2");
    if(!capturedGmailDrafts.some(d=>d.mime.includes("To: crm-qa-one@example.com")) || !capturedGmailDrafts.some(d=>d.mime.includes("To: crm-qa-two@example.com"))) throw new Error("Gmail API draft payloads did not include both selected recipients");
    if(capturedGmailDrafts.some(d=>!d.mime.includes("multipart/alternative") || !d.mime.includes("Content-Type: text/html; charset=UTF-8"))) throw new Error("Gmail drafts did not include multipart HTML content");
    if(capturedGmailDrafts.some(d=>!d.parts.some(p=>p.toLowerCase().includes("following up")))) throw new Error("Gmail drafts did not use the selected follow-up template");
    if(capturedGmailDrafts.some(d=>!d.parts.some(p=>p.includes("View my portfolio")))) throw new Error("Gmail drafts did not include the HTML email design");
    if(context.pages().some(p=>p.url().startsWith("https://mail.google.com/mail/"))) throw new Error("Gmail draft creation unexpectedly opened compose tabs");

    await page.locator(".status-select").first().selectOption("Interested");
    await page.reload({waitUntil:"domcontentloaded"});
    if(await page.locator("#lead-list .lead-card").count()!==2) throw new Error("WhatsApp CRM leads did not persist after reload");
    await page.locator("#lead-search").fill("Second QA Studio");
    if(await page.locator("#lead-list .lead-card").count()!==1) throw new Error("WhatsApp CRM search did not find the business");
    await page.locator("#lead-search").fill("");
    for(let i=0;i<11;i++){
      await page.locator('#lead-form [name="name"]').fill("Pagination QA Lead "+i);
      await page.locator('#lead-form [name="phone"]').fill("+14155550"+String(200+i).padStart(3,"0"));
      await page.locator("#save-lead").click();
    }
    if(await page.locator("#lead-list .lead-card").count()!==10) throw new Error("CRM pagination did not limit the first page to 10 leads");
    if(await page.locator("#lead-page-summary").textContent()!=="Showing 1–10 of 13 leads") throw new Error("CRM pagination summary is incorrect: "+await page.locator("#lead-page-summary").textContent());
    await page.locator("#lead-page-next").click();
    if(await page.locator("#lead-list .lead-card").count()!==3) throw new Error("CRM next-page navigation did not show the remaining 3 leads");
    await page.locator("#lead-list .lead-card").first().locator(".delete-lead").click();
    if(!(await page.locator("#lead-list .lead-card").first().locator(".delete-lead").textContent()).includes("Confirm delete")) throw new Error("CRM individual delete did not show its inline confirmation");
    await page.locator("#lead-list .lead-card").first().locator(".delete-lead").click();
    if(await page.locator("#lead-list .lead-card").count()!==2) throw new Error("CRM individual delete did not remove the selected lead");
    await page.locator("#delete-all-leads").click();
    if(!(await page.locator("#delete-all-leads").textContent()).includes("Confirm delete all")) throw new Error("CRM delete-all did not show inline confirmation");
    await page.locator("#delete-all-leads").click();
    if(await page.locator("#lead-list .lead-card").count()!==0) throw new Error("CRM delete-all did not clear the lead list");
    record("WhatsApp CRM browser workflow","PASS","Lead persistence; Gmail HTML drafts; 10-row pagination and next-page navigation; individual two-step deletion; delete-all confirmation and clearing");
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