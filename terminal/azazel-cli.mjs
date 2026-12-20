#!/usr/bin/env node
// [SS][tdoc-10164] AZAZEL shell command router for relay, AI, library and sentinel actions.
import os from "node:os";
import fs from "node:fs/promises";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {askAI} from "../electron/ai-provider.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const [command,...args]=process.argv.slice(2),text=args.join(" ");
const urls={gaia:"https://gaia-genesis-device-relay.saytyarnornglorei.workers.dev",nexus:"https://nexus-penguin-relay-v1.saytyarnornglorei.workers.dev",azazel:"https://azazel-stdio-relay.saytyarnornglorei.workers.dev"};
async function req(url,init){const r=await fetch(url,{...init,signal:AbortSignal.timeout(12000)});const d=await r.json();if(!r.ok)throw new Error(d.error||"HTTP "+r.status);return d;}
async function main(){
 if(!command||command==="help")return console.log("AZAZEL§ COMMANDS\nstatus | library | polyglot | sync | sentinel\nazazel <message> | nexus <message> | gaia <JSON-RPC>\nai <prompt>\nLocal terminal commands remain available in the native PTY.");
 if(command==="status"){const checks=await Promise.all(Object.entries(urls).map(async([k,u])=>{try{return [k,await req(u+(k==="nexus"?"/v1/healthz":"/health"))];}catch(e){return [k,{ok:false,error:e.message}];}}));for(const x of checks)console.log(x[0].toUpperCase(),JSON.stringify(x[1]));return;}
 if(command==="library"){const d=JSON.parse(await fs.readFile(path.join(root,"library/registry.json"),"utf8"));for(const m of d.modules)console.log(m.id.padEnd(28),m.status,m.name);return;}
 if(command==="polyglot"){for(const [n,b,a] of [["node","node",["--version"]],["bash","bash",["--version"]],["python","python3",["--version"]],["php","php",["--version"]],["clang","clang",["--version"]],["rust","rustc",["--version"]],["go","go",["version"]]]){const r=spawnSync(b,a,{encoding:"utf8",timeout:2500});console.log(n,(!r.error&&r.status===0)?(r.stdout||r.stderr).split("\n")[0]:"not installed");}return;}
 if(command==="sync"){const r=spawnSync("bash",[path.join(root,"scripts/sync-sources.sh")],{stdio:"inherit",env:process.env});process.exitCode=r.status||0;return;}
 if(command==="sentinel"){const r=spawnSync("bash",[path.join(root,"scripts/sentinel.sh")],{stdio:"inherit",env:process.env});process.exitCode=r.status||0;return;}
 if(command==="azazel"){if(!process.env.AZAZEL_TOKEN)throw new Error("Set AZAZEL_TOKEN.");console.log(JSON.stringify(await req(urls.azazel+"/v1/stdin",{method:"POST",headers:{authorization:"Bearer "+process.env.AZAZEL_TOKEN,"content-type":"application/json"},body:JSON.stringify({node:os.hostname(),data:text,metadata:{origin:"azazel-cli"}})})));return;}
 if(command==="nexus"){let token=process.env.NEXUS_DEVICE_TOKEN||"";if(!token){try{token=JSON.parse(await fs.readFile(path.join(os.homedir(),".config/azazel/nexus-device.json"),"utf8")).token||"";}catch{}}if(!token)throw new Error("Enroll this node with bridge/nexus-device-agent.mjs first.");console.log(JSON.stringify(await req(urls.nexus+"/v1/reply",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({kind:"note",body:text})})));return;}
 if(command==="gaia"){if(!process.env.GAIA_CHATGPT_TOKEN)throw new Error("Set GAIA_CHATGPT_TOKEN.");const payload=JSON.parse(text);console.log(JSON.stringify(await req(urls.gaia+"/mcp",{method:"POST",headers:{authorization:"Bearer "+process.env.GAIA_CHATGPT_TOKEN,"content-type":"application/json","accept":"application/json, text/event-stream"},body:JSON.stringify(payload)})));return;}
 if(command==="ai"){const r=await askAI({prompt:text});console.log(r.text);return;}
 throw new Error("Unknown command. Run azazel help.");
}
main().catch(e=>{console.error("[AZAZEL§]",e.message);process.exitCode=1;});
