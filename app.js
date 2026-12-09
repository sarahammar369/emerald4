const idbP=new Promise((res,rej)=>{const q=indexedDB.open("emerald",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
const idbSet=async v=>{try{const d=await idbP;d.transaction("kv","readwrite").objectStore("kv").put(v,"state")}catch(e){}};
const idbGet=async()=>{const d=await idbP;return new Promise((res,rej)=>{const r=d.transaction("kv").objectStore("kv").get("state");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})};

const TABS=[["topics","Topics"],["movies","Movies"],["tasks","Tasks"],["books","Books"],["podcasts","Podcasts"],["scripts","Scripts"],["ideas","Ideas"],["steps","Steps taken"],["fin","Finished"]];
const LBL={movies:"Add a movie name…",tasks:"Add a task…",books:"Add a book…",podcasts:"Add a podcast…",scripts:"Script name…",ideas:"Write an idea…",steps:"Add a step you took…"};
const TP=[["Metaphysics",35],["Multiverse",40],["Subconscious",35],["Movies + write notes",30],["Script drafts",65],["Image + manga",35],["Mindset + Identity",40]];
const mk=()=>({tab:"topics",bg:null,topics:TP.map(([name,pct],i)=>({id:"t"+i,name,pct,notes:"",checks:["Watch movies","Listen to podcast or book","Download scripts","Images"].map(t=>({t,d:false}))})),movies:[],tasks:[],books:[],podcasts:[],scripts:[],ideas:[],steps:[]});
let S=mk(),db=null,assets=null,ref=null,tm;
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const el=(h)=>{const t=document.createElement("template");t.innerHTML=h.trim();return t.content.firstChild};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){clearTimeout(tm);tm=setTimeout(async()=>{const j=JSON.stringify(S);idbSet(j);
 if(ref){try{await ref.set({json:j});$("#st").textContent="Saved"}catch(e){$("#st").textContent="Saved on this device only"}}},400)}
function hue(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h}
function ph(it){const d=el(`<div class="ph" title="Tap to set poster"></div>`);
 if(it.img)d.style.backgroundImage=`url("${it.img}")`;else{d.style.background=`linear-gradient(160deg,hsl(${hue(it.text)},60%,40%),hsl(${(hue(it.text)+50)%360},55%,22%))`;d.textContent=it.text.trim()[0]?.toUpperCase()||"?"}
 d.onclick=()=>pick("image/*",async f=>{const u=await up(f);if(u){it.img=u;save();render()}});return d}
async function up(f){if(!assets){alert("Uploads are only available when signed in as the owner.");return null}
 try{$("#st").textContent="Uploading…";const r=await assets.upload(f);$("#st").textContent="";return r.url}catch(e){$("#st").textContent="Upload failed";return null}}
function pick(acc,cb){const i=document.createElement("input");i.type="file";i.accept=acc;i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}
const CORD=["Time Travel","Multiverse","Lucid Dreams","Sci-Fi","Fantasy","Drama","Romance","Business","Thriller","Adventure","Comedy","Biography","Animation"];
function rowsOf(k){if(k!=="movies")return S[k];if(FCAT!=="All")return S.movies.filter(x=>x.cat===FCAT);
 const g={};S.movies.forEach(x=>{const c=x.cat||"Sorting…";(g[c]=g[c]||[]).push(x)});
 const f=c=>{const i=CORD.indexOf(c);return c==="Sorting…"?999:i<0?500:i};
 return Object.keys(g).sort((a,b)=>f(a)-f(b)||a.localeCompare(b)).flatMap(c=>[{hdr:c+" · "+g[c].length},...g[c]])}
let FCAT="All",CATING=false,CFAIL=false;const BR=new Set(),WS=new Set();
let PEND=null,DI=null,LANG="en",TGT=null;
function chips(){const cs={};S.movies.forEach(x=>{const c=x.cat||"Sorting…";cs[c]=(cs[c]||0)+1});if(FCAT!=="All"&&!cs[FCAT])FCAT="All";
 const d=el(`<div class="sg" style="margin:0 0 12px"></div>`);
 [["All",S.movies.length],...Object.entries(cs).sort((a,b)=>b[1]-a[1])].forEach(([c,n])=>{const b=document.createElement("button");b.className="chip"+(FCAT===c?" on":"");b.textContent=`${c} · ${n}`;b.onclick=()=>{FCAT=c;render()};d.append(b)});return d}
const PC={"Netflix":"#e50914","Shahid":"#00a99d","Watch iT":"#6c2bd9","Apple TV":"#1d1d1f","Amazon Prime Video":"#00a8e1","Disney+":"#113ccf","Max":"#5822b4","Viki":"#1fb6ff","Crunchyroll":"#f47521","YouTube":"#ff0000","Tubi":"#fa382f"};
async function whereTo(it,b){if(WS.has(it.id)){WS.delete(it.id);render();return}
 if(!it.where){const old=b.textContent;b.textContent="…";
  try{const sm=await window.claude?.use?.("sample");const r=await sm.json(`Which streaming or rental platforms carry the film or TV show "${it.text}"${it.sub?` (${it.sub})`:""}, especially in Egypt and the Middle East? Choose only from: Netflix, Shahid, Watch iT, Apple TV, Amazon Prime Video, Disney+, Max, Viki, Crunchyroll, YouTube, Tubi. Include only ones you are fairly sure about; return [] if unsure. Reply ONLY a JSON array of names.`);it.where=Array.isArray(r)?r.filter(x=>typeof x==="string"):[];save()}
  catch(e){$("#st").textContent="Couldn’t look that up";b.textContent=old;return}}
 WS.add(it.id);render()}
async function brief(it,b){if(BR.has(it.id)){BR.delete(it.id);render();return}
 if(!it.info){const old=b.textContent;b.textContent="…";
  try{const sm=await window.claude?.use?.("sample");const r=await sm(`Give extended info about the film or TV show "${it.text}"${it.sub?` (${it.sub})`:""}. Plain text, one item per line, exactly these labels: Type: (genre and main theme) / Year: / Director or creator: / Cast: (3-4 main actors) / Plot: (3-4 spoiler-free sentences) / Themes: (key ideas such as time travel, parallel timelines, dreams, identity). No markdown.`,{cache:false});it.info=(r.text||"").trim();save()}
  catch(e){$("#st").textContent="Couldn’t load the brief";b.textContent=old;return}}
 BR.add(it.id);render()}
async function autoCat(){if(CATING||CFAIL)return;const todo=S.movies.filter(x=>!x.cat);if(!todo.length)return;CATING=true;
 try{const sm=await window.claude?.use?.("sample");if(!sm)throw 0;
  for(let i=0;i<todo.length;i+=30){const ch=todo.slice(i,i+30);
   const r=await sm.json(`Classify each film/TV show into exactly ONE category from this list: Time Travel, Multiverse, Lucid Dreams, Sci-Fi, Fantasy, Drama, Romance, Business, Animation, Thriller, Adventure, Comedy, Biography. Pick the theme that best defines it (for example a time-loop romance is Time Travel). Reply ONLY a JSON object mapping each number to its category.\n${ch.map((x,j)=>`${j+1}. ${x.text}${x.sub?` (${x.sub})`:""}`).join("\n")}`);
   ch.forEach((x,j)=>{const c=r&&r[String(j+1)];if(typeof c==="string"&&c.trim())x.cat=c.trim()});save();render()}}
 catch(e){CFAIL=true}
 CATING=false}
async function addItem(k,text){
 if(k==="movies"){const p=PEND={text,opts:null};render();let o=[];
  try{const sm=await window.claude?.use?.("sample");if(sm){const r=await sm.json(`List up to 5 real films that match the title "${text}" (include same-titled films and remakes of different years), most likely first. Reply ONLY a JSON array of {"title":"official title","year":"release year","note":"director, max 5 words"}. Only films you are sure exist.`);if(Array.isArray(r))o=r.filter(x=>x&&x.title&&x.year)}}catch(e){}
  if(PEND!==p)return;if(!o.length){PEND=null;S.movies.push({id:uid(),text,done:false});save();render();return}
  p.opts=o;render();return}
 S[k].push({id:uid(),text,done:false});save();render()}
function mic(t,s){const b=document.createElement("button");b.type="button";b.className="mic"+(s?" s":"");b.textContent="🎙";b.title="Dictate (English / Arabic)";
 b.onclick=()=>{if(DI.active()&&TGT===t){DI.stop();return}TGT=t;DI.start({language:LANG}).catch(e=>{if(e&&e.code==="unavailable")$("#st").textContent="Dictation isn’t available for this language here"})};t._mic=b;return b}
function org(t,s){const b=document.createElement("button");b.type="button";b.className="mic"+(s?" s":"");b.textContent=s?"✨ Organize":"✨";b.title="Organize my thoughts with AI";b.onclick=()=>organize(t,b);t._org=b;return b}
async function organize(t,b){const txt=t.value.trim();if(!txt)return;const old=b?b.textContent:"";if(b){b.disabled=true;b.textContent="…"}
 try{const sm=await window.claude?.use?.("sample");if(!sm)throw 0;const multi=t.tagName==="TEXTAREA";
  const r=await sm(`Organize the following dictated thoughts. Keep the speaker's own language(s) exactly (Arabic stays Arabic, English stays English, mixed stays mixed). Fix speech-to-text slips, remove filler and repetition, group related points, and keep every idea without adding new ones. Output a short title line, then a bulleted list using "• ", one bullet per line: each bullet is a concise key point, followed by its relevant details after a dash. Group related points together. Output only the result, no preface.\n\nThoughts:\n${txt}`,{cache:false});
  if(r&&r.text){t.value=r.text.trim();t.dispatchEvent(new Event("input"))}}
 catch(e){$("#st").textContent="Couldn’t organize right now"}
 if(b){b.disabled=false;b.textContent=old}}
function sg(){const p=PEND,c=el(`<div class="card"><div></div><div class="sg"></div></div>`);c.firstChild.textContent=p.opts?`Which “${p.text}” did you mean? Choose the year:`:`Looking up versions of “${p.text}”…`;const box=c.lastChild;
 if(p.opts){p.opts.forEach(o=>{const b=el(`<button class="btn"></button>`);b.textContent=`${o.title} (${o.year})`+(o.note?` · ${o.note}`:"");b.onclick=()=>{S.movies.push({id:uid(),text:String(o.title),sub:String(o.year)+(o.note?" · "+o.note:""),img:o.img||undefined,done:false});PEND=null;save();render()};box.append(b)});
  const x=el(`<button class="btn" style="background:var(--glass);color:var(--mut);border:1px solid var(--line)">Add as typed</button>`);x.onclick=()=>{S.movies.push({id:uid(),text:p.text,done:false});PEND=null;save();render()};
  const y=el(`<button class="ghost">Cancel</button>`);y.onclick=()=>{PEND=null;render()};box.append(x,y)}return c}
$("#lg").onclick=()=>{LANG=LANG==="en"?"ar":"en";$("#lg").textContent=LANG==="en"?"Dictation: English":"Dictation: العربية"};
function drag(ul,arr){let cur=null;
 ul.addEventListener("pointerdown",e=>{const h=e.target.closest(".h");if(!h)return;cur=h.closest("li");cur.classList.add("drag");h.setPointerCapture(e.pointerId)});
 ul.addEventListener("pointermove",e=>{if(!cur)return;const o=document.elementFromPoint(e.clientX,e.clientY)?.closest("li.it");if(o&&o!==cur&&o.parentNode===ul&&o.dataset.cat===cur.dataset.cat){const r=o.getBoundingClientRect();ul.insertBefore(cur,e.clientY<r.top+r.height/2?o:o.nextSibling)}});
 const end=()=>{if(!cur)return;cur.classList.remove("drag");const ids=[...ul.children].map(l=>l.dataset.id).filter(Boolean),pos=[];arr.forEach((x,i)=>{if(ids.includes(x.id))pos.push(i)});const by=Object.fromEntries(arr.map(x=>[x.id,x]));ids.forEach((id,j)=>{arr[pos[j]]=by[id]});cur=null;save()};
 ul.addEventListener("pointerup",end);ul.addEventListener("pointercancel",end)}
function list(k){const m=$("#main");
 const a=el(`<div class="add">${k!=="movies"?`<textarea rows="${k==="ideas"?3:2}" placeholder="${LBL[k]}"></textarea>`:`<input type="text" placeholder="${LBL[k]}">`}<button class="btn">Add</button></div>`);
 const inp=a.querySelector("input,textarea"),go=()=>{const v=inp.value.trim();if(v){inp.value="";addItem(k,v)}};a.querySelector("button").onclick=go;inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&k!=="ideas"){e.preventDefault();go()}};if(DI)a.insertBefore(mic(inp),a.lastElementChild);if(k!=="movies")a.insertBefore(org(inp),a.lastElementChild);if(k==="scripts"){const pb=document.createElement("button");pb.type="button";pb.className="mic";pb.textContent="📎 PDF";pb.title="Add a PDF as a script";pb.onclick=()=>pick("application/pdf",async f=>{const u=await up(f);if(u){const nm=inp.value.trim()||f.name.replace(/\.pdf$/i,"");inp.value="";S.scripts.push({id:uid(),text:nm,done:false,pdf:u});save();render()}});a.insertBefore(pb,a.lastElementChild)}m.append(a);if(k==="movies"&&PEND)m.append(sg());
 if(k==="movies"&&S.movies.length)m.append(chips());const ul=el("<ul></ul>");if(!S[k].length)m.append(el(`<div class="empty">Nothing here yet.</div>`));
 rowsOf(k).forEach(it=>{if(it.hdr){const h=document.createElement("li");h.className="cath";h.textContent=it.hdr;ul.append(h);return}const li=el(`<li class="it ${it.done?"done":""}" data-id="${it.id}"><span class="h">⠿</span><input type="checkbox" ${it.done?"checked":""}><div class="tx"></div><button class="ghost" title="Delete">✕</button></li>`);
  li.dataset.cat=it.cat||"";const tx=li.querySelector(".tx");tx.textContent=it.text;
  if(k==="movies"){const bb=document.createElement("button");bb.className="ghost";bb.style.cssText="font-size:13px;padding:0 8px;color:var(--gold)";bb.textContent=BR.has(it.id)?"▲ Hide":"ⓘ Brief";bb.onclick=()=>brief(it,bb);tx.append(bb);const wb=bb.cloneNode();wb.textContent=WS.has(it.id)?"▲ Hide":"▶ Where to watch";wb.onclick=()=>whereTo(it,wb);tx.append(wb)}
  if(it.sub||it.cat){const s=document.createElement("small");s.textContent=[it.cat,it.sub].filter(Boolean).join(" · ");tx.append(s)}
  if(k==="movies"&&BR.has(it.id)&&it.info){const d=document.createElement("div");d.className="brf";d.textContent=it.info;tx.append(d)}
  if(k==="movies"&&WS.has(it.id)&&it.where){const d=document.createElement("div");d.className="brf";it.where.forEach(p=>{const s=document.createElement("span");s.className="plat";s.style.background=PC[p]||"#555";s.textContent=p;d.append(s)});if(!it.where.length){const t=document.createElement("div");t.textContent="No platform I’m sure about for this one.";d.append(t)}const n=document.createElement("div");n.style.cssText="font-size:12px;opacity:.8;margin-top:6px";n.textContent="From Claude’s knowledge, so it may be out of date. ";const a=document.createElement("a");a.className="pdf";a.target="_blank";a.rel="noopener";a.href="https://www.justwatch.com/eg/search?q="+encodeURIComponent(it.text);a.textContent="Check live in Egypt on JustWatch ↗";n.append(a);d.append(n);tx.append(d)}
  if(k==="movies"){li.insertBefore(ph(it),li.querySelector(".tx"));const l=document.createElement("a");l.className="pdf";l.href="https://www.google.com/search?tbm=isch&q="+encodeURIComponent(it.text+" "+(it.sub||"").split(" ")[0]+" official poster");l.target="_blank";l.rel="noopener";l.textContent="Find poster ↗";tx.append(l)}
  if(k==="scripts"){if(it.pdf){const l=document.createElement("a");l.className="pdf";l.href=it.pdf;if(it.pdf.startsWith("data:"))l.onclick=e=>{e.preventDefault();const w=window.open("","_blank");fetch(it.pdf).then(r=>r.blob()).then(b=>{w.location=URL.createObjectURL(b)})};l.target="_blank";l.rel="noopener";l.textContent="Read PDF ↗";tx.append(l)}
   else{const b=el(`<button class="btn" style="margin-top:4px;padding:5px 10px">Attach PDF</button>`);b.onclick=()=>pick("application/pdf",async f=>{const u=await up(f);if(u){it.pdf=u;save();render()}});tx.append(b)}}
  li.querySelector("input").onchange=e=>{it.done=e.target.checked;save();render()};
  li.lastElementChild.onclick=function(){if(this.dataset.arm){S[k]=S[k].filter(x=>x!==it);save();render()}else{this.dataset.arm=1;this.textContent="Delete?";this.style.cssText="color:#ff7e4f;font-size:13px";setTimeout(()=>{if(this.isConnected){delete this.dataset.arm;this.textContent="✕";this.style.cssText=""}},3000)}};ul.append(li)});
 m.append(ul);drag(ul,S[k])}
function topics(){const m=$("#main");
 S.topics.forEach(t=>{const c=el(`<div class="card"><div class="top"><b></b><span class="pct"></span></div><input type="range" min="0" max="100" value="${t.pct}"><div class="bar"><i style="width:${t.pct}%"></i></div><div class="cl"></div><textarea rows="2" placeholder="How I understand it, what I learned…"></textarea></div>`);
  c.querySelector("b").textContent=t.name;const pc=c.querySelector(".pct");pc.textContent=t.pct+"%";
  const r=c.querySelector("input[type=range]");r.oninput=()=>{t.pct=+r.value;pc.textContent=t.pct+"%";c.querySelector(".bar i").style.width=t.pct+"%"};r.onchange=()=>{save();if(t.pct===100)render()};
  const cl=c.querySelector(".cl");t.checks.forEach(ch=>{const d=el(`<label class="chk ${ch.d?"done":""}"><input type="checkbox" ${ch.d?"checked":""}><span></span></label>`);d.querySelector("span").textContent=ch.t;d.querySelector("input").onchange=e=>{ch.d=e.target.checked;d.classList.toggle("done",ch.d);save()};cl.append(d)});
  const ta=c.querySelector("textarea");ta.value=t.notes;ta.oninput=()=>{t.notes=ta.value;save()};if(DI)c.append(mic(ta,1));c.append(org(ta,1));m.append(c)})}
function fin(){const m=$("#main");let n=0;
 S.topics.filter(t=>t.pct>=100).forEach(t=>{n++;const c=el(`<div class="card top"><b></b><span class="pct">Topic · 100%</span></div>`);c.querySelector("b").textContent="✓ "+t.name;m.append(c)});
 TABS.slice(1,8).forEach(([k,name])=>S[k].filter(i=>i.done).forEach(i=>{n++;const c=el(`<div class="card top"><span></span><span class="pct"></span></div>`);c.firstChild.textContent="✓ "+i.text;c.lastChild.textContent=name;m.append(c)}));
 if(!n)m.append(el(`<div class="empty">Finished things will show up here — topics at 100% and ticked items.</div>`))}
function render(){const nav=$("#nav");nav.innerHTML="";TABS.forEach(([k,n])=>{const b=document.createElement("button");b.textContent=n;b.className=S.tab===k?"on":"";b.onclick=()=>{S.tab=k;render()};nav.append(b)});
 $("#main").innerHTML="";S.tab==="topics"?topics():S.tab==="fin"?fin():list(S.tab);if(S.tab==="movies")autoCat();
 if(S.bg)$("#bgl").style.backgroundImage=`url("${S.bg}")`}
$("#bgb").onclick=()=>pick("image/*",async f=>{const u=await up(f);if(u){S.bg=u;save();render()}});
function merge(o){const d=mk();S={...d,...o};TABS.slice(1,8).forEach(([k])=>S[k]=S[k]||[]);render()}
render();idbGet().then(j=>{let o=j?JSON.parse(j):null;const sd=window.SEED;if(sd&&(!o||!(o.movies||[]).length))o=sd;else if(sd&&o){(o.movies||[]).forEach(m=>{const x=sd.movies.find(y=>y.text===m.text);if(x)for(const f of["cat","info","where","sub"])if(!m[f]&&x[f])m[f]=x[f]})}if(o)merge(o)}).catch(()=>{});
(async()=>{if(!window.claude?.use)return;
 try{assets=await claude.use("assets")}catch(e){}
 try{DI=await claude.use("dictation");if(DI){DI.onFinal(e=>{if(!TGT||!document.contains(TGT))return;let x=e.text;if(/^\s*(please\s+)?(organi[sz]e|rearrange)(\s+(it|this|that|my thoughts|my ideas))?\s*[.!?]*\s*$/i.test(x)||/^\s*(رتب|نظم|رتبها|نظمها|رتبلي|نظملي)(\s+(أفكاري|افكاري|كلامي))?\s*[.!؟?،]*\s*$/.test(x)){organize(TGT,TGT._org);return}if(!TGT.value)x=x.trimStart();TGT.value+=x;TGT.dispatchEvent(new Event("input"))});DI.onState(e=>document.querySelectorAll(".mic").forEach(b=>b.classList.toggle("on",e.state==="listening"&&!!TGT&&TGT._mic===b)));$("#lg").hidden=false;render()}}catch(e){}
 try{db=await claude.use("db");if(db){ref=db.doc("tracker/main");const s=await ref.get();if(s.exists&&s.data().json)merge(JSON.parse(s.data().json));else save()}}catch(e){ref=null}})();
