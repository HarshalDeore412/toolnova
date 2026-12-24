"""Tool-specific editorial guidance for ToolNova's static tool pages."""
from html import escape
import re

DETAILS = {
"age-calculator": ("Find completed age from a birth date using calendar years, months and days rather than dividing elapsed days by 365.", "A birth date of 15 March 2000 is compared with the current date; the result shows completed years plus remaining months and days.", "The result changes at calendar boundaries. It is not legal proof of age; official applications may require a date-of-birth document."),
"percentage-calculator": ("Calculate a percentage amount using base value × percentage ÷ 100.", "15% of 800 is 800 × 15 ÷ 100 = 120.", "This calculates a percentage of a number, not percentage increase or decrease. Confirm that the starting value is the correct base."),
"bmi-calculator": ("Estimate body mass index from height in centimetres and weight in kilograms. BMI is weight in kilograms divided by height in metres squared.", "At 70 kg and 175 cm, BMI = 70 ÷ (1.75 × 1.75), or about 22.9.", "BMI is a screening measure, not a diagnosis. It does not directly measure body fat or account for every individual factor; discuss health concerns with a qualified clinician."),
"discount-calculator": ("Calculate the saving and sale price after applying a percentage discount to an original price.", "A ₹2,000 item with a 15% discount saves ₹300, leaving a sale price of ₹1,700.", "Delivery charges, taxes and extra offers are excluded unless already included in the entered price."),
"gst-calculator": ("Estimate GST in exclusive mode (add tax to the base price) or inclusive mode (extract tax contained in the entered total).", "For ₹1,000 before tax at 18%, GST is ₹180 and the total is ₹1,180. If ₹1,180 is tax-inclusive, its GST portion is ₹180.", "Choose the correct inclusive or exclusive mode and applicable rate. This is arithmetic, not tax advice; confirm classification and current rates with official guidance."),
"loan-emi-calculator": ("Estimate a fixed monthly instalment for a reducing-balance loan from principal, annual interest rate and tenure in years.", "A ₹5,00,000 loan at 10% annual interest for 5 years produces an estimated EMI of about ₹10,624.", "The estimate assumes a constant rate and regular monthly payments. Fees, insurance, floating-rate changes and lender rounding are not included."),
"simple-interest-calculator": ("Calculate interest on the original principal without adding earlier interest to the base. Formula: principal × annual rate × time ÷ 100.", "₹10,000 at 8% per year for 2 years earns ₹1,600 simple interest, for a total of ₹11,600.", "Enter an annual percentage rate and time in years. Convert months or other periods consistently with your agreement."),
"compound-interest-calculator": ("Estimate growth when interest is added to the balance at a selected frequency: yearly, half-yearly, quarterly or monthly.", "₹10,000 at 8% for 2 years compounded annually becomes ₹11,664; other frequencies produce different totals.", "Assumes a constant rate and regular compounding. Tax, fees, deposits, withdrawals and changing returns are not modelled."),
"date-difference-calculator": ("Count elapsed calendar days between two selected dates. The result is an absolute difference, regardless of which date comes first.", "From 1 January 2026 to 11 January 2026 is a difference of 10 days.", "This is elapsed days and does not add one for an inclusive count. For contracts, leave or deadlines, confirm whether both endpoint dates count."),
"salary-calculator": ("Estimate monthly take-home pay by subtracting employee PF, TDS or tax, and other deductions from monthly gross salary.", "If gross pay is ₹30,000 and deductions are ₹1,800 PF, ₹500 tax and ₹700 other, estimated take-home is ₹27,000.", "This is a simplified estimate, not a payroll or income-tax computation. Allowances, employer contributions and statutory rules can change payslip amounts."),
"word-counter": ("Count words, characters, characters excluding whitespace, sentence-ending punctuation, paragraphs and approximate reading time.", "A 600-word draft gives an estimated reading time of 3 minutes at the tool's 200-words-per-minute assumption.", "Counting rules vary between editors, especially for hyphenated terms, abbreviations and languages without spaces. Reading time is an estimate."),
"character-counter": ("Measure total characters, characters excluding whitespace, words and line count. Useful when a platform or form enforces a text limit.", "“Tool Nova” contains 9 characters including its space and 8 characters without whitespace.", "The count follows JavaScript string length; some emoji and combined Unicode symbols may count as multiple code units. Compare with the destination platform for strict limits."),
"case-converter": ("Change letter casing using uppercase, lowercase, title case, sentence case or alternating case.", "“welcome to toolnova” becomes “WELCOME TO TOOLNOVA” in uppercase mode.", "Casing rules are language-sensitive. Review names, acronyms, product codes and special capitalization before publishing."),
"remove-extra-spaces": ("Normalize repeated spaces and tabs, trim whitespace on each line, and optionally remove blank lines.", "“Hello     world” is reduced to “Hello world”; the blank-line option controls whether empty lines remain.", "This changes whitespace, not punctuation or spelling. Preserve source text when line breaks or indentation carry meaning in code."),
"text-reverser": ("Reverse text by individual characters, word order or line order, depending on the selected mode.", "“red blue green” reversed by words becomes “green blue red”.", "Character reversal can separate combining marks or emoji sequences. Use word or line mode when internal spelling must remain intact."),
"duplicate-line-remover": ("Remove repeated lines while keeping the first occurrence in its original position. Matching can be case-sensitive or case-insensitive.", "Given “Apple”, “Pear”, “Apple”, the output keeps the first Apple and Pear in that order.", "Only matching line text is treated as a duplicate. Differences in punctuation or internal spacing remain distinct."),
"lorem-ipsum-generator": ("Create placeholder Latin-style copy by choosing a number of paragraphs, sentences or words.", "Choose 3 paragraphs to create separate blocks for testing a page layout before final copy is ready.", "Lorem ipsum is filler, not researched subject matter. Replace placeholder text with original, accurate content before publishing."),
"text-to-slug-converter": ("Turn a heading or phrase into a lowercase, hyphen-separated URL slug. Accents are normalized and punctuation or repeated separators are removed.", "“A Guide to GST in India!” becomes “a-guide-to-gst-in-india”.", "This creates a basic ASCII slug. Check uniqueness, routing rules and existing backlinks before changing a live page address."),
"reading-time-calculator": ("Estimate reading duration from word count and a reading-speed value you choose.", "A 1,000-word article at 200 words per minute is estimated at 5 minutes.", "Actual speed depends on subject complexity, language and reader familiarity. The estimate excludes time spent on images or links."),
"text-diff-checker": ("Compare two text blocks by line and report lines added, removed and shared between the versions.", "If “Old paragraph” is replaced by “New paragraph”, the tool reports the former as removed and the latter as added.", "This is a line-membership comparison, not a character-level or semantic diff. Repeated identical lines are treated according to set membership."),
"image-resizer": ("Change image pixel dimensions with a browser canvas. When aspect ratio is locked, the image is scaled to fit the requested width and height without stretching.", "A 1600 × 1200 photo resized within 800 × 800 becomes 800 × 600 with the ratio locked.", "Upscaling cannot restore detail. JPG output fills transparent pixels with white; check dimensions and sharpness before use."),
"image-compressor": ("Re-encode an image as JPG, WebP or PNG. Quality affects lossy JPG and WebP output; PNG is lossless and does not use the same quality trade-off.", "A photograph exported as WebP at 75% quality may be smaller, but the result depends on image detail and dimensions.", "Compression results vary. Repeated lossy exports can reduce quality; compare visually and keep the original. PNG may be larger for photographs."),
"jpg-to-png": ("Decode a JPG image and export its pixels as a PNG file using the browser canvas.", "A JPG photograph is redrawn and saved with PNG encoding.", "Converting JPG to PNG does not restore detail lost during JPG compression. The PNG may be larger, and JPG has no transparency to recover."),
"png-to-jpg": ("Convert a PNG image to JPG. Since JPG cannot store transparency, transparent pixels are filled with white during export.", "A PNG logo with transparent areas is flattened onto a white background before saving as JPG.", "Inspect the white background. JPG is lossy and is usually less suitable than PNG for sharp text, icons and line art."),
"image-cropper": ("Extract a rectangular region using X and Y coordinates plus crop width and height, measured from the original image's top-left corner.", "For a 1200 × 900 image, X=100, Y=100, width=600 and height=400 selects a 600 × 400 region.", "The crop must start inside the source image. Preview the output to confirm framing and check that the selected area is within image bounds."),
"image-to-base64": ("Encode an image as Base64 text, either as a data URL containing its MIME type or as the raw Base64 payload.", "A PNG data URL begins with “data:image/png;base64,” followed by encoded data.", "Base64 increases data size by roughly one third and is not encryption or secure storage. Large images create very long text strings."),
"image-color-picker": ("Read a pixel's colour from the selected image and display hexadecimal and RGB values when you click the preview.", "A pixel with RGB values 34, 120, 200 is shown as HEX #2278C8.", "The value describes the decoded source pixel, not how every calibrated display renders it. Preview scaling does not change the sampled source coordinate."),
"image-dimensions-checker": ("Inspect intrinsic width and height, aspect ratio, file size and browser-reported MIME type without exporting a new image.", "A 1920 × 1080 image has a 16:9 aspect ratio, approximately 1.778.", "The browser may report an empty or generic MIME type for unusual files. Dimensions alone do not indicate print quality."),
"webp-converter": ("Convert WebP images to JPG, PNG or WebP when the browser can decode the source. Multiple selected images are exported individually.", "A transparent WebP exported as JPG is flattened using the selected background colour; PNG or WebP can preserve transparency.", "Browser decoding support is required. JPG cannot retain alpha transparency, and output size may differ from the source."),
"heic-to-jpg": ("Convert HEIC or HEIF photos, commonly produced by Apple devices, into JPG files using a browser library loaded when needed.", "Select an iPhone HEIC photo to create a JPEG copy that works in many older apps and websites.", "The conversion library must download, so an internet connection is needed for first use. Review orientation, colour and quality after conversion."),
"avif-converter": ("Convert AVIF images to JPG, PNG or WebP when the current browser supports decoding the source format.", "An AVIF website image can be exported as JPG for an older application that does not accept AVIF.", "AVIF decoding depends on browser support. JPG removes transparency and uses lossy encoding; check the selected background."),
"image-watermark": ("Overlay text or a logo on one or more images. Choose placement and opacity, then download processed images together in a ZIP archive.", "A semi-transparent copyright label can be placed near the bottom-right of a batch of preview images.", "A watermark can be cropped or removed and does not establish legal ownership. Keep originals and avoid obscuring essential content."),
"image-to-text-ocr": ("Use optical character recognition to detect text in selected images and place extracted text in an editable output area.", "A clear photo of a printed notice can produce editable text that you can copy into a document and correct.", "OCR can misread handwriting, low-resolution images, unusual fonts, tables and mixed languages. Language data may download from a public CDN; proofread the result."),
"favicon-generator": ("Create a downloadable icon pack from an image, including common PNG dimensions, an app icon, web manifest and HTML link snippet.", "A square brand mark can be exported in 16, 32, 48, 180, 192 and 512 pixel PNG sizes.", "The source is cropped to fit square icons. Check legibility at 16 × 16 pixels and adjust HTML paths to match your upload location."),
"passport-photo-maker": ("Crop a portrait into a common print-size preset and export a JPEG at 300 DPI. Position, zoom and background controls help prepare a draft.", "The India preset produces a 35 × 45 mm image at 300 DPI, approximately 413 × 531 pixels.", "Rules differ by passport office, visa type and application. This tool does not verify face size, expression or official acceptance; check the authority's current specifications."),
"image-to-pdf": ("Place selected images into a multi-page PDF. Each image becomes a separate page, with A4, Letter or image-sized page options and margins.", "Selecting three scanned receipts creates a three-page PDF in the order files are selected.", "The workflow embeds JPEG image data, so pages are image-based rather than searchable text. Large photos can create large PDFs."),
"pdf-merger": ("Combine multiple PDF documents into one file. Select source documents in the intended sequence and download the merged result.", "Choose a cover sheet, signed form and supporting pages in that order to create one application PDF.", "Check page order, page count and orientation. Password-protected or damaged PDFs may not load; preserve originals."),
"pdf-compressor": ("Reduce PDF size by rendering pages and rebuilding them as images at the tool's output settings.", "A scanned handout may become smaller after its pages are re-encoded as images.", "This image-based approach can remove selectable text, links, forms, annotations, vector detail and accessibility structure. Keep the original and compare readability."),
"pdf-splitter": ("Divide a PDF into smaller documents using page intervals or the page selection controls offered by the tool.", "A 30-page document split into groups of 10 pages produces three smaller PDFs.", "Confirm whether ranges are inclusive and inspect the first and last page of each output. Encrypted or malformed PDFs may not be supported."),
"pdf-extractor": ("Save selected pages from a PDF into a separate document when only a few pages need to be shared or reviewed.", "Extract pages 2, 5 and 8 from a longer report to create a short reference PDF.", "Extraction copies pages; it does not redact the original. Check page numbers and use a proper redaction workflow for confidential data."),
"pdf-organizer": ("Reorder and rotate PDF pages to correct document sequence and orientation before saving a revised file.", "Move a scanned signature page to the end of a form and rotate a sideways scan by 90 degrees.", "Review every page after rotation and keep an untouched source copy."),
"pdf-to-images": ("Render PDF pages as image files for previews, slides or systems that accept images but not PDF documents.", "A four-page PDF exported to PNG produces four separate page images.", "Text in exported images is no longer selectable. Resolution affects clarity and file size; inspect small print."),
"pdf-watermark": ("Add a visible text watermark to PDF pages to label drafts, copies or internal review documents.", "Apply the word “DRAFT” across pages before sending a review copy.", "A visual watermark is not encryption, access control or redaction and may not prevent editing or removal."),
"images-to-pdf": ("Combine selected image files into a PDF, placing each image on its own page with page-size and margin settings.", "Five receipt photos can be combined into one five-page PDF for archiving.", "Text is not automatically recognized. Check file order, rotation, margins and final PDF size."),
"json-formatter": ("Parse JSON and display it with consistent indentation so nested objects and arrays are easier to inspect.", "The compact input {\"name\":\"Asha\",\"active\":true} is expanded into readable lines with indentation.", "Input must be valid JSON. Comments, trailing commas and single-quoted strings are not standard JSON and cause parsing errors."),
"json-validator": ("Check whether text can be parsed as standard JSON and return a syntax-valid result or parser error.", "An object such as {\"items\":[1,2,3]} is valid; a missing quote around a property name is not.", "Validation checks syntax only. It does not check API schemas, business rules or expected data types."),
"base64-encoder-decoder": ("Encode UTF-8 text as Base64 or decode Base64 text back into UTF-8. It is data representation, not encryption.", "The word “hello” encodes to “aGVsbG8=” and decodes back to “hello”.", "Base64 is reversible and provides no confidentiality. The decoder expects valid Base64 containing valid UTF-8 text."),
"url-encoder-decoder": ("Encode or decode URL components so reserved characters can be represented safely inside a query value or path component.", "“hello world & more” becomes “hello%20world%20%26%20more” when encoded as a component.", "This is component encoding, not complete-URL validation. Encode an entire URL only when the receiving system expects that."),
"html-formatter": ("Reformat HTML markup with line breaks and indentation to make element structure easier to read.", "A single-line nested div and paragraph structure is expanded into indented lines.", "This lightweight formatter is not a full HTML parser. Complex script, style, template or malformed markup may not format exactly as a browser interprets it."),
"css-minifier": ("Remove CSS comments and unnecessary whitespace to produce a more compact stylesheet.", "Whitespace around braces, colons and semicolons is removed while selectors and declarations remain.", "This is a lightweight text transformation, not a full CSS optimizer. Test the result, especially when comments contain license notices."),
"javascript-minifier": ("Apply lightweight whitespace cleanup and remove full-line // comments from JavaScript source.", "Several lines of simple JavaScript are joined into a more compact output.", "This is not a production-grade parser-based minifier and may change code where whitespace is meaningful. Use a proper build tool for production bundles."),
"cron-expression-builder": ("Build a cron schedule expression from supported minute, hour, day, month and weekday fields.", "9:00 every weekday is commonly represented as 0 9 * * 1-5 in standard five-field cron syntax.", "Cron dialects differ between Linux cron, Quartz and hosted schedulers. Confirm field count, timezone and special-character support."),
"csv-json-converter": ("Convert tabular CSV rows into JSON records or convert compatible JSON data back into CSV columns.", "CSV headers “name,city” and row “Asha,Pune” can become an object with name and city properties.", "Quoting, embedded line breaks, nested JSON and inconsistent row lengths can affect conversion. Inspect commas, quotes, empty cells and types."),
"hash-generator": ("Calculate a cryptographic digest such as SHA-256 or SHA-512 for supplied text, producing a fixed-length hexadecimal fingerprint.", "The same exact text produces the same SHA-256 digest; changing one character changes the digest.", "A hash is not encryption and cannot be reversed. A plain hash is not suitable password storage; use a dedicated password-hashing algorithm."),
"xml-formatter": ("Indent XML markup to make its element hierarchy and attributes easier to inspect.", "A compact catalog document with nested item elements is expanded into a readable tree.", "Formatting does not validate against an XSD or DTD. Preserve namespaces and verify the result with the consuming application."),
"uuid-generator": ("Generate a random UUID version 4 identifier for records, test data and development workflows.", "A UUID v4 follows the familiar 8-4-4-4-12 hexadecimal group pattern.", "A UUID is an identifier, not an access token or secret. Check uniqueness constraints and database conventions."),
"jwt-decoder": ("Decode the header and payload sections of a JSON Web Token so you can inspect claims and metadata.", "A payload may contain sub, iss, aud and exp claims for subject, issuer, audience and expiry.", "Decoding does not verify the signature or prove authenticity. Do not paste live production tokens or secrets into tools without assessing privacy."),
"regex-tester": ("Test a regular expression against sample text and inspect which portions match.", "The expression \\bcat\\b matches the standalone word “cat” but not “cat” inside “catalogue”.", "Regex syntax and flags vary between engines. Test edge cases and performance in the same runtime as your application."),
"yaml-to-json": ("Convert YAML configuration text into JSON for systems that expect JSON.", "A YAML mapping with name: ToolNova and enabled: true becomes a JSON object with string and boolean values.", "Indentation is significant in YAML. Review strings, dates, anchors, aliases and scalar types against the target application's parser."),
"qr-code-generator": ("Create a downloadable QR code image from text or a URL. The code stores the exact content entered; it does not host or shorten the destination.", "Enter https://example.com, generate the code and scan it with a phone to confirm it opens the intended page.", "A QR code may be difficult to scan if too small, low contrast or damaged. Test the PNG at its final display or print size."),
"password-generator": ("Create a random password using the browser's cryptographic random-number generator, with controls for length and character groups.", "A 20-character password using lowercase, uppercase, digits and symbols has a much larger search space than a short dictionary word.", "Generate a unique password for every account and store it in a trusted password manager. Do not reuse or expose generated credentials."),
"unit-converter": ("Convert values between supported length, weight, volume, area and speed units, as well as Celsius, Fahrenheit and Kelvin.", "1 kilometre converts to 1,000 metres; 0°C converts to 32°F.", "Choose units from the same physical category. Results do not account for measurement uncertainty or context-specific definitions."),
"time-zone-converter": ("Convert a selected date and time between supported time zones using the browser's internationalization time-zone data.", "A meeting at 10:00 in Asia/Kolkata can be converted to the corresponding local time in Europe/London for the selected date.", "Offsets can change with daylight-saving rules. Some local times are ambiguous or skipped when clocks change; confirm critical meetings."),
"countdown-timer": ("Run a browser-based countdown using hours, minutes and seconds, with start, pause and reset controls.", "Set 0 hours, 25 minutes and 0 seconds to time a focused work session.", "Keep the tab open while the timer runs and prevent the device from being suspended. It is not a safety-critical alarm.")
}

CATEGORY_NOTES = {
"calculators": ("How to get a useful estimate", "Enter values in the units shown beside each field, check decimal places and confirm the assumptions match your situation. The calculator only knows the values supplied; it cannot infer missing fees, contract terms or personal circumstances."),
"text-tools": ("How to review transformed text", "Paste a representative sample first, choose the intended mode and compare the result with the original. Check line breaks, punctuation, Unicode characters and formatting before copying the output."),
"image-tools": ("Preparing image files", "Start with the highest-quality original available, check dimensions and orientation, then select a format suited to its destination. Preview the exported file at its actual use size and retain an untouched source copy."),
"pdf-tools": ("Before sharing a processed PDF", "Check page count, sequence, orientation, readability and whether text remains selectable. Browser PDF processing can rebuild or alter page content; retain the original and do not treat a watermark as redaction or access control."),
"developer-tools": ("Validate in the target environment", "A formatted or converted result is one step in a development workflow. Test it with the actual parser, runtime, schema or service that will consume it, and avoid entering production credentials or confidential payloads."),
"everyday-tools": ("Use the result in context", "Check the output where it will be used: scan a QR code with another device, test a conversion with known values, or confirm a scheduled time with attendees in the destination timezone.")
}

HOW_TO = {
    "age-calculator": [
        "Choose the date of birth from the date field; future dates are not accepted.",
        "Select Calculate to compare the birth date with today's calendar date.",
        "Read the completed years, months and days separately; this is a calendar-age result, not a legal age certificate."
    ],
    "percentage-calculator": [
        "Enter the base number in Number and the rate in Percentage (%).",
        "Select Calculate to apply base × percentage ÷ 100.",
        "Check that you used the correct base; this page calculates a percentage of a value, not a percentage increase or decrease."
    ],
    "bmi-calculator": [
        "Enter height in centimetres and weight in kilograms.",
        "Select Calculate and read the BMI value and displayed range.",
        "Treat the result as a screening estimate only; BMI does not diagnose health or directly measure body fat."
    ],
    "discount-calculator": [
        "Enter the original price in rupees and the discount percentage.",
        "Select Calculate to see the amount saved and the resulting sale price.",
        "Check whether delivery charges, GST or other offers are included separately before comparing final prices."
    ],
    "gst-calculator": [
        "Enter the amount and the GST rate that applies to the transaction.",
        "Choose whether GST is already included in the amount or must be added.",
        "Calculate and compare the base amount, GST portion and total; confirm the applicable rate and tax treatment from official guidance."
    ],
    "loan-emi-calculator": [
        "Enter the loan principal, annual interest rate and tenure in years.",
        "Select Calculate to estimate the monthly EMI and total interest over the selected tenure.",
        "Compare the estimate with the lender's repayment schedule; fees, insurance and floating-rate changes are not included."
    ],
    "simple-interest-calculator": [
        "Enter the original principal, annual interest rate and time in years.",
        "Select Calculate to find interest on the original principal and the final amount.",
        "If your agreement uses months or a different rate period, convert the time consistently before relying on the estimate."
    ],
    "compound-interest-calculator": [
        "Enter the starting principal, annual interest rate and investment or loan period in years.",
        "Choose the compounding frequency: yearly, half-yearly, quarterly or monthly.",
        "Calculate and compare the final amount with the interest earned; the estimate assumes a constant rate and no extra deposits or withdrawals."
    ],
    "date-difference-calculator": [
        "Choose the start date and end date using the date fields.",
        "Select Calculate to find the elapsed calendar-day difference between the two dates.",
        "The result is an absolute elapsed-day count and does not add an inclusive day for both endpoints; check the rule used by your deadline or agreement."
    ],
    "salary-calculator": [
        "Enter monthly gross salary and the employee PF amount.",
        "Enter TDS or tax and any other monthly deductions in their separate fields.",
        "Calculate to see estimated take-home pay and total deductions; this simplified result is not a statutory payroll or income-tax calculation."
    ],
    "word-counter": [
        "Paste or type the text you want to measure into the input area.",
        "Run the counter to view words, characters, characters without spaces, sentences, paragraphs and estimated reading time.",
        "If a publisher or form enforces a limit, compare its own count because word and Unicode counting rules can differ."
    ],
    "character-counter": [
        "Paste the text into the input area, including any spaces or line breaks you want counted.",
        "Run the counter to view total characters, characters without whitespace, words and lines.",
        "Check the destination platform's own counter for strict limits, especially when the text contains emoji or combined Unicode characters."
    ],
    "case-converter": [
        "Paste the original text into the input area.",
        "Choose uppercase, lowercase, title case, sentence case or alternating case from the Conversion selector.",
        "Review names, acronyms, product codes and language-specific capitalization before copying the converted text."
    ],
    "remove-extra-spaces": [
        "Paste the text while preserving any line breaks that matter.",
        "Choose whether blank lines should be retained, then run the cleanup.",
        "Compare the result with the original to make sure indentation or whitespace that carries meaning has not been removed."
    ],
    "text-reverser": [
        "Paste the text you want to reverse.",
        "Choose whether to reverse characters, words or lines.",
        "Inspect the output before using it; reversing individual characters can split emoji sequences or combining marks."
    ],
    "duplicate-line-remover": [
        "Paste the list or text containing repeated lines.",
        "Choose whether duplicate matching should ignore letter case, if that option is needed.",
        "Run the remover and verify that the first occurrence and original order of the remaining lines are preserved."
    ],
    "lorem-ipsum-generator": [
        "Enter the amount of placeholder content to generate.",
        "Choose whether the amount represents paragraphs, sentences or words.",
        "Generate and copy the result for layout testing only; replace filler with original, accurate content before publishing."
    ],
    "text-to-slug-converter": [
        "Paste the page title or phrase you want to turn into a URL slug.",
        "Run the converter to normalize accents, lowercase letters and replace punctuation or spaces with hyphens.",
        "Check that the slug is unique and review redirects and backlinks before changing an existing live URL."
    ],
    "reading-time-calculator": [
        "Paste the article or text whose reading time you want to estimate.",
        "Set the reading speed in words per minute; use a rate appropriate to the audience and material.",
        "Read the estimated duration alongside the word count; complex material, images and links can take additional time."
    ],
    "text-diff-checker": [
        "Paste the earlier version into Original text and the revised version into Updated text.",
        "Run the comparison to list lines added, removed and unchanged between the two inputs.",
        "Review each reported line in context; this is a line-membership comparison, not a semantic or character-by-character diff."
    ],
    "image-resizer": [
        "Choose the source image and wait for its dimensions and preview to load.",
        "Enter the target width and height in pixels, decide whether to keep the aspect ratio locked, and choose PNG, JPG or WebP output.",
        "Review the live output preview and resulting dimensions before downloading; upscaling cannot restore lost detail."
    ],
    "image-compressor": [
        "Choose the image file and wait for the preview.",
        "Set the output quality and select JPG, WebP or PNG; PNG is lossless and does not use the same quality trade-off.",
        "Compare the preview and resulting file size, then download the version that balances clarity and size; keep the original."
    ],
    "jpg-to-png": [
        "Select a JPG or JPEG image and wait for it to load in the preview.",
        "Run the conversion to export the decoded image pixels as PNG.",
        "Check the PNG dimensions and file size; conversion does not restore detail lost in the original JPG."
    ],
    "png-to-jpg": [
        "Select the PNG image you want to convert.",
        "Review the preview and run the JPG export; transparent areas are filled with white because JPG has no alpha channel.",
        "Check the flattened background and image quality before downloading; PNG may be preferable for logos and sharp line art."
    ],
    "image-cropper": [
        "Choose the source image and inspect its original pixel dimensions.",
        "Enter the crop's X and Y starting coordinates plus the crop width and height, measured from the top-left corner.",
        "Review the live crop preview and ensure the rectangle stays within the source image before downloading."
    ],
    "image-to-base64": [
        "Choose an image and wait for the file details to appear.",
        "Select Data URL when the MIME type prefix is needed, or Base64 only when the receiving code expects the raw payload.",
        "Copy the generated text carefully; Base64 is reversible encoding, not encryption, and increases the data size."
    ],
    "image-color-picker": [
        "Choose an image with the colour you want to sample.",
        "Click the exact pixel in the image preview; the tool reports its HEX and RGB values.",
        "Use the copied value in your design or CSS and remember that screen calibration can make displayed colours look different."
    ],
    "image-dimensions-checker": [
        "Choose the image file you want to inspect.",
        "Run the check to read its intrinsic width, height, aspect ratio, file size and browser-reported format.",
        "Use pixel dimensions and aspect ratio to assess fit, but do not treat them alone as proof of print quality."
    ],
    "webp-converter": [
        "Choose one or more WebP images and wait for their previews.",
        "Select JPG, PNG or WebP as the output; if choosing JPG, set the background used to flatten transparent pixels.",
        "Review the live output preview and download the converted files; confirm that transparency and image quality match your needs."
    ],
    "heic-to-jpg": [
        "Choose the HEIC or HEIF photo from your device and allow the browser conversion library to load.",
        "Start the conversion after the source preview appears; the first use may need an internet connection to download the library.",
        "Open the JPG result and check orientation, colour and quality before sharing it; retain the original HEIC file."
    ],
    "avif-converter": [
        "Choose an AVIF image and wait for the browser to decode it.",
        "Select JPG, PNG or WebP as the output format; choose a background if exporting transparency to JPG.",
        "Inspect the output preview and download only after confirming that your browser decoded the source and preserved the appearance you need."
    ],
    "image-watermark": [
        "Choose one or more source images and wait for their previews.",
        "Enter watermark text or choose a logo, then adjust position, opacity, size and colour using the available controls.",
        "Review the live preview on the actual image before processing the batch; keep original files because a watermark is not access control."
    ],
    "image-to-text-ocr": [
        "Choose a clear JPG, PNG or other supported image and wait for it to load.",
        "Select the recognition language that matches the text in the image, then start OCR.",
        "Proofread the extracted text against the original, especially names, numbers, tables, handwriting and Devanagari matras."
    ],
    "favicon-generator": [
        "Choose a square or easily crop-able source image with a clear central mark.",
        "Generate the favicon pack and review the small icon preview, including the 16 × 16 and 32 × 32 sizes.",
        "Download the generated icons, manifest and HTML snippet, then update the paths to match the location where you upload the files."
    ],
    "passport-photo-maker": [
        "Choose a clear portrait and select the required photo-size preset, such as the India 35 × 45 mm option.",
        "Adjust the crop position, zoom and background while checking the face framing in the preview.",
        "Export the photo and verify the current passport, visa or ID authority's specifications; the tool cannot certify official acceptance."
    ],
    "image-to-pdf": [
        "Select the JPG or PNG images in the order you want them to appear in the PDF.",
        "Choose A4, US Letter or image-sized pages and set the page margins.",
        "Review the live page previews and ordering, then create the PDF and check its page count and orientation."
    ],
    "pdf-merger": [
        "Select two or more PDF files in the order they should appear in the combined document.",
        "Review the selected-file list and page previews to confirm the sequence and orientation.",
        "Merge the files, open the downloaded PDF and check every source document, page count, forms and annotations."
    ],
    "pdf-compressor": [
        "Choose the PDF file and inspect the page preview before compressing.",
        "Adjust image quality and render DPI; higher settings usually retain more detail but create a larger file.",
        "Compress a copy, then compare file size, small text and page readability; this tool rebuilds pages as images and can remove selectable text, links and forms."
    ],
    "pdf-splitter": [
        "Choose the PDF you want to divide and check its page count in the preview.",
        "Set the number of pages per output file.",
        "Split the document, extract the ZIP and verify the first and last page of each resulting PDF."
    ],
    "pdf-extractor": [
        "Choose the PDF and inspect the page previews to confirm its page numbering.",
        "Enter the pages to keep using comma-separated numbers or ranges, such as 1, 3-5, 8.",
        "Extract the pages and open the new PDF to verify the selected pages; extraction does not redact confidential content."
    ],
    "pdf-organizer": [
        "Choose the PDF and load the page controls to display its page previews.",
        "Enter the desired page order using page numbers, then set any individual page rotations using the generated controls.",
        "Apply the changes and inspect every page in the downloaded PDF, including order and orientation."
    ],
    "pdf-to-images": [
        "Choose the PDF and review its page previews.",
        "Select JPG or PNG and choose the output resolution in DPI.",
        "Convert the pages, extract the ZIP and inspect small text and image clarity at the intended display size."
    ],
    "pdf-watermark": [
        "Choose the PDF you want to mark and enter the watermark text.",
        "Set the watermark position, opacity and font size so it remains readable without obscuring essential content.",
        "Apply the watermark and inspect several pages; a visual mark is not encryption, redaction or access control."
    ],
    "images-to-pdf": [
        "Select the JPG or PNG images in the intended page order.",
        "Choose the PDF page size and margins, then review the live page previews.",
        "Create the PDF and check the page sequence, image rotation, margins and final file size."
    ],
    "json-formatter": [
        "Paste valid JSON into the input editor; use double quotes around property names and string values.",
        "Run the formatter to expand nested objects and arrays into readable indented output.",
        "If parsing fails, use the reported error to correct the input, then validate the result before sending it to an API or application."
    ],
    "json-validator": [
        "Paste the JSON text you need to check into the input editor.",
        "Run validation and read the parser result or syntax error.",
        "Remember that valid JSON syntax does not prove that the data matches an API schema or your application's business rules."
    ],
    "base64-encoder-decoder": [
        "Paste the UTF-8 text or Base64 payload into the input editor.",
        "Choose Encode or Decode from the Action selector and run the operation.",
        "Check that the decoded text is expected; Base64 is reversible encoding and must not be used to protect secrets."
    ],
    "url-encoder-decoder": [
        "Paste the value that will be used inside a URL component or the percent-encoded value to decode.",
        "Choose Encode or Decode from the Action selector and run the operation.",
        "Use component encoding for query values or individual path segments, not blindly for a complete URL."
    ],
    "html-formatter": [
        "Paste the HTML markup into the editor.",
        "Run the formatter to add line breaks and indentation around elements.",
        "Inspect script, style, template and malformed markup carefully; this lightweight formatter is not a full HTML parser."
    ],
    "css-minifier": [
        "Paste the stylesheet into the editor, retaining any license notices that must remain.",
        "Run the minifier to remove comments and unnecessary whitespace.",
        "Test the output in the target browser and build pipeline; this is a lightweight text transformation, not a parser-based optimizer."
    ],
    "javascript-minifier": [
        "Paste the JavaScript source into the editor.",
        "Run the lightweight cleanup to remove full-line comments and reduce whitespace.",
        "Test the result in the intended runtime; this is not a parser-based minifier and may not safely transform every JavaScript program."
    ],
    "cron-expression-builder": [
        "Enter a standard five-field cron expression in minute, hour, day-of-month, month and day-of-week order.",
        "Run the tester to inspect the next scheduled occurrences in your browser's local timezone.",
        "Check the target scheduler's dialect and timezone; Linux cron, Quartz and hosted services may interpret syntax differently."
    ],
    "csv-json-converter": [
        "Paste CSV data to convert it into JSON, or switch the direction to convert a JSON array of objects into CSV.",
        "Confirm whether the first CSV row contains headers and check that quoted commas or line breaks are enclosed correctly.",
        "Run the conversion and inspect every row and column; fix inconsistent column counts before using the output."
    ],
    "hash-generator": [
        "Enter the text to hash or choose a file if you want a file digest.",
        "Select the required hash algorithm, such as SHA-256 or SHA-512, and run the operation.",
        "Compare the full hexadecimal digest with the expected value; a hash is not encryption and does not prove who created a file."
    ],
    "xml-formatter": [
        "Paste the XML document into the editor, including its single root element.",
        "Run the formatter and validator to check well-formed XML and display indented markup.",
        "If an error appears, inspect the reported line and tag structure; well-formed XML is not necessarily valid against an XSD schema."
    ],
    "uuid-generator": [
        "Choose how many UUID version 4 identifiers to generate, within the tool's supported limit.",
        "Generate the identifiers using the browser's secure random-number API.",
        "Copy or download the results and store them in the intended database field; check the receiving system's UUID format requirements."
    ],
    "jwt-decoder": [
        "Paste the complete three-part JSON Web Token into the input editor.",
        "Run the decoder to inspect the header and payload JSON.",
        "Do not treat decoded claims as trusted: this tool does not verify the signature, issuer, audience or expiry, and tokens may contain sensitive data."
    ],
    "regex-tester": [
        "Enter a JavaScript regular-expression pattern and choose the flags you need.",
        "Paste representative sample text and run the test to inspect matches, indexes and capture groups.",
        "Test edge cases and avoid catastrophic patterns on untrusted large input; this utility follows JavaScript RegExp behaviour."
    ],
    "yaml-to-json": [
        "Paste the YAML document into the editor and wait for the YAML parser library to load if needed.",
        "Run the conversion to produce formatted JSON or a parsing error.",
        "Inspect indentation, quoted values, dates and nested arrays before using the JSON in a configuration or API."
    ],
    "qr-code-generator": [
        "Enter the exact text, URL or message you want encoded.",
        "Choose the QR image size and error-correction level, then generate the code.",
        "Scan the downloaded or previewed code with a separate phone camera and verify the decoded content before printing or sharing."
    ],
    "password-generator": [
        "Set the password length and choose which character groups to include: lowercase, uppercase, numbers and symbols.",
        "Generate a password and check that the requested length and character groups are present.",
        "Copy it into a password manager and use a unique password for each account; do not send it through chat or email."
    ],
    "unit-converter": [
        "Choose the measurement category, such as length, weight, volume, area, speed or temperature.",
        "Enter the numeric value and select the source and destination units.",
        "Check the converted value against a known reference when precision matters; confirm that both units belong to the same category."
    ],
    "time-zone-converter": [
        "Choose the source date and time, then select the source timezone.",
        "Select the destination timezone to view the corresponding local date and time.",
        "Check daylight-saving changes and the calendar date on both sides before sending a meeting invitation."
    ],
    "countdown-timer": [
        "Enter the duration in hours, minutes and seconds.",
        "Start the countdown, then use Pause or Resume if you need to interrupt it.",
        "Reset the timer before starting a new interval; keep the page open and do not rely on it as an alarm-critical device."
    ]
}

if set(HOW_TO) != set(DETAILS):
    missing = sorted(set(DETAILS) - set(HOW_TO))
    extra = sorted(set(HOW_TO) - set(DETAILS))
    raise RuntimeError(f"Tool guide coverage mismatch: missing={missing}, extra={extra}")
for _slug, _steps in HOW_TO.items():
    if len(_steps) < 3 or len(set(_steps)) != len(_steps):
        raise RuntimeError(f"Tool guide for {_slug} must contain at least three distinct steps")

def quick_intro_block(path, source):
    """Return a concise, tool-specific explanation placed before the interactive UI."""
    slug, category = path.parent.name, path.parent.parent.name
    if category not in CATEGORY_NOTES or slug not in DETAILS:
        return ""
    purpose, example, caution = DETAILS[slug]
    match = re.search(r"<h1[^>]*>(.*?)</h1>", source, re.I | re.S)
    title = re.sub(r"<[^>]+>", "", match.group(1)).strip() if match else slug.replace("-", " ").title()
    e = escape
    return (
        '<section class="tool-quick-intro" aria-label="' + e(title) + ' overview">'
        '<div class="tool-quick-intro-main"><p class="tool-section-kicker">AT A GLANCE</p>'
        '<h2>What does this tool do?</h2><p class="tool-purpose">' + e(purpose) + '</p></div>'
        '<div class="tool-quick-intro-example"><h3>Example</h3><p>' + e(example) + '</p></div>'
        '</section>'
    )


def guide_block(path, source):
    """Return the detailed, tool-specific guide shown after the working interface."""
    slug, category = path.parent.name, path.parent.parent.name
    if category not in CATEGORY_NOTES or slug not in DETAILS:
        return ""
    purpose, example, caution = DETAILS[slug]
    match = re.search(r"<h1[^>]*>(.*?)</h1>", source, re.I | re.S)
    title = re.sub(r"<[^>]+>", "", match.group(1)).strip() if match else slug.replace("-", " ").title()
    note_heading, note = CATEGORY_NOTES[category]
    e = escape
    return (
        '<article class="content-block tool-guide" aria-label="' + e(title) + ' guide">'
        '<h2>How to use ' + e(title) + '</h2><ol>' + ''.join('<li>' + e(step) + '</li>' for step in HOW_TO[category]) + '</ol>'
        '<h2>' + e(note_heading) + '</h2><p>' + e(note) + '</p>'
        '<h2>Important limitations</h2><p>' + e(caution) + '</p>'
        '<p><a href="../">Explore more ' + e(category.replace("-", " ")) + '</a> · <a href="/contact/">Contact ToolNova</a></p></article>'
    )
