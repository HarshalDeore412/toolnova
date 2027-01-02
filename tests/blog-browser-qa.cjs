"use strict";
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const base = "http://127.0.0.1:8767";
const out = path.join(root, "test-results", "blog");
fs.mkdirSync(out, {recursive:true});
const results=[];
function check(name, ok, detail="") {
  results.push({name,status:ok?"PASS":"FAIL",detail});
  process.stdout.write((ok?"PASS: ":"FAIL: ")+name+(detail?" — "+detail:"")+"\n");
  if(!ok) throw new Error(name+(detail?": "+detail:""));
}
async function main(){
  const server=spawn("python3",["-m","http.server","8767","--bind","127.0.0.1"],{cwd:root,stdio:"ignore"});
  let browser;
  try{
    await new Promise((resolve,reject)=>{const start=Date.now();const poll=async()=>{try{const r=await fetch(base+"/blog/");if(r.ok)return resolve();}catch{}if(Date.now()-start>15000)return reject(new Error("Server did not start"));setTimeout(poll,250);};poll();});
    browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
    const page=await browser.newPage({viewport:{width:1365,height:900}});
    const pageErrors=[];page.on("pageerror",e=>pageErrors.push(e.message));
    let response=await page.goto(base+"/blog/",{waitUntil:"networkidle"});
    check("Blog index route loads",!!response&&response.status()===200);
    check("Blog index renders article cards",await page.locator("#blog-grid .blog-card").count()===42,"Expected 42 published guides");
    check("Blog search control exists",await page.locator("#blog-search").isVisible());
    await page.locator("#blog-search").fill("GST");
    check("Blog search filters results",await page.locator("#blog-grid .blog-card:visible").count()===1);
    check("Search result is GST guide",await page.locator("#blog-grid .blog-card:visible h2").innerText().then(x=>x.includes("GST")));
    await page.locator("#blog-search").fill("no-such-guide-xyz");
    check("No-result message appears",await page.locator("#blog-empty").isVisible());
    await page.locator("#blog-search").fill("");
    await page.locator('[data-filter="pdf"]').click();
    check("PDF category filter works",await page.locator("#blog-grid .blog-card:visible").count()===8);
    check("PDF filter hides non-PDF cards",await page.locator("#blog-grid .blog-card:visible").evaluateAll(cards=>cards.every(c=>c.dataset.category==="pdf")));
    await page.locator('[data-filter="all"]').click();
    check("All guides filter restores full list",await page.locator("#blog-grid .blog-card:visible").count()===42);
    const articlePaths=await page.locator("#blog-grid .blog-card h2 a").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
    const articleIssues=[];
    for(const articlePath of articlePaths){
      const articleResponse=await page.goto(base+articlePath,{waitUntil:"domcontentloaded"});
      const audit=await page.evaluate(()=>({
        title:!!document.querySelector(".blog-article h1")?.textContent.trim(),
        imageAlt:!!document.querySelector(".blog-featured-image img")?.getAttribute("alt")?.trim(),
        creditLinks:[...document.querySelectorAll(".blog-featured-image figcaption a")].map(a=>a.href),
        sections:document.querySelectorAll(".blog-article > section").length,
        faqs:document.querySelectorAll(".blog-article .faq").length,
        toolLink:document.querySelector(".blog-tool-cta a")?.getAttribute("href")||""
      }));
      if(!articleResponse||articleResponse.status()!==200) articleIssues.push(articlePath+": HTTP response");
      if(!audit.title||!audit.imageAlt) articleIssues.push(articlePath+": missing title or descriptive image alt");
      if(audit.creditLinks.length<2||audit.creditLinks.some(url=>!url.startsWith("https://"))) articleIssues.push(articlePath+": missing image source or licence link");
      if(audit.sections<3||audit.faqs<3) articleIssues.push(articlePath+": incomplete article sections or FAQs");
      if(!audit.toolLink.startsWith("/")) articleIssues.push(articlePath+": missing internal tool CTA");
    }
    check("All 42 articles pass structure, image-credit and tool-link audit",articlePaths.length===42&&articleIssues.length===0,articleIssues.slice(0,8).join("; ")||"42 article pages checked");
    await page.locator('#blog-grid .blog-card h2 a').first().click();
    await page.waitForLoadState("domcontentloaded");
    check("Article links open a full guide",page.url().includes("/blog/")&&!page.url().endsWith("/blog/")&&await page.locator(".blog-article h1").isVisible());
    check("Article has working tool CTA",await page.locator(".blog-tool-cta a").count()===1&&await page.locator(".blog-tool-cta a").getAttribute("href").then(x=>x.startsWith("/")));
    await page.locator('.breadcrumbs a[href="/blog/"]').click();
    await page.waitForLoadState("domcontentloaded");
    check("Article breadcrumb returns to blog",page.url().endsWith("/blog/"));
    response=await page.goto(base+"/blog/category/pdf/",{waitUntil:"networkidle"});
    check("PDF archive route loads",!!response&&response.status()===200&&await page.locator("h1").innerText()==="PDF Guides");
    check("PDF archive lists eight guides",await page.locator(".blog-grid .blog-card").count()===8);
    response=await page.goto(base+"/blog/category/calculators/",{waitUntil:"networkidle"});
    check("Calculator archive route loads",!!response&&response.status()===200&&await page.locator(".blog-grid .blog-card").count()===5);
    response=await page.goto(base+"/blog/category/images/",{waitUntil:"networkidle"});
    check("Image archive route loads",!!response&&response.status()===200&&await page.locator(".blog-grid .blog-card").count()===12);
    response=await page.goto(base+"/blog/category/developer/",{waitUntil:"networkidle"});
    check("Developer archive route loads",!!response&&response.status()===200&&await page.locator(".blog-grid .blog-card").count()===7,"Expected seven developer guides");
    response=await page.goto(base+"/blog/how-to-schedule-cron-job-every-15-minutes/",{waitUntil:"networkidle"});
    check("Cron guide route loads",!!response&&response.status()===200&&await page.locator(".blog-article h1").innerText()==="How to Schedule a Cron Job Every 15 Minutes");
    check("Cron guide links to the correct builder",await page.locator(".blog-tool-cta a").getAttribute("href")==="/developer-tools/cron-expression-builder/");
    check("Cron guide illustration loads",await page.locator(".blog-featured-image img").evaluate(img=>img.complete&&img.naturalWidth>0));
    response=await page.goto(base+"/blog/how-to-make-a-35x45-mm-id-photo-online/",{waitUntil:"networkidle"});
    check("35x45 mm ID photo guide route loads",!!response&&response.status()===200&&await page.locator(".blog-article h1").innerText()==="How to Make a 35 × 45 mm ID Photo Online");
    check("35x45 mm guide links to the photo maker",await page.locator(".blog-tool-cta a").getAttribute("href")==="/image-tools/passport-photo-maker/");
    check("35x45 mm guide illustration loads",await page.locator(".blog-featured-image img").evaluate(img=>img.complete&&img.naturalWidth>0));
    response=await page.goto(base+"/blog/how-to-add-a-watermark-to-photos-online/",{waitUntil:"networkidle"});
    check("Watermark guide route loads",!!response&&response.status()===200&&await page.locator(".blog-article h1").innerText()==="How to Add a Text or Logo Watermark to Photos Online");
    check("Watermark guide links to the correct tool",await page.locator(".blog-tool-cta a").getAttribute("href")==="/image-tools/image-watermark/");
    check("Watermark guide illustration loads",await page.locator(".blog-featured-image img").evaluate(img=>img.complete&&img.naturalWidth>0));
    response=await page.goto(base+"/blog/how-to-validate-yaml-before-converting-to-json/",{waitUntil:"networkidle"});
    check("YAML validation guide route loads",!!response&&response.status()===200&&await page.locator(".blog-article h1").innerText()==="How to Validate YAML Before Converting It to JSON");
    check("YAML guide links to the correct converter",await page.locator(".blog-tool-cta a").getAttribute("href")==="/developer-tools/yaml-to-json/");
    check("YAML guide illustration loads",await page.locator(".blog-featured-image img").evaluate(img=>img.complete&&img.naturalWidth>0));
    response=await page.goto(base+"/blog/category/text/",{waitUntil:"networkidle"});
    check("Text archive route loads",!!response&&response.status()===200&&await page.locator(".blog-grid .blog-card").count()===5);
    response=await page.goto(base+"/blog/category/everyday/",{waitUntil:"networkidle"});
    check("Everyday archive route loads",!!response&&response.status()===200&&await page.locator(".blog-grid .blog-card").count()===5);
    await page.setViewportSize({width:390,height:844});
    await page.goto(base+"/blog/",{waitUntil:"networkidle"});
    const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
    check("Blog mobile layout has no horizontal overflow",dims.scroll<=dims.viewport+1,JSON.stringify(dims));
    await page.locator("#blog-search").fill("PDF");
    check("Blog mobile search remains functional",await page.locator("#blog-grid .blog-card:visible").count()>0);
    if(pageErrors.length) throw new Error("Uncaught browser errors: "+pageErrors.join(" | "));
    check("No uncaught blog JavaScript errors",true);
    await page.screenshot({path:path.join(out,"blog-mobile.png"),fullPage:true});
    await page.setViewportSize({width:1365,height:900});
    await page.goto(base+"/blog/",{waitUntil:"networkidle"});
    await page.screenshot({path:path.join(out,"blog-desktop.png"),fullPage:true});
    fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2));
    process.stdout.write("\nBLOG BROWSER QA PASSED: "+results.length+" checks.\n");
  }catch(e){fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2));console.error(e.stack||e);process.exitCode=1;}
  finally{if(browser)await browser.close();server.kill("SIGTERM");}
}
main().catch(e=>{console.error(e);process.exitCode=1;});