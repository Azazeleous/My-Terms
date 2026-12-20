import {Terminal} from "../node_modules/@xterm/xterm/lib/xterm.mjs";
import {FitAddon} from "../node_modules/@xterm/addon-fit/lib/addon-fit.mjs";
const el=id=>document.getElementById(id),term=new Terminal({cursorBlink:true,fontSize:13,theme:{background:"#080d10",foreground:"#dce6df",cursor:"#ec6d39"}}),fit=new FitAddon();term.loadAddon(fit);term.open(el("xterm"));
const host=await window.azazel.identity();el("host").textContent=host.platform.toUpperCase()+" / "+host.arch;
const session=await window.azazel.startTerminal();el("termstate").textContent="LIVE "+session.id;
window.azazel.onTerminalData(x=>{if(x.id===session.id)term.write(x.data);});window.azazel.onTerminalExit(x=>{if(x.id===session.id)term.writeln("\r\n[PTY EXIT] "+x.exitCode);});term.onData(x=>window.azazel.writeTerminal(session.id,x));
function fitTerm(){fit.fit();window.azazel.resizeTerminal(session.id,term.cols,term.rows);}window.addEventListener("resize",fitTerm);setTimeout(fitTerm,250);
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));el(b.dataset.tab).classList.add("active");if(b.dataset.tab==="terminal")setTimeout(fitTerm,60);}));
async function library(){const r=await fetch("../library/registry.json"),d=await r.json();el("modules").innerHTML=d.modules.map(m=>"<div class='module'><strong>"+m.name+"</strong><small>"+m.kind+" · "+m.status+" · "+(m.transport||"")+"</small></div>").join("");}
el("open4").onclick=async()=>{const urls=[1,2,3,4].map(i=>el("url"+i).value.trim()).filter(Boolean);try{const r=await window.azazel.openBrowser(urls);term.writeln("\r\n[BROWSER] Opened "+r.length+" independent BrowserWindow pages.");}catch(e){term.writeln("\r\n[BROWSER ERROR] "+e.message);}};
el("grant").onclick=async()=>{try{el("roots").textContent=(await window.azazel.grantStorage()).join("\n");}catch(e){el("roots").textContent=e.message;}};
el("sync").onclick=()=>{term.writeln("\r\nRun npm run sync in this terminal to pull and index the source repositories.");};
let history=[];
el("aiForm").onsubmit=async e=>{e.preventDefault();const prompt=el("aiPrompt").value.trim();if(!prompt)return;el("aiPrompt").value="";history.push({role:"user",text:prompt});el("aiLog").textContent+="\nYOU > "+prompt+"\nAZAZEL > requesting live provider…";try{const r=await window.azazel.askAI(prompt,history.slice(-12));history.push({role:"assistant",text:r.text});el("aiLog").textContent+="\nAZAZEL ["+r.provider+"/"+r.model+"] > "+r.text+"\n";}catch(err){el("aiLog").textContent+="\n[AI LINK] "+err.message+"\n";}};
await library();
async function relays(){try{const d=await window.azazel.relayStatus();el("relayCards").innerHTML=Object.entries(d).map(([k,v])=>"<div class='relay'><b>"+k.toUpperCase()+" RELAY</b><small>"+(v.reachable?"ONLINE":"OFFLINE")+" · HTTP "+(v.status||"—")+"</small><small>"+(v.data?.transport||v.data?.persistence||v.data?.service||v.error||"status endpoint")+"</small></div>").join("");}catch(e){el("relayCards").textContent=e.message;}}
el("sendAzazel").onclick=async()=>{try{const v=await window.azazel.sendAzazel("stdin",el("relayMessage").value);term.writeln("\\r\\n[AZAZEL RELAY] accepted cursor "+v.cursor);}catch(e){term.writeln("\\r\\n[AZAZEL RELAY] "+e.message);}};
el("sendNexus").onclick=async()=>{try{const v=await window.azazel.sendNexus(el("relayMessage").value);term.writeln("\\r\\n[NEXUS RELAY] "+(v.message_id||"accepted"));}catch(e){term.writeln("\\r\\n[NEXUS RELAY] "+e.message);}};
await relays();setInterval(relays,15000);
const c=el("field"),ctx=c.getContext("2d");let w=0,h=0,t=0,stars=[];
function reset(){w=c.width=innerWidth*devicePixelRatio;h=c.height=innerHeight*devicePixelRatio;stars=Array.from({length:Math.min(190,Math.floor(innerWidth/6))},()=>({x:Math.random()*w,y:Math.random()*h,z:Math.random()*2+.4,p:Math.random()*6.28}));}
window.addEventListener("resize",reset);reset();
function frame(){t+=.006;ctx.clearRect(0,0,w,h);const x=w*.52,y=h*.55;for(const s of stars){s.y-=s.z*.24;if(s.y<0)s.y=h;const a=.25+.55*(.5+.5*Math.sin(t*2+s.p));ctx.fillStyle="rgba(215,166,76,"+a+")";ctx.fillRect(s.x,s.y,s.z*devicePixelRatio,s.z*devicePixelRatio);if(Math.hypot(s.x-x,s.y-y)<Math.min(w,h)*.34){ctx.strokeStyle="rgba(91,190,190,.055)";ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(x+Math.sin(t+s.p)*w*.03,y+Math.cos(t+s.p)*h*.03);ctx.stroke();}}ctx.beginPath();ctx.arc(x,y,Math.min(w,h)*(.16+.012*Math.sin(t)),0,Math.PI*2);ctx.strokeStyle="rgba(220,111,54,.14)";ctx.stroke();requestAnimationFrame(frame);}frame();
