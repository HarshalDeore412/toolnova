#!/usr/bin/env python3
"""Generate ToolNova's static, crawlable blog index, category archives and articles."""
from pathlib import Path
from html import escape
import json

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://toolnova.click"
CATEGORIES = {
    "pdf": ("PDF Guides", "Practical guides for merging, splitting, converting and managing PDF documents."),
    "calculators": ("Calculator Guides", "Straightforward explanations and examples for everyday and India-focused calculations."),
    "images": ("Image Guides", "Learn how to resize, compress and convert images for websites and everyday use."),
    "developer": ("Developer Guides", "Quick tutorials for JSON, encoding and common web-development tasks.")
}
POSTS = [
{
"slug":"how-to-merge-pdf-files-online","category":"pdf","title":"How to Merge PDF Files Online for Free","description":"Learn how to combine multiple PDF files into one document, arrange their order and download the merged PDF in your browser.","date":"2026-12-13","minutes":5,"tool":"/pdf-tools/pdf-merger/","tool_name":"Free PDF Merger",
"intro":"Combining several PDF documents into one file makes it easier to share reports, applications, invoices and study material. You do not need desktop software for a straightforward merge: a browser-based PDF merger can combine files and preserve the order you choose.",
"sections":[("How to merge PDF files with ToolNova",["Open the <a href='/pdf-tools/pdf-merger/'>ToolNova PDF Merger</a>.","Choose two or more PDF files from your device.","Arrange the files in the order you want them to appear.","Start the merge and download the combined PDF when processing finishes."]),("Check the result before sharing",["Open the downloaded PDF and confirm that every source document is present.","Check page order, page orientation and any forms or annotations that matter.","Keep the original PDFs until you have confirmed the merged file is correct."]),("Can you merge PDFs without uploading them?",["ToolNova's PDF processing runs in your browser using third-party PDF libraries. The PDF files are not uploaded to ToolNova's servers.","The libraries are downloaded from public CDNs, and your browser still processes the selected documents locally."])],
"faqs":[("Can I combine more than two PDF files?","Yes. Select multiple PDF files and arrange them in the order you want before merging."),("Will merging reduce PDF quality?","Merging normally copies pages into a new document rather than converting them to images. Check the output because complex PDFs can behave differently."),("Do I need to install software?","No installation or account is required for the browser-based ToolNova PDF Merger.")]
},
{
"slug":"how-to-compress-a-pdf-online","category":"pdf","title":"How to Compress a PDF Online","description":"Understand PDF compression, reduce document size in your browser and learn the trade-offs before sharing a compressed file.","date":"2026-12-13","minutes":6,"tool":"/pdf-tools/pdf-compressor/","tool_name":"PDF Compressor",
"intro":"Large PDF files can be difficult to email, upload or store. Compression can reduce file size, but the best method depends on whether the document contains scanned pages, photos, selectable text, forms or vector graphics.",
"sections":[("Compress a PDF with ToolNova",["Open the <a href='/pdf-tools/pdf-compressor/'>ToolNova PDF Compressor</a>.","Select the PDF you want to process.","Choose an output quality and rendering resolution. Lower image quality and DPI can produce smaller files.","Run compression, then compare the original and output file sizes before downloading."]),("Understand the quality trade-off",["ToolNova's current compressor renders PDF pages as images and rebuilds a PDF from those images.","This approach can reduce file size for image-heavy documents, but it can remove selectable text, forms, links, accessibility structure and vector detail.","A compressed file is not guaranteed to be smaller. If the output grows or becomes hard to read, keep the original or choose a higher quality setting."]),("Tips before sending a compressed PDF",["Keep a backup of the original document.","Zoom in on small text, signatures, charts and scanned pages.","Check that page count and orientation are unchanged."])],
"faqs":[("Does compressing a PDF always make it smaller?","No. Some documents are already optimised, so the rebuilt output can be larger."),("Will text remain selectable?","Not with ToolNova's current image-based compression method; pages are rasterised."),("Is there a best compression setting?","Use the highest quality and resolution that meets your file-size requirement, then inspect the result.")]
},
{
"slug":"how-to-split-a-pdf-into-separate-pages","category":"pdf","title":"How to Split a PDF into Separate Files","description":"Learn how to split a large PDF into smaller documents by page intervals using a free browser-based tool.","date":"2026-12-13","minutes":5,"tool":"/pdf-tools/pdf-splitter/","tool_name":"PDF Splitter",
"intro":"Splitting a PDF is useful when you need to share only one chapter, separate invoices or divide a large document into smaller parts. Decide whether you need one file per page or groups of pages before you begin.",
"sections":[("Split a PDF using ToolNova",["Open the <a href='/pdf-tools/pdf-splitter/'>ToolNova PDF Splitter</a>.","Select the PDF from your device.","Choose how many pages should go into each output file.","Run the split and download the ZIP containing the resulting PDFs."]),("Choose sensible page groups",["For individual pages, use one page per output file.","For chapters or sections, choose a page interval that keeps each section together.","Open a few output files to verify page order and completeness."]),("Troubleshooting",["If a PDF is password-protected, encrypted or damaged, the browser library may not be able to process it.","Very large files may need more browser memory. Try a smaller document if processing fails."])],
"faqs":[("Can I split every page into its own PDF?","Yes. Set the pages-per-file option to one."),("How are the split files downloaded?","ToolNova packages multiple output PDFs into a ZIP archive."),("Are my documents stored by ToolNova?","The PDF processing is performed in your browser; the selected PDF is not uploaded to ToolNova.")]
},
{
"slug":"how-to-calculate-gst-in-india","category":"calculators","title":"How to Calculate GST in India: Inclusive and Exclusive Prices","description":"Understand how to calculate GST on a base price or extract GST from an inclusive amount, with simple examples and a free calculator.","date":"2026-12-13","minutes":7,"tool":"/calculators/gst-calculator/","tool_name":"GST Calculator",
"intro":"Goods and Services Tax (GST) calculations often involve two different questions: adding GST to a price before tax, or finding the GST portion already included in a final price. These are different calculations, so identify which amount you have before calculating.",
"sections":[("GST-exclusive calculation",["When the amount is before GST, calculate tax as: GST amount = taxable value × GST rate ÷ 100.","For example, a taxable value of ₹1,000 at an assumed 18% rate gives ₹180 GST and a total of ₹1,180.","The example is illustrative. The applicable rate depends on the goods or services and current tax rules."]),("GST-inclusive calculation",["When the displayed price already includes GST, extract the tax using: GST amount = inclusive amount × rate ÷ (100 + rate).","For example, ₹1,180 inclusive of an assumed 18% GST contains ₹180 GST and ₹1,000 taxable value."]),("Calculate with ToolNova",["Open the <a href='/calculators/gst-calculator/'>ToolNova GST Calculator</a>.","Choose whether your amount includes GST or excludes it, then enter the amount and applicable rate.","Review the taxable value, GST amount and final total."]),("Important tax note",["GST rates and place-of-supply rules depend on the transaction. For intra-state supplies, tax is generally split into CGST and SGST; inter-state supplies generally use IGST.","Use the correct rate for the specific supply and verify tax treatment with official GST guidance or a qualified tax professional."])],
"faqs":[("How do I add 18% GST to a price?","Multiply the taxable value by 18/100 and add the result to the taxable value."),("How do I remove GST from an inclusive price?","For an inclusive amount and rate, GST = amount × rate ÷ (100 + rate)."),("Is 18% GST applicable to everything?","No. GST rates vary by goods and services; confirm the applicable rate for your transaction.")]
},
{
"slug":"how-to-calculate-loan-emi","category":"calculators","title":"How to Calculate Loan EMI: Formula and Example","description":"Learn the standard reducing-balance EMI formula, understand principal and interest, and estimate monthly instalments with a free calculator.","date":"2026-12-13","minutes":7,"tool":"/calculators/loan-emi-calculator/","tool_name":"Loan EMI Calculator",
"intro":"A loan EMI is a fixed periodic payment that includes principal repayment and interest. For a standard reducing-balance loan with a monthly payment schedule, the EMI depends on the amount borrowed, monthly interest rate and number of payments.",
"sections":[("The standard EMI formula",["EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1).","P is the principal loan amount, r is the monthly interest rate expressed as a decimal, and n is the total number of monthly instalments.","Convert an annual interest rate to a monthly rate by dividing by 12 and then by 100."]),("Worked example",["Suppose the principal is ₹5,00,000, the annual interest rate is 10% and the tenure is 5 years.","The monthly rate is 0.10 ÷ 12 and the number of payments is 60.","The resulting EMI is an estimate; lender fees, rate changes, insurance and repayment conventions can change the actual amount."]),("Estimate your EMI with ToolNova",["Open the <a href='/calculators/loan-emi-calculator/'>ToolNova Loan EMI Calculator</a>.","Enter the principal, annual interest rate and tenure.","Compare the estimated EMI and total interest, then check the lender's official repayment schedule."])],
"faqs":[("Does EMI stay the same throughout the loan?","It often stays constant for a fixed-rate reducing-balance loan, but floating rates or lender-specific terms can change it."),("Does a longer tenure reduce EMI?","Usually yes, but it generally increases total interest paid."),("Is the calculator's result a bank offer?","No. It is an estimate and does not represent a lender approval or quotation.")]
},
{
"slug":"how-to-resize-an-image-without-losing-quality","category":"images","title":"How to Resize an Image Without Losing Too Much Quality","description":"Learn how image dimensions, aspect ratio and resampling affect quality, and resize images with a free browser-based tool.","date":"2026-12-13","minutes":6,"tool":"/image-tools/image-resizer/","tool_name":"Image Resizer",
"intro":"Resizing changes an image's pixel dimensions. It is commonly needed for website uploads, profile pictures, forms and social media. The key is to choose dimensions that fit the destination while preserving the original aspect ratio.",
"sections":[("Resize an image with ToolNova",["Open the <a href='/image-tools/image-resizer/'>ToolNova Image Resizer</a>.","Choose an image from your device.","Enter the target width and height, keeping the aspect ratio locked when possible.","Preview the result and download it in the required format."]),("How to preserve image quality",["Avoid enlarging a small image substantially because the missing detail cannot be recreated perfectly.","Keep the aspect ratio to prevent people and objects from looking stretched.","Use PNG when you need lossless output or transparency; use JPG for many photographs where smaller files matter."]),("Choose dimensions for the destination",["Check the exact pixel dimensions requested by the website or platform.","Keep a high-resolution original and create resized copies for different uses.","Inspect text, edges and fine detail at the final display size."])],
"faqs":[("Does resizing always reduce quality?","Reducing dimensions can discard detail; enlarging cannot restore detail that was not in the original."),("What is aspect ratio?","It is the proportional relationship between image width and height."),("Should I use JPG or PNG?","JPG is often suitable for photographs; PNG is useful for transparency, sharp graphics and lossless output.")]
},
{
"slug":"how-to-compress-jpg-images-online","category":"images","title":"How to Compress JPG Images Online","description":"Reduce JPG image file size for websites and sharing while balancing dimensions, visual quality and file size.","date":"2026-12-13","minutes":5,"tool":"/image-tools/image-compressor/","tool_name":"Image Compressor",
"intro":"Large image files can slow down page loads and take longer to upload or send. JPG compression reduces file size by simplifying image data, but stronger compression can introduce visible artefacts. Choose settings based on the image's purpose.",
"sections":[("Compress a JPG with ToolNova",["Open the <a href='/image-tools/image-compressor/'>ToolNova Image Compressor</a>.","Select a JPG image from your device.","Choose a quality setting and process the image.","Compare the original and compressed file sizes, then preview the result before downloading."]),("Ways to reduce image size",["Resize oversized images to the dimensions they will actually be displayed at.","Use moderate compression first, then increase it only if the file is still too large.","Avoid repeatedly saving an already compressed JPG because quality loss can accumulate."]),("Check the final image",["Look closely at text, faces, gradients and fine edges.","Check that the output dimensions and file format meet the upload requirements.","Keep the original image in case you need to export it again."])],
"faqs":[("Does JPG compression reduce quality?","Lossy JPG compression can reduce quality; the visible impact depends on the quality setting and image content."),("Should I resize before compressing?","If the image dimensions are larger than needed, resizing first can reduce file size substantially."),("Is a smaller file always better?","No. Balance file size with legibility, detail and the requirements of the destination.")]
},
{
"slug":"how-to-format-json-online","category":"developer","title":"How to Format and Validate JSON Online","description":"Learn what JSON formatting does, how to validate JSON syntax and how to spot common errors using a free browser-based developer tool.","date":"2026-12-13","minutes":6,"tool":"/developer-tools/json-formatter/","tool_name":"JSON Formatter",
"intro":"JSON is a text format commonly used to exchange structured data between applications and APIs. Formatting makes nested objects and arrays easier to read, while validation checks whether the text follows JSON syntax.",
"sections":[("Format JSON with ToolNova",["Open the <a href='/developer-tools/json-formatter/'>ToolNova JSON Formatter</a>.","Paste your JSON into the input area.","Run the formatter and review the indented output.","Copy the formatted result into your editor or debugging notes."]),("Common JSON syntax mistakes",["Property names and string values must use double quotes.","Separate properties and array items with commas, but do not leave a trailing comma after the final item.","Use true, false and null as lowercase JSON literals.","JSON does not support comments or undefined values."]),("Validate before using data",["Use the <a href='/developer-tools/json-validator/'>JSON Validator</a> to check syntax errors.","Read the error location and inspect the surrounding brackets, quotes and commas.","Formatting does not guarantee that the data matches an API's expected schema; validate the structure against the API documentation too."])],
"faqs":[("Does formatting JSON change its meaning?","A formatter should change whitespace and indentation, not the represented data, but always review output when handling important payloads."),("Is valid JSON necessarily valid for my API?","No. JSON syntax validation does not verify required fields, data types or business rules."),("Can JSON contain comments?","Standard JSON does not support comments.")]
}
]

def card(post):
    return f'<article class="blog-card" data-category="{post["category"]}"><p class="blog-card-meta">{escape(CATEGORIES[post["category"]][0])} · {post["minutes"]} min read</p><h2><a href="/blog/{post["slug"]}/">{escape(post["title"])}</a></h2><p>{escape(post["description"])}</p><a class="blog-read-more" href="/blog/{post["slug"]}/">Read guide →</a></article>'

def header():
    return '<header class="site-header"><a class="brand" href="/"><span class="brand-mark">T</span><span>ToolNova</span></a><nav><a href="/">Home</a><a href="/calculators/">Calculators</a><a href="/pdf-tools/">PDF Tools</a><a href="/blog/">Blog</a></nav></header>'

def footer():
    return '<footer><a class="brand" href="/"><span class="brand-mark">T</span>ToolNova</a><p>Free online tools and practical guides.</p><p><a href="/about/">About</a> · <a href="/contact/">Contact</a> · <a href="/privacy-policy/">Privacy</a> · <a href="/terms-and-conditions/">Terms</a></p></footer>'

def shell(title, desc, body, extra_head=""):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{escape(desc, quote=True)}"><title>{escape(title)}</title><link rel="stylesheet" href="/assets/css/style.css"><script defer src="/assets/js/adsense.js"></script>{extra_head}</head><body>{header()}<main class="page-wrap blog-wrap">{body}</main>{footer()}<script defer src="/assets/js/blog.js"></script></body></html>'''

def article_html(post):
    category_name = CATEGORIES[post["category"]][0]
    sections = []
    for heading, items in post["sections"]:
        if items and all(item[:1].isdigit() or item.startswith("Open ") or item.startswith("Choose ") or item.startswith("Select ") or item.startswith("Arrange ") or item.startswith("Start ") or item.startswith("Run ") or item.startswith("Enter ") or item.startswith("Compare ") or item.startswith("Keep ") or item.startswith("Check ") or item.startswith("Review ") or item.startswith("Avoid ") or item.startswith("Use ") or item.startswith("For ") for item in items):
            content = "<ol>" + "".join("<li>"+item+"</li>" for item in items) + "</ol>"
        else:
            content = "".join("<p>"+item+"</p>" for item in items)
        sections.append(f"<section><h2>{escape(heading)}</h2>{content}</section>")
    faqs = "".join(f'<div class="faq"><h3>{escape(q)}</h3><p>{escape(a)}</p></div>' for q,a in post["faqs"])
    related = [p for p in POSTS if p["category"] == post["category"] and p["slug"] != post["slug"]][:3]
    related_html = "".join(f'<li><a href="/blog/{p["slug"]}/">{escape(p["title"])}</a></li>' for p in related)
    body = f'''<div class="breadcrumbs"><a href="/">Home</a> / <a href="/blog/">Blog</a> / <a href="/blog/category/{post["category"]}/">{escape(category_name)}</a> / {escape(post["title"])}</div><article class="blog-article"><p class="eyebrow">{escape(category_name)}</p><h1 class="page-title">{escape(post["title"])}</h1><p class="lead">{escape(post["description"])}</p><p class="blog-byline">By ToolNova Editorial Team · {post["date"]} · {post["minutes"]} min read</p><p>{post["intro"]}</p>{''.join(sections)}<section class="blog-tool-cta"><h2>Try the free ToolNova tool</h2><p>Continue with the task using our browser-based tool.</p><a class="primary-btn" href="{post["tool"]}">Open {escape(post["tool_name"])} →</a></section><section><h2>Frequently asked questions</h2>{faqs}</section><section><h2>Related guides</h2><ul class="seo-related-links">{related_html}</ul></section></article>'''
    return shell(post["title"]+" | ToolNova", post["description"], body)

def main():
    blog_root = ROOT / "blog"
    blog_root.mkdir(exist_ok=True)
    all_cards = "".join(card(p) for p in POSTS)
    category_links = "".join(f'<a class="blog-category-link" href="/blog/category/{slug}/" data-filter="{slug}">{escape(name)}</a>' for slug,(name,_) in CATEGORIES.items())
    index_body = f'''<div class="breadcrumbs"><a href="/">Home</a> / Blog</div><p class="eyebrow">TOOLNOVA LEARNING CENTRE</p><h1 class="page-title">Practical guides for everyday digital tasks</h1><p class="lead">Step-by-step tutorials, clear examples and useful tips for PDFs, calculators, images and developer tools.</p><div class="blog-controls"><label for="blog-search">Search articles</label><input id="blog-search" type="search" placeholder="Search PDF, GST, JSON, image..." autocomplete="off"><div class="blog-categories"><a class="blog-category-link active" href="/blog/" data-filter="all">All guides</a>{category_links}</div></div><p id="blog-results-count" class="blog-results-count">{len(POSTS)} guides</p><div class="blog-grid" id="blog-grid">{all_cards}</div><p class="blog-empty" id="blog-empty" hidden>No guides match your search. Try another keyword or category.</p>'''
    (blog_root / "index.html").write_text(shell("ToolNova Blog — Free Online Tool Guides","Practical free guides for PDF tools, GST and EMI calculations, image editing and developer utilities.",index_body),encoding="utf-8")
    for slug,(name,description) in CATEGORIES.items():
        posts = [p for p in POSTS if p["category"] == slug]
        body = f'<div class="breadcrumbs"><a href="/">Home</a> / <a href="/blog/">Blog</a> / {escape(name)}</div><p class="eyebrow">TOOLNOVA GUIDES</p><h1 class="page-title">{escape(name)}</h1><p class="lead">{escape(description)}</p><p><a href="/blog/">← All blog guides</a></p><div class="blog-grid">{"".join(card(p) for p in posts)}</div>'
        folder = blog_root / "category" / slug
        folder.mkdir(parents=True,exist_ok=True)
        (folder / "index.html").write_text(shell(name+" | ToolNova Blog",description,body),encoding="utf-8")
    for post in POSTS:
        folder = blog_root / post["slug"]
        folder.mkdir(parents=True,exist_ok=True)
        (folder / "index.html").write_text(article_html(post),encoding="utf-8")
    print(f"Blog build complete: {len(POSTS)} articles and {len(CATEGORIES)} category archives generated.")

if __name__ == "__main__":
    main()
