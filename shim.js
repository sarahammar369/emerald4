/* Standalone replacements for what the claude.ai page provided (uploads, AI, dictation). */
(function(){
const KEY="emerald_ai_key";
const call=async p=>{const k=localStorage.getItem(KEY);if(!k)throw new Error("AI key needed");
 const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":k,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1000,messages:[{role:"user",content:p}]})});
 const d=await r.json();if(!d.content)throw new Error("AI error");return d.content.map(c=>c.text||"").join("")};
const sample=async(input)=>{const p=typeof input==="string"?input:input[input.length-1].content;
 if(p.includes("Thoughts:\n")&&!localStorage.getItem(KEY)){const t=p.split("Thoughts:\n").pop();const parts=t.split(/(?<=[.!?\u061f])\s+|\n+/).map(s=>s.trim()).filter(Boolean);return{text:"Notes\n"+parts.map(x=>"\u2022 "+x).join("\n")}}
 return{text:await call(p)}};
sample.json=async(input)=>{const p=String(input);const m=p.match(/match the title "([^"]+)"/);
 if(m){const r=await fetch("https://itunes.apple.com/search?media=movie&entity=movie&limit=6&term="+encodeURIComponent(m[1]));const d=await r.json();
  return(d.results||[]).map(x=>({title:x.trackName,year:(x.releaseDate||"").slice(0,4),note:x.artistName||"",img:(x.artworkUrl100||"").replace("100x100bb","400x600bb")}))}
 const t=await call(p);return JSON.parse(t.replace(/```json|```/g,"").trim())};
const assets={upload:f=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res({url:fr.result});fr.onerror=rej;fr.readAsDataURL(f)})};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const dictation=SR&&(()=>{let r=null,act=false;const fin=[],st=[];const set=(s,reason)=>st.forEach(f=>f({state:s,reason}));
 return{start(o={}){return new Promise((res,rej)=>{if(act)return res();r=new SR();r.lang=o.language==="ar"?"ar-EG":"en-US";r.continuous=true;r.interimResults=false;
  r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)fin.forEach(f=>f({text:" "+e.results[i][0].transcript.trim()}))};
  r.onstart=()=>{act=true;set("listening");res()};
  r.onerror=e=>{const c=e.error==="not-allowed"?"not_granted":"upstream_error";act=false;set("idle",c);rej({code:c})};
  r.onend=()=>{if(act){act=false;set("idle","stopped")}};r.start()})},
  stop(){if(r)r.stop();return Promise.resolve()},active:()=>act,onFinal:f=>fin.push(f),onState:f=>st.push(f)}})();
const impl={sample,assets,dictation};
window.claude={use:async n=>impl[n]||null};
addEventListener("DOMContentLoaded",()=>{const b=document.createElement("button");b.className="btn";b.textContent="AI key (optional)";
 b.onclick=()=>{const k=prompt("Paste your Anthropic API key to turn on categories, Brief, Where to watch and smart Organize (stays on this device only). Leave empty to clear.");if(k!==null){k.trim()?localStorage.setItem(KEY,k.trim()):localStorage.removeItem(KEY);location.reload()}};
 document.querySelector(".foot").append(b);
 const im=document.createElement("button");im.className="btn";im.textContent="Import backup";
 im.onclick=()=>{const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=async()=>{try{const o=JSON.parse(await i.files[0].text());if(!o.movies)throw 0;await idbSet(JSON.stringify(o));location.reload()}catch(e){alert("That file isn't an Emerald backup.")}};i.click()};
 document.querySelector(".foot").append(im)});
})();
