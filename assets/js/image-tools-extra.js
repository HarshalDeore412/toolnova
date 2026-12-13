(function(){
const tools=[
{slug:"webp-converter",name:"WebP to JPG/PNG Converter",description:"Convert WebP images to JPG or PNG with transparency controls."},
{slug:"heic-to-jpg",name:"HEIC to JPG Converter",description:"Convert iPhone HEIC and HEIF photos to widely compatible JPG images."},
{slug:"avif-converter",name:"AVIF Converter",description:"Convert AVIF images to JPG, PNG or WebP in supported browsers."},
{slug:"image-watermark",name:"Image Watermark Tool",description:"Add a text or logo watermark to one or multiple images."},
{slug:"image-to-text-ocr",name:"Image to Text (OCR)",description:"Extract editable text from images with browser-based OCR."},
{slug:"favicon-generator",name:"Favicon Generator",description:"Create favicon PNG sizes, an app icon and a web manifest from an image."},
{slug:"passport-photo-maker",name:"Passport / Photo Size Maker",description:"Create print-sized ID and passport photos using common dimension presets."},
{slug:"image-to-pdf",name:"Image to PDF Converter",description:"Combine multiple images into one PDF with page size and margin controls."}
];
const $=id=>document.getElementById(id);
let files=[],images=[],urls=[];
function bytes(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(2)+" MB"}
function say(s){$("result").textContent=s}
function loadScript(src){return new Promise((resolve,reject)=>{const old=document.querySelector('script[data-tool-lib="'+src+'"]');if(old){if(old.dataset.loaded==="yes")return resolve();old.addEventListener("load",resolve,{once:true});old.addEventListener("error",reject,{once:true});return}const s=document.createElement("script");s.src=src;s.async=true;s.dataset.toolLib=src;s.onload=()=>{s.dataset.loaded="yes";resolve()};s.onerror=()=>reject(new Error("A required library could not be loaded. Check your connection and try again."));document.head.appendChild(s)})}
function readImages(list){return Promise.all(Array.from(list).map(f=>new Promise((resolve,reject)=>{const u=URL.createObjectURL(f),im=new Image();urls.push(u);im.onload=()=>resolve({file:f,img:im,url:u});im.onerror=()=>reject(new Error("Could not open "+f.name+". This format may not be supported by your browser."));im.src=u})))}
function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function blob(c,type,quality){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error("Your browser could not create this output format.")),type,quality))}
function download(b,name){const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
function slugName(n){return n.replace(/\.[^.]+$/,"").replace(/[^a-z0-9_-]+/gi,"-").replace(/^-|-$/g,"")||"image"}
function fileInput(multiple,accept){return '<label class="field">Choose image'+(multiple?'s':'')+'<input id="extra-files" type="file" '+(multiple?'multiple ':'')+'accept="'+accept+'" required></label>'}
function preview(items){const wrap=$("preview-wrap");wrap.hidden=false;wrap.innerHTML=items.slice(0,6).map(x=>'<img src="'+x.url+'" alt="Selected image preview" style="max-width:110px;max-height:110px;object-fit:contain;border:1px solid var(--line);border-radius:8px;margin:5px">').join("")+'<p class="helper">'+items.length+' image(s) selected</p>'}
function drawCover(ctx,img,x,y,w,h,scale,ox,oy){const base=Math.max(w/img.naturalWidth,h/img.naturalHeight)*scale,sw=w/base,sh=h/base,sx=(img.naturalWidth-sw)/2+ox*img.naturalWidth/2,sy=(img.naturalHeight-sh)/2+oy*img.naturalHeight/2;ctx.drawImage(img,Math.max(0,sx),Math.max(0,sy),Math.min(img.naturalWidth,sw),Math.min(img.naturalHeight,sh),x,y,w,h)}
async function run(slug){
const out=$("download-result");out.hidden=true;
if(!files.length)throw new Error("Choose at least one image first.");
if(slug==="webp-converter"||slug==="avif-converter"||slug==="heic-to-jpg"){
const valid=slug==="webp-converter"?f=>f.type==="image/webp"||/\.webp$/i.test(f.name):slug==="avif-converter"?f=>f.type==="image/avif"||/\.avif$/i.test(f.name):f=>/image\/hei[cf]/i.test(f.type)||/\.(heic|heif)$/i.test(f.name);
if(files.some(f=>!valid(f)))throw new Error("Please select only "+(slug==="webp-converter"?"WebP":slug==="avif-converter"?"AVIF":"HEIC/HEIF")+" files.");
let converted=images;
if(slug==="heic-to-jpg"){
await loadScript("https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js");
converted=await Promise.all(files.map(async f=>{if(!/image\/hei[cf]/i.test(f.type)&&!/\.(heic|heif)$/i.test(f.name))throw new Error("Please select HEIC or HEIF files.");const convertedBlob=await heic2any({blob:f,toType:"image/jpeg",quality:.92});const b=Array.isArray(convertedBlob)?convertedBlob[0]:convertedBlob;return {file:f,img:await readImages([new File([b],slugName(f.name)+".jpg",{type:"image/jpeg"})]).then(a=>a[0].img)}}));
}
const type=slug==="heic-to-jpg"?"image/jpeg":$("output-format").value;
let done=0;
for(const item of converted){const c=canvas(item.img.naturalWidth,item.img.naturalHeight),ctx=c.getContext("2d");if(type==="image/jpeg"){const bg=$("bg-color");ctx.fillStyle=bg?bg.value:"#ffffff";ctx.fillRect(0,0,c.width,c.height)}ctx.drawImage(item.img,0,0);const b=await blob(c,type,.92);download(b,slugName(item.file.name)+"."+(type==="image/jpeg"?"jpg":type==="image/png"?"png":"webp"));done++}
say("Converted "+done+" image(s). Your browser downloaded each output file.");
return;
}
if(slug==="image-watermark"){
await loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
const zip=new JSZip(),textMark=$("wm-text").value.trim(),logoFile=$("wm-logo").files[0],opacity=Number($("wm-opacity").value)/100,position=$("wm-position").value;
if(!textMark&&!logoFile)throw new Error("Enter watermark text or choose a logo image.");
let logo=null;if(logoFile)logo=(await readImages([logoFile]))[0].img;
for(const item of images){const im=item.img,c=canvas(im.naturalWidth,im.naturalHeight),ctx=c.getContext("2d");ctx.drawImage(im,0,0);ctx.save();ctx.globalAlpha=opacity;
if(logo){const w=Math.min(c.width*.25,logo.naturalWidth),h=w*logo.naturalHeight/logo.naturalWidth;let x=c.width-w-24,y=c.height-h-24;if(position==="top-left"){x=24;y=24}else if(position==="center"){x=(c.width-w)/2;y=(c.height-h)/2}ctx.drawImage(logo,x,y,w,h)}
if(textMark){const size=Math.max(18,Math.round(Math.min(c.width,c.height)*Number($("wm-size").value)/1000));ctx.font="700 "+size+"px Arial";ctx.textAlign=position==="top-left"?"left":"right";ctx.textBaseline="bottom";ctx.fillStyle=$("wm-color").value;let x=c.width-24,y=c.height-24;if(position==="top-left"){x=24;y=size+24}else if(position==="center"){ctx.textAlign="center";x=c.width/2;y=c.height/2}ctx.fillText(textMark,x,y, c.width-48)}
ctx.restore();const b=await blob(c,"image/png");zip.file(slugName(item.file.name)+"-watermarked.png",b)}
const z=await zip.generateAsync({type:"blob"});download(z,"toolnova-watermarked-images.zip");say("Watermarked "+images.length+" image(s). Downloaded as a ZIP file.");return;
}
if(slug==="image-to-text-ocr"){
await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
say("OCR is running. The selected language data may take a moment to download…");
const lang=$("ocr-language").value,worker=await Tesseract.createWorker(lang,1,{logger:m=>{if(m.status==="recognizing text")say("Recognizing text: "+Math.round((m.progress||0)*100)+"%")}});let all=[];
for(const item of images){const r=await worker.recognize(item.file);all.push("### "+item.file.name+"\n"+r.data.text)}
await worker.terminate();const value=all.join("\n\n");$("ocr-output").value=value;say("OCR finished. Review the extracted text for recognition errors.");out.hidden=false;out.textContent="Download text";out.onclick=()=>download(new Blob([value],{type:"text/plain;charset=utf-8"}),"toolnova-ocr.txt");return;
}
if(slug==="favicon-generator"){
await loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");const zip=new JSZip(),sizes=[16,32,48,180,192,512];
for(const size of sizes){const c=canvas(size,size),ctx=c.getContext("2d");drawCover(ctx,images[0].img,0,0,size,size,1,0,0);zip.file("favicon-"+size+"x"+size+".png",await blob(c,"image/png"))}
const manifest={name:$("app-name").value||"My website",short_name:$("app-short").value||"Website",icons:[192,512].map(s=>({src:"/favicon-"+s+"x"+s+".png",sizes:s+"x"+s+"",type:"image/png"})),theme_color:"#ffffff",background_color:"#ffffff",display:"standalone"};
zip.file("site.webmanifest",JSON.stringify(manifest,null,2));zip.file("favicon-html-snippet.txt",'<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\\n<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">\\n<link rel="manifest" href="/site.webmanifest">');
download(await zip.generateAsync({type:"blob"}),"toolnova-favicon-pack.zip");say("Created six PNG icon sizes, a web manifest and an HTML snippet in one ZIP.");return;
}
if(slug==="passport-photo-maker"){
const preset=$("photo-preset").value,dim=preset==="us"?[2,2]:preset==="india"?[35,45]:[35,45],dpi=300,w=Math.round(dim[0]/25.4*dpi),h=Math.round(dim[1]/25.4*dpi),c=canvas(w,h),ctx=c.getContext("2d");ctx.fillStyle=$("photo-bg").value;ctx.fillRect(0,0,w,h);drawCover(ctx,images[0].img,0,0,w,h,Number($("photo-zoom").value),Number($("photo-x").value)/100,Number($("photo-y").value)/100);const b=await blob(c,"image/jpeg",.94);download(b,"toolnova-photo-"+dim[0]+"x"+dim[1]+"mm.jpg");say("Created "+dim[0]+" × "+dim[1]+" mm at 300 DPI ("+w+" × "+h+" px). Check official photo rules, head position and background before submitting.");return;
}
if(slug==="image-to-pdf"){
await loadScript("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js");const pdf=await PDFLib.PDFDocument.create(),size=$("pdf-size").value,margin=Number($("pdf-margin").value);
for(const item of images){const im=item.img,c=canvas(im.naturalWidth,im.naturalHeight),ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0);const jpg=await blob(c,"image/jpeg",.92),bytes=await jpg.arrayBuffer(),embed=await pdf.embedJpg(bytes);let pw=size==="a4"?595.28:612,ph=size==="a4"?841.89:792;if(size==="image"){pw=embed.width+margin*2;ph=embed.height+margin*2}const page=pdf.addPage([pw,ph]),scale=Math.min((pw-margin*2)/embed.width,(ph-margin*2)/embed.height),dw=embed.width*scale,dh=embed.height*scale;page.drawImage(embed,{x:(pw-dw)/2,y:(ph-dh)/2,width:dw,height:dh})}
const b=new Blob([await pdf.save()],{type:"application/pdf"});download(b,"toolnova-images.pdf");say("Created a "+images.length+"-page PDF. Each image is placed on its own page.");return;
}
}
function mount(){
const slug=document.body.dataset.extraTool,tool=tools.find(t=>t.slug===slug);if(!tool)return;
$("tool-name").textContent=tool.name;$("tool-description").textContent=tool.description;
let html=fileInput(slug==="image-watermark"||slug==="image-to-pdf",slug==="heic-to-jpg"?"image/*,.heic,.heif":"image/*");
if(slug==="webp-converter"||slug==="avif-converter")html+='<label class="field">Output format<select id="output-format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label><label class="field">Background for transparent pixels<input id="bg-color" type="color" value="#ffffff"></label><p class="helper">Conversion works when your browser can decode the selected source format. Transparent areas become the selected background for JPG; PNG and WebP can retain transparency.</p>';
if(slug==="heic-to-jpg")html+='<p class="helper">Uses the heic2any browser library loaded from jsDelivr. Conversion happens on your device after the library loads.</p>';
if(slug==="image-watermark")html+='<label class="field">Watermark text<input id="wm-text" type="text" maxlength="80" placeholder="© Your brand"></label><label class="field">Or choose a logo image<input id="wm-logo" type="file" accept="image/*"></label><div class="field-grid"><label class="field">Opacity (%)<input id="wm-opacity" type="number" min="5" max="100" value="35"></label><label class="field">Text size (% of image width)<input id="wm-size" type="number" min="1" max="20" value="4"></label></div><div class="field-grid"><label class="field">Position<select id="wm-position"><option value="bottom-right">Bottom right</option><option value="top-left">Top left</option><option value="center">Center</option></select></label><label class="field">Text colour<input id="wm-color" type="color" value="#ffffff"></label></div><p class="helper">Multiple selected images are packaged into one ZIP. A logo is scaled to fit each image.</p>';
if(slug==="image-to-text-ocr")html+='<label class="field">OCR language<select id="ocr-language"><option value="eng">English</option><option value="spa">Spanish</option><option value="fra">French</option><option value="deu">German</option><option value="hin">Hindi</option></select></label><p class="helper">Tesseract.js and the selected language data are downloaded from public CDNs on first use. Accuracy depends on image clarity, font and language. Review the extracted text.</p><textarea id="ocr-output" rows="9" placeholder="Extracted text appears here…" style="width:100%;margin:12px 0;padding:12px;border:1px solid var(--field-border);border-radius:8px" readonly></textarea>';
if(slug==="favicon-generator")html+='<label class="field">Website name<input id="app-name" maxlength="60" value="My website"></label><label class="field">Short name<input id="app-short" maxlength="20" value="Website"></label><p class="helper">Use a square source image for best results. Creates PNG files, a web manifest and an HTML snippet. ICO is not generated.</p>';
if(slug==="passport-photo-maker")html+='<label class="field">Photo preset<select id="photo-preset"><option value="india">India common photo size — 35 × 45 mm</option><option value="us">US square photo — 2 × 2 in</option><option value="other">35 × 45 mm (generic)</option></select></label><div class="field-grid"><label class="field">Zoom<input id="photo-zoom" type="range" min="1" max="2.5" step=".05" value="1"></label><label class="field">Horizontal crop offset<input id="photo-x" type="range" min="-80" max="80" value="0"></label><label class="field">Vertical crop offset<input id="photo-y" type="range" min="-80" max="80" value="0"></label><label class="field">Background<input id="photo-bg" type="color" value="#ffffff"></label></div><p class="helper">This creates a dimensioned photo file, not an official compliance check. Requirements vary by passport, visa and application authority; verify head size, expression, background and recency rules before use.</p>';
if(slug==="image-to-pdf")html+='<label class="field">PDF page size<select id="pdf-size"><option value="a4">A4</option><option value="letter">US Letter</option><option value="image">Fit page to image</option></select></label><label class="field">Margin (PDF points)<input id="pdf-margin" type="number" min="0" max="100" value="24"></label><p class="helper">Images are combined in the selected file order, one image per page. Images are embedded as JPEG in the output PDF.</p>';
$("tool-form").innerHTML=html+'<button type="submit">Process image'+(slug==="image-watermark"||slug==="image-to-pdf"?"s":"")+'</button>';
$("extra-files").addEventListener("change",async e=>{try{files=Array.from(e.target.files);if(slug==="heic-to-jpg"){if(files.some(f=>!(f.type.toLowerCase().startsWith("image/heic")||f.type.toLowerCase().startsWith("image/heif")||f.name.toLowerCase().endsWith(".heic")||f.name.toLowerCase().endsWith(".heif"))))throw new Error("Please select HEIC or HEIF files.");images=[];$("preview-wrap").hidden=false;$("preview-wrap").textContent=files.map(f=>f.name+" ("+bytes(f.size)+")").join(", ");say(files.length+" HEIC/HEIF file(s) ready. Click Process to convert.");return;}images=await readImages(files);preview(images);say(files.length+" image(s) ready. Configure options and process.");}catch(err){say(err.message)}});
$("tool-form").addEventListener("submit",async e=>{e.preventDefault();try{await run(slug)}catch(err){say(err.message||"Could not process the selected image.")}});
}
if(typeof document!=="undefined")mount();
globalThis.ToolNovaImageExtra={tools,bytes};
})();