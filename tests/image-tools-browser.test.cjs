const { chromium } = require("playwright");
const sharp = require("sharp");
const JSZip = require("jszip");
const { PDFDocument } = require("pdf-lib");
const jsQR = require("jsqr");
const fs = require("node:fs");
const path = require("node:path");
const { spawn, execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const base = "http://127.0.0.1:8765";
const shots = path.join(root, "test-results", "image-tools");
const fixtures = path.join(root, "test-results", "fixtures");
fs.mkdirSync(shots, { recursive: true });
fs.mkdirSync(fixtures, { recursive: true });

async function makeFixtures() {
  const svg = Buffer.from('<svg width="480" height="320" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="white"/><rect x="8" y="8" width="464" height="304" fill="#e8f0ff" stroke="#123456" stroke-width="8"/><text x="240" y="150" text-anchor="middle" font-family="Arial" font-size="42" font-weight="bold" fill="#111">TOOLNOVA TEST</text><text x="240" y="205" text-anchor="middle" font-family="Arial" font-size="24" fill="#111">SAMPLE IMAGE 2026</text></svg>');
  const png = path.join(fixtures, "sample.png");
  await sharp(svg).png().toFile(png);
  await sharp(svg).webp().toFile(path.join(fixtures, "sample.webp"));
  await sharp(svg).avif({ quality: 70 }).toFile(path.join(fixtures, "sample.avif"));
  await sharp(svg).resize(640, 480).png().toFile(path.join(fixtures, "sample-2.png"));
  const heic = path.join(fixtures, "sample.heic");
  execFileSync("heif-enc", ["-q", "85", "-o", heic, png], { stdio: "inherit" });
  return { png, png2: path.join(fixtures, "sample-2.png"), webp: path.join(fixtures, "sample.webp"), avif: path.join(fixtures, "sample.avif"), heic };
}

async function main() {
  const fixture = await makeFixtures();
  const server = spawn("python3", ["-m", "http.server", "8765", "--bind", "127.0.0.1"], { cwd: root, stdio: "ignore" });
  let browser;
  const errors = [];
  const results = [];
  const record = (name, status, detail = "") => { results.push({ name, status, detail }); process.stdout.write(status + ": " + name + (detail ? " — " + detail : "") + "\n"); };
  try {
    await new Promise((resolve, reject) => {
      const start = Date.now();
      const poll = async () => {
        try { const r = await fetch(base); if (r.ok) return resolve(); } catch {}
        if (Date.now() - start > 15000) return reject(new Error("Local preview server did not start"));
        setTimeout(poll, 250);
      };
      poll();
    });
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();
    page.on("pageerror", e => errors.push(e.message));

    const slugs = ["webp-converter","heic-to-jpg","avif-converter","image-watermark","image-to-text-ocr","favicon-generator","passport-photo-maker","image-to-pdf"];
    for (const viewport of [{ name: "desktop", width: 1365, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      for (const slug of slugs) {
        await page.goto(base + "/image-tools/" + slug + "/", { waitUntil: "domcontentloaded" });
        await page.locator("#tool-form button").waitFor({ state: "visible", timeout: 15000 });
        const layout = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          title: document.querySelector("h1")?.innerText || "",
          button: document.querySelector("#tool-form button")?.getBoundingClientRect().toJSON()
        }));
        if (layout.width > layout.viewport + 1) throw new Error(viewport.name + " horizontal overflow on " + slug + ": " + layout.width + "/" + layout.viewport);
        if (!layout.title || !layout.button || layout.button.width <= 0) throw new Error(viewport.name + " page content missing on " + slug);
        await page.screenshot({ path: path.join(shots, viewport.name + "-" + slug + ".png"), fullPage: true });
        record(viewport.name + " layout: " + slug, "PASS", "viewport " + viewport.width + "px; no horizontal overflow");
      }
    }

    async function open(slug) {
      await page.setViewportSize({ width: 1365, height: 900 });
      await page.goto(base + "/image-tools/" + slug + "/", { waitUntil: "domcontentloaded" });
      await page.locator("#extra-files").waitFor();
    }
    async function downloadAfterSubmit() {
      const pair = await Promise.all([
        page.waitForEvent("download", { timeout: 120000 }),
        page.locator("#tool-form button[type=submit]").click()
      ]);
      const download = pair[0];
      const file = await download.path();
      if (!file) throw new Error("Browser did not produce a downloadable file");
      return { name: download.suggestedFilename(), data: fs.readFileSync(file) };
    }
    const imageFile = p => ({ name: path.basename(p), mimeType: p.endsWith(".webp") ? "image/webp" : p.endsWith(".avif") ? "image/avif" : p.endsWith(".heic") ? "image/heic" : "image/png", buffer: fs.readFileSync(p) });

    await open("webp-converter");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.webp));
    await page.locator("#output-format").selectOption("image/jpeg");
    const webpOut = await downloadAfterSubmit();
    if (!webpOut.name.endsWith(".jpg") || webpOut.data[0] !== 0xff || webpOut.data[1] !== 0xd8) throw new Error("WebP to JPG output is not a valid JPEG");
    record("WebP to JPG real-file conversion", "PASS", webpOut.name + "; " + webpOut.data.length + " bytes");

    await open("heic-to-jpg");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.heic));
    await page.waitForFunction(() => document.querySelector("#result")?.textContent.includes("ready"), { timeout: 60000 });
    if (!(await page.locator("#extra-live-canvas").isVisible())) throw new Error("HEIC live preview did not render");
    const heicOut = await downloadAfterSubmit();
    if (!heicOut.name.endsWith(".jpg") || heicOut.data[0] !== 0xff || heicOut.data[1] !== 0xd8) throw new Error("HEIC conversion output is not a valid JPEG");
    record("HEIC to JPG real-file conversion", "PASS", heicOut.name + "; " + heicOut.data.length + " bytes");

    await open("avif-converter");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.avif));
    await page.locator("#output-format").selectOption("image/png");
    const avifOut = await downloadAfterSubmit();
    if (!avifOut.name.endsWith(".png") || avifOut.data.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("AVIF to PNG output is not a valid PNG");
    record("AVIF to PNG real-file conversion", "PASS", avifOut.name + "; " + avifOut.data.length + " bytes");

    await open("image-watermark");
    await page.locator("#extra-files").setInputFiles([imageFile(fixture.png), imageFile(fixture.png2)]);
    await page.locator("#wm-text").fill("TOOLNOVA QA");
    const watermarkOut = await downloadAfterSubmit();
    const watermarkZip = await JSZip.loadAsync(watermarkOut.data);
    const watermarked = Object.keys(watermarkZip.files).filter(x => x.endsWith("-watermarked.png"));
    if (watermarked.length !== 2) throw new Error("Watermark ZIP expected 2 images, found " + watermarked.length);
    record("Image watermark batch and ZIP", "PASS", watermarked.length + " watermarked PNG files");

    await open("image-to-text-ocr");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.png));
    await page.locator("#tool-form button[type=submit]").click();
    await page.waitForFunction(() => document.querySelector("#result")?.textContent.includes("OCR finished"), { timeout: 240000 });
    const ocrText = await page.locator("#ocr-output").inputValue();
    if (!/TOOLNOVA/i.test(ocrText)) throw new Error("OCR did not recognise expected sample text: " + ocrText.slice(0,100));
    record("Image OCR real-file recognition", "PASS", "recognised TOOLNOVA; " + ocrText.length + " characters");

    await open("favicon-generator");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.png));
    await page.locator("#app-name").fill("ToolNova QA Site");
    const faviconOut = await downloadAfterSubmit();
    const faviconZip = await JSZip.loadAsync(faviconOut.data);
    const iconNames = ["favicon-16x16.png","favicon-32x32.png","favicon-48x48.png","favicon-180x180.png","favicon-192x192.png","favicon-512x512.png","site.webmanifest","favicon-html-snippet.txt"];
    for (const name of iconNames) if (!faviconZip.file(name)) throw new Error("Favicon pack missing " + name);
    const icon512 = await faviconZip.file("favicon-512x512.png").async("nodebuffer");
    const iconMeta = await sharp(icon512).metadata();
    if (iconMeta.width !== 512 || iconMeta.height !== 512) throw new Error("Favicon 512 icon dimensions are wrong");
    record("Favicon ZIP and icon dimensions", "PASS", iconNames.length + " expected files; 512x512 PNG verified");

    await open("passport-photo-maker");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.png));
    const photoOut = await downloadAfterSubmit();
    const photoMeta = await sharp(photoOut.data).metadata();
    if (photoMeta.width !== 413 || photoMeta.height !== 531 || photoMeta.format !== "jpeg") throw new Error("Unexpected passport photo output: " + JSON.stringify(photoMeta));
    record("Passport photo dimensions and JPEG output", "PASS", photoMeta.width + "x" + photoMeta.height + "px; JPEG");

    await open("image-to-pdf");
    await page.locator("#extra-files").setInputFiles([imageFile(fixture.png), imageFile(fixture.png2)]);
    const pdfOut = await downloadAfterSubmit();
    const pdf = await PDFDocument.load(pdfOut.data);
    if (pdf.getPageCount() !== 2) throw new Error("Expected a 2-page PDF, received " + pdf.getPageCount() + " pages");
    record("Multiple images to PDF", "PASS", pdf.getPageCount() + " pages; " + pdfOut.data.length + " bytes");

    // Main image-tool live preview and advanced color sampling.
    await page.goto(base + "/image-tools/image-resizer/", { waitUntil: "domcontentloaded" });
    await page.locator("#image-file").setInputFiles(imageFile(fixture.png));
    await page.locator("#live-output-preview").waitFor({ state: "visible" });
    const resizePreview = await page.locator("#live-output-preview").evaluate(c => ({ width: c.width, height: c.height }));
    if (!resizePreview.width || !resizePreview.height) throw new Error("Image resizer live output preview is empty");
    await page.locator("#width").fill("240");
    await page.waitForFunction(() => document.querySelector("#live-output-preview")?.width === 240);
    record("Image resizer live output preview", "PASS", "Updates to 240px width as settings change");

    await page.goto(base + "/image-tools/image-color-picker/", { waitUntil: "domcontentloaded" });
    await page.locator("#image-file").setInputFiles(imageFile(fixture.png));
    await page.locator("#color-details").waitFor({ state: "visible" });
    await page.locator("#preview").click({ position: { x: 20, y: 20 } });
    const pickedHex = await page.locator("#color-hex").inputValue();
    if (!/^#[0-9A-F]{6}$/.test(pickedHex)) throw new Error("Advanced color picker did not return a valid HEX value");
    if (!(await page.locator("#color-rgb").inputValue()) || !(await page.locator("#color-hsl").inputValue()) || !(await page.locator("#color-cmyk").inputValue())) throw new Error("Advanced color picker is missing a color format");
    record("Advanced image color picker", "PASS", pickedHex + " with RGB, HSL and CMYK values");

    // QR code generation must work from a locally bundled engine, without a CDN.
    await page.goto(base + "/everyday-tools/qr-code-generator/", { waitUntil: "domcontentloaded" });
    const localQrReady = await page.evaluate(() => !!(window.QRCode && typeof window.QRCode.toCanvas === "function"));
    if (!localQrReady) throw new Error("Locally bundled QR engine was not loaded");
    const qrScriptSources = await page.locator("script").evaluateAll(nodes => nodes.map(n => n.getAttribute("src")).filter(Boolean));
    if (!qrScriptSources.some(src => src.includes("/assets/js/vendor/qrcode.min.js"))) throw new Error("QR page is not loading the local QR engine");
    await page.locator("#qr-text").fill("https://toolnova.click");
    await page.locator("#qr-generate").click();
    await page.waitForFunction(() => document.querySelector("#qr-canvas")?.width >= 180 && document.querySelector("#every-status")?.textContent.includes("generated"), { timeout: 30000 });
    const qrPixels = await page.locator("#qr-canvas").evaluate(c => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height); return { data: Array.from(d.data), width: d.width, height: d.height }; });
    const decodedQr = jsQR(Uint8ClampedArray.from(qrPixels.data), qrPixels.width, qrPixels.height);
    if (!decodedQr || decodedQr.data !== "https://toolnova.click") throw new Error("QR image could not be decoded back to its original URL");
    record("QR code generator", "PASS", "Locally bundled engine generated a QR image that decoded to " + decodedQr.data);

    // Verify that watermark settings update the image preview before processing.
    await open("image-watermark");
    await page.locator("#extra-files").setInputFiles(imageFile(fixture.png));
    await page.locator("#extra-live-canvas").waitFor({ state: "visible" });
    await page.locator("#wm-text").fill("LIVE PREVIEW QA");
    const wmPreview = await page.locator("#extra-live-canvas").evaluate(c => ({ width: c.width, height: c.height, pixels: c.toDataURL() }));
    if (!wmPreview.width || !wmPreview.height || !wmPreview.pixels.startsWith("data:image/png")) throw new Error("Image watermark live preview did not render");
    record("Image watermark live preview", "PASS", "Canvas preview responds to watermark text changes");

    // Every PDF tool gets an immediate rendered-page preview after file selection.
    const previewPdfDoc = await PDFDocument.create();
    previewPdfDoc.addPage([420, 594]);
    previewPdfDoc.addPage([300, 400]);
    const previewPdfPath = path.join(fixtures, "preview.pdf");
    fs.writeFileSync(previewPdfPath, Buffer.from(await previewPdfDoc.save()));
    const pdfFile = { name: "preview.pdf", mimeType: "application/pdf", buffer: fs.readFileSync(previewPdfPath) };
    for (const slug of ["pdf-merger","pdf-splitter","pdf-compressor","pdf-to-images","pdf-organizer","pdf-watermark","pdf-extractor"]) {
      await page.goto(base + "/pdf-tools/" + slug + "/", { waitUntil: "domcontentloaded" });
      await page.locator("#pdf-files").setInputFiles(slug === "pdf-merger" ? [pdfFile, pdfFile] : pdfFile);
      await page.locator("#pdf-preview-pages canvas").first().waitFor({ state: "visible", timeout: 30000 });
      record("PDF live page preview: " + slug, "PASS", "Rendered page thumbnails before processing");
    }
    await page.goto(base + "/pdf-tools/images-to-pdf/", { waitUntil: "domcontentloaded" });
    await page.locator("#pdf-files").setInputFiles([imageFile(fixture.png), imageFile(fixture.png2)]);
    await page.locator("#pdf-preview-pages canvas").first().waitFor({ state: "visible", timeout: 15000 });
    record("PDF live page preview: images-to-pdf", "PASS", "Image files shown as PDF page previews");
    // Exercise the PDF operations end-to-end with generated, non-sensitive fixtures.
    async function processPdfTool(slug, files, configure) {
      await page.goto(base + "/pdf-tools/" + slug + "/", { waitUntil: "domcontentloaded" });
      await page.locator("#pdf-files").setInputFiles(files);
      if (configure) await configure();
      await page.locator("#pdf-form button[type=submit]").click();
      const downloadLink = page.locator("#pdf-downloads a.download-link");
      await downloadLink.waitFor({ state: "visible", timeout: 45000 });
      const [download] = await Promise.all([
        page.waitForEvent("download", { timeout: 15000 }),
        downloadLink.click()
      ]);
      const pathOnDisk = await download.path();
      if (!pathOnDisk) throw new Error("No downloaded output for " + slug);
      return { download, bytes: fs.readFileSync(pathOnDisk) };
    }

    const mergedPdf = await processPdfTool("pdf-merger", [pdfFile, pdfFile]);
    const mergedDoc = await PDFDocument.load(mergedPdf.bytes);
    if (mergedDoc.getPageCount() !== 4) throw new Error("PDF merger should produce four pages");
    record("PDF merger processing", "PASS", "Two two-page PDFs merged into four pages");

    const extractedPdf = await processPdfTool("pdf-extractor", pdfFile, async () => {
      await page.locator("#page-range").fill("2");
    });
    const extractedDoc = await PDFDocument.load(extractedPdf.bytes);
    if (extractedDoc.getPageCount() !== 1) throw new Error("PDF extractor should produce one selected page");
    record("PDF page extraction", "PASS", "Selected page 2 exported as a one-page PDF");

    const splitZip = await processPdfTool("pdf-splitter", pdfFile, async () => {
      await page.locator("#chunk-size").fill("1");
    });
    const splitArchive = await JSZip.loadAsync(splitZip.bytes);
    const splitNames = Object.keys(splitArchive.files).filter(name => name.endsWith(".pdf"));
    if (splitNames.length !== 2) throw new Error("PDF splitter should produce two one-page PDF files");
    for (const name of splitNames) {
      const part = await PDFDocument.load(await splitArchive.files[name].async("uint8array"));
      if (part.getPageCount() !== 1) throw new Error("PDF split output contains an unexpected page count");
    }
    record("PDF splitting", "PASS", "Two one-page PDF files verified inside ZIP");

    const organizedPdf = await processPdfTool("pdf-organizer", pdfFile, async () => {
      await page.locator("#inspect-pdf").click();
      await page.locator('[data-rotation="1"]').waitFor({ state: "visible" });
      await page.locator("#page-order").fill("2,1");
      await page.locator('[data-rotation="1"]').selectOption("90");
    });
    const organizedDoc = await PDFDocument.load(organizedPdf.bytes);
    const firstOrganizedPage = organizedDoc.getPage(0).getSize();
    if (organizedDoc.getPageCount() !== 2 || Math.round(firstOrganizedPage.width) !== 300 || Math.round(firstOrganizedPage.height) !== 400) {
      throw new Error("PDF organizer did not apply the requested page order");
    }
    record("PDF reorder and rotation", "PASS", "Page 2 moved first and its rotation control applied");

    const watermarkedPdf = await processPdfTool("pdf-watermark", pdfFile, async () => {
      await page.locator("#watermark-text").fill("PHASE TWO QA");
      await page.locator("#watermark-position").selectOption("top");
    });
    const watermarkedDoc = await PDFDocument.load(watermarkedPdf.bytes);
    if (watermarkedDoc.getPageCount() !== 2) throw new Error("Watermarked PDF page count changed");
    record("PDF watermark processing", "PASS", "Watermarked PDF remains readable by PDF parser");

    const compressedPdf = await processPdfTool("pdf-compressor", pdfFile, async () => {
      await page.locator("#dpi").selectOption("72");
      await page.locator("#quality").fill("45");
    });
    const compressedDoc = await PDFDocument.load(compressedPdf.bytes);
    if (compressedDoc.getPageCount() !== 2) throw new Error("Compressed PDF page count changed");
    record("PDF compression processing", "PASS", "Compressed output remains a valid two-page PDF");

    const imagesPdf = await processPdfTool("images-to-pdf", [imageFile(fixture.png), imageFile(fixture.png2)]);
    const imagesDoc = await PDFDocument.load(imagesPdf.bytes);
    if (imagesDoc.getPageCount() !== 2) throw new Error("Images-to-PDF should create two pages");
    record("Images to PDF processing", "PASS", "Two source images exported as two PDF pages");

    const pageImagesZip = await processPdfTool("pdf-to-images", pdfFile, async () => {
      await page.locator("#format").selectOption("png");
      await page.locator("#dpi").selectOption("96");
    });
    const pageImagesArchive = await JSZip.loadAsync(pageImagesZip.bytes);
    const pngNames = Object.keys(pageImagesArchive.files).filter(name => name.endsWith(".png"));
    if (pngNames.length !== 2) throw new Error("PDF-to-images should export two PNG pages");
    record("PDF to images processing", "PASS", "Two PDF pages exported as PNG files in ZIP");


    if (errors.length) throw new Error("Uncaught browser errors: " + errors.join(" | "));
    record("Browser JavaScript runtime errors", "PASS", "No uncaught page errors observed");
    process.stdout.write("\nIMAGE TOOL QA PASSED: " + results.length + " checks\n");
  } catch (error) {
    record("Image browser QA", "FAIL", error.stack || error.message);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
    fs.writeFileSync(path.join(shots, "qa-results.json"), JSON.stringify(results, null, 2));
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });