(function(){
"use strict";
const tools=[
{slug:"qr-code-generator",name:"QR Code Generator",mode:"qr"},
{slug:"password-generator",name:"Password Generator",mode:"password"},
{slug:"unit-converter",name:"Unit Converter",mode:"units"},
{slug:"time-zone-converter",name:"Time Zone Converter",mode:"timezone"},
{slug:"countdown-timer",name:"Countdown Timer",mode:"timer"}];
const units={
length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},
weight:{kg:1,g:.001,mg:.000001,lb:.45359237,oz:.028349523125,ton:1000},
volume:{l:1,ml:.001,m3:1000,gal:3.785411784,qt:.946352946,cup:.2365882365},
area:{m2:1,km2:1e6,cm2:.0001,ft2:.09290304,acre:4046.8564224},
speed:{mps:1,kph:1/3.6,mph:.44704,kn: .514444}
};
function convertUnit(value,category,from,to){
const n=Number(value);if(!Number.isFinite(n))throw Error("Enter a valid number.");
if(category==="temperature"){const c=from==="C"?n:from==="F"?(n-32)*5/9:n-273.15;return to==="C"?c:to==="F"?c*9/5+32:c+273.15;}
if(!units[category]||!units[category][from]||!units[category][to])throw Error("Choose valid units.");
return n*units[category][from]/units[category][to];
}
function generatePassword(length,options){
const sets=[];if(options.lower)sets.push("abcdefghijklmnopqrstuvwxyz");if(options.upper)sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");if(options.numbers)sets.push("0123456789");if(options.symbols)sets.push("!@#$%^&*()-_=+[]{};:,.?");if(!sets.length)throw Error("Select at least one character type.");
const all=sets.join("");const size=Math.max(1,Math.min(128,Math.floor(Number(length)||16)));const bytes=new Uint32Array(size+sets.length*2);crypto.getRandomValues(bytes);const chars=sets.map(s=>s[bytes[sets.indexOf(s)]%s.length]);for(let i=sets.length;i<size;i++)chars.push(all[bytes[i]%all.length]);for(let i=chars.length-1;i>0;i--){const j=bytes[i+sets.length]% (i+1);const t=chars[i];chars[i]=chars[j];chars[j]=t;}return chars.slice(0,size).join("");
}
function formatTime(ms){const total=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":");}
const api={tools,convertUnit,generatePassword,formatTime,units};if(typeof globalThis!=="undefined")globalThis.ToolNovaEveryday=api;if(typeof document==="undefined")return;
const cfg=tools.find(x=>x.slug===document.body.dataset.tool);const mount=document.getElementById("tool-app");if(!cfg||!mount)return;
const field=function(label,id,extra){return '<label class="field">'+label+'<input id="'+id+'" '+(extra||'')+' style="display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #dce1ea;border-radius:8px"></label>';};
const button=function(id,label){return '<button id="'+id+'" type="button">'+label+'</button>';};
const select=function(id,opts){return '<select id="'+id+'" style="display:block;width:100%;margin-top:7px;padding:12px;border:1px solid #dce1ea;border-radius:8px">'+opts+'</select>';};
const zones=["UTC","Asia/Kolkata","Asia/Dubai","Asia/Singapore","Asia/Tokyo","Europe/London","Europe/Paris","America/New_York","America/Chicago","America/Los_Angeles","Australia/Sydney"];
if(cfg.mode==="qr"){
mount.innerHTML='<section class="tool-panel">'+field("Text or URL","qr-text",'type="text" placeholder="https://example.com"')+'<label class="field">QR size'+select("qr-size",'<option>180</option><option selected>240</option><option>320</option><option>400</option><option>600</option>')+'</label><label class="field">Error correction'+select("qr-level",'<option value="L">Low — smaller code</option><option value="M" selected>Medium</option><option value="Q">Quartile</option><option value="H">High — best for logos/damage</option>')+'</label>'+button("qr-generate","Generate QR code")+'<p id="every-status" class="helper" role="status" aria-live="polite">Enter text or a URL to generate a QR code.</p><div id="qr-preview" style="margin:18px auto;padding:16px;max-width:320px;min-height:220px;display:grid;place-items:center;background:#fff;border:1px solid #dce1ea;border-radius:12px"><canvas id="qr-canvas" aria-label="Generated QR code"></canvas></div>'+button("qr-download","Download PNG")+'</section>';
let qrReady=false,qrLoading=null;
function loadQr(){if(globalThis.QRCode&&(typeof globalThis.QRCode.toCanvas==="function"||typeof globalThis.QRCode==="function")){qrReady=true;return Promise.resolve()}if(qrLoading)return qrLoading;qrLoading=new Promise(async(resolve,reject)=>{const sources=["https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js","https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"];for(const src of sources){try{await new Promise((res,rej)=>{const script=document.createElement("script");script.src=src;script.async=true;script.onload=res;script.onerror=()=>{script.remove();rej(new Error("CDN unavailable"))};document.head.appendChild(script)});if(globalThis.QRCode&&(typeof globalThis.QRCode.toCanvas==="function"||typeof globalThis.QRCode==="function")){qrReady=true;resolve();return}}catch(e){}}reject(new Error("QR libraries could not load. Check your internet connection and try again."))});return qrLoading}
const qrText=document.getElementById("qr-text"),qrCanvas=document.getElementById("qr-canvas"),qrStatus=document.getElementById("every-status");
async function generateQr(){const value=qrText.value.trim();if(!value){qrStatus.textContent="Enter text or a URL first.";return}qrStatus.textContent="Generating QR code…";try{await loadQr();const size=Number(document.getElementById("qr-size").value),level=document.getElementById("qr-level").value;if(typeof globalThis.QRCode.toCanvas==="function"){await globalThis.QRCode.toCanvas(qrCanvas,value,{width:size,margin:3,errorCorrectionLevel:level,color:{dark:"#111827",light:"#FFFFFF"}})}else{const holder=document.createElement("div");new globalThis.QRCode(holder,{text:value,width:size,height:size,correctLevel:globalThis.QRCode.CorrectLevel?.[level]??globalThis.QRCode.CorrectLevel?.M});const image=holder.querySelector("img"),canvasNode=holder.querySelector("canvas");if(image){if(!image.complete)await new Promise((res,rej)=>{image.onload=res;image.onerror=rej});qrCanvas.width=size;qrCanvas.height=size;qrCanvas.getContext("2d").drawImage(image,0,0,size,size)}else if(canvasNode){qrCanvas.width=size;qrCanvas.height=size;qrCanvas.getContext("2d").drawImage(canvasNode,0,0,size,size)}else throw new Error("QR code image was not produced.")}qrStatus.textContent="QR code generated. Scan it to verify the content before sharing."}catch(e){qrStatus.textContent="Could not generate QR code: "+(e.message||"Please try again.")}}
document.getElementById("qr-generate").onclick=generateQr;
qrText.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();generateQr()}});
document.getElementById("qr-size").addEventListener("change",()=>{if(qrText.value.trim())generateQr()});
document.getElementById("qr-level").addEventListener("change",()=>{if(qrText.value.trim())generateQr()});
document.getElementById("qr-download").onclick=function(){if(!qrCanvas.width){qrStatus.textContent="Generate a QR code first.";return}const a=document.createElement("a");a.href=qrCanvas.toDataURL("image/png");a.download="toolnova-qr-code.png";a.click()};
loadQr().then(()=>{qrReady=true;qrStatus.textContent="QR generator ready. Enter text or a URL."}).catch(e=>{qrStatus.textContent=e.message});
}
if(cfg.mode==="password"){
mount.innerHTML='<section class="tool-panel">'+field("Password length","pw-length",'type="number" min="1" max="128" value="20"')+'<div style="display:grid;gap:10px;margin:15px 0"><label><input id="pw-lower" type="checkbox" checked> Lowercase letters</label><label><input id="pw-upper" type="checkbox" checked> Uppercase letters</label><label><input id="pw-numbers" type="checkbox" checked> Numbers</label><label><input id="pw-symbols" type="checkbox" checked> Symbols</label></div>'+button("pw-generate","Generate password")+'<p id="every-status" class="helper" role="status"></p>'+field("Generated password","pw-output",'type="text" readonly')+button("pw-copy","Copy password")+'</section>';
document.getElementById("pw-generate").onclick=function(){try{const v=generatePassword(document.getElementById("pw-length").value,{lower:document.getElementById("pw-lower").checked,upper:document.getElementById("pw-upper").checked,numbers:document.getElementById("pw-numbers").checked,symbols:document.getElementById("pw-symbols").checked});document.getElementById("pw-output").value=v;document.getElementById("every-status").textContent="Password generated using your browser's cryptographic random number generator.";}catch(e){document.getElementById("every-status").textContent=e.message;}};
document.getElementById("pw-copy").onclick=async function(){const v=document.getElementById("pw-output").value;if(!v)return;try{await navigator.clipboard.writeText(v);document.getElementById("every-status").textContent="Password copied.";}catch(e){document.getElementById("pw-output").select();document.getElementById("every-status").textContent="Select and copy the password manually.";}};
}
if(cfg.mode==="units"){
const cats=Object.keys(units).concat(["temperature"]);const opts=cats.map(x=>'<option value="'+x+'">'+x[0].toUpperCase()+x.slice(1)+'</option>').join("");
mount.innerHTML='<section class="tool-panel">'+field("Value","unit-value",'type="number" value="1"')+'<label class="field">Category'+select("unit-category",opts)+'</label><div class="field-grid"><label class="field">From'+select("unit-from","")+'</label><label class="field">To'+select("unit-to","")+'</label></div>'+button("unit-convert","Convert")+'<p id="every-status" class="helper" role="status"></p>'+field("Result","unit-result",'type="text" readonly')+'</section>';
const cat=document.getElementById("unit-category"),from=document.getElementById("unit-from"),to=document.getElementById("unit-to");
function setUnits(){const names=cat.value==="temperature"?["C","F","K"]:Object.keys(units[cat.value]);const html=names.map(x=>'<option value="'+x+'">'+x+'</option>').join("");from.innerHTML=html;to.innerHTML=html;to.selectedIndex=Math.min(1,names.length-1);}
cat.onchange=setUnits;setUnits();
document.getElementById("unit-convert").onclick=function(){try{const result=convertUnit(document.getElementById("unit-value").value,cat.value,from.value,to.value);document.getElementById("unit-result").value=Number(result.toPrecision(12)).toString();document.getElementById("every-status").textContent="Conversion complete.";}catch(e){document.getElementById("every-status").textContent=e.message;}};
}
if(cfg.mode==="timezone"){
const zoneOpts=zones.map(z=>'<option value="'+z+'">'+z+'</option>').join("");
mount.innerHTML='<section class="tool-panel">'+field("Date and time","tz-date",'type="datetime-local"')+'<div class="field-grid"><label class="field">From time zone'+select("tz-from",zoneOpts)+'</label><label class="field">To time zone'+select("tz-to",zoneOpts)+'</label></div>'+button("tz-convert","Convert time")+'<p id="every-status" class="helper" role="status"></p>'+field("Converted time","tz-output",'type="text" readonly')+'</section>';
document.getElementById("tz-date").value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
document.getElementById("tz-from").value=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC";document.getElementById("tz-to").value="America/New_York";
document.getElementById("tz-convert").onclick=function(){const raw=document.getElementById("tz-date").value,from=document.getElementById("tz-from").value,to=document.getElementById("tz-to").value;if(!raw){document.getElementById("every-status").textContent="Choose a date and time.";return;}try{const parts=raw.split(/[-T:]/).map(Number);const instant=localDateTimeToUtc(parts,from);const result=new Intl.DateTimeFormat("en-GB",{timeZone:to,dateStyle:"full",timeStyle:"long"}).format(instant);document.getElementById("tz-output").value=result+" ("+to+")";document.getElementById("every-status").textContent="Converted from "+from+" to "+to+"."; }catch(e){document.getElementById("every-status").textContent="Could not convert this time. Check the date and selected zones.";}};
}
if(cfg.mode==="timer"){
mount.innerHTML='<section class="tool-panel"><div class="field-grid">'+field("Hours","timer-h",'type="number" min="0" max="999" value="0"')+field("Minutes","timer-m",'type="number" min="0" max="59" value="5"')+field("Seconds","timer-s",'type="number" min="0" max="59" value="0"')+'</div><div id="timer-display" style="font-size:48px;font-weight:700;text-align:center;padding:24px;font-variant-numeric:tabular-nums">00:05:00</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">'+button("timer-start","Start") + button("timer-pause","Pause")+button("timer-reset","Reset")+'</div><p id="every-status" class="helper" role="status" aria-live="polite"></p></section>';
let remaining=300000,endAt=0,interval=null,initial=remaining;const display=document.getElementById("timer-display"),status=document.getElementById("every-status");
function render(){display.textContent=formatTime(remaining);}
function stop(){if(interval){clearInterval(interval);interval=null;}}
document.getElementById("timer-start").onclick=function(){if(interval)return;if(remaining<=0){status.textContent="Set a duration and reset the timer.";return;}endAt=Date.now()+remaining;interval=setInterval(function(){remaining=Math.max(0,endAt-Date.now());render();if(remaining===0){stop();status.textContent="Time is up!";}},200);status.textContent="Timer running.";};
document.getElementById("timer-pause").onclick=function(){if(interval){remaining=Math.max(0,endAt-Date.now());stop();render();status.textContent="Timer paused."; }};
document.getElementById("timer-reset").onclick=function(){stop();const h=Number(document.getElementById("timer-h").value),m=Number(document.getElementById("timer-m").value),s=Number(document.getElementById("timer-s").value);if(![h,m,s].every(Number.isFinite)||h<0||m<0||m>59||s<0||s>59){status.textContent="Enter valid hours, minutes and seconds.";return;}remaining=(h*3600+m*60+s)*1000;initial=remaining;render();status.textContent="Timer reset.";};
}
function localDateTimeToUtc(parts,zone){const target=Date.UTC(parts[0],parts[1]-1,parts[2],parts[3],parts[4]);let guess=target;for(let i=0;i<3;i++){const p=new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));const v={};p.forEach(x=>{v[x.type]=x.value;});const asUtc=Date.UTC(+v.year,+v.month-1,+v.day,+v.hour,+v.minute);guess+=target-asUtc;}return new Date(guess);}
})();