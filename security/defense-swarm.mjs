#!/usr/bin/env node
// [SS][tdoc-10163] Defensive swarm: parallel local inventory, source integrity and relay health.
import os from "node:os";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {spawn} from "node:child_process";
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),"..");
const endpoints=[
 ["GAIA","https://gaia-genesis-device-relay.saytyarnornglorei.workers.dev/health"],
 ["NEXUS","https://nexus-penguin-relay-v1.saytyarnornglorei.workers.dev/v1/healthz"],
 ["AZAZEL","https://azazel-stdio-relay.saytyarnornglorei.workers.dev/health"]
];
async function relayAgent([name,url]){try{const r=await fetch(url,{signal:AbortSignal.timeout(7000)});return {agent:"relay-"+name.toLowerCase(),ok:r.ok,status:r.status,detail:await r.json()};}catch(e){return {agent:"relay-"+name.toLowerCase(),ok:false,error:e.message};}}
async function hostAgent(){return {agent:"host-inventory",ok:true,platform:process.platform,arch:process.arch,hostname:os.hostname(),cpus:os.cpus().length,freemem:os.freemem(),totalmem:os.totalmem()};}
async function sourceAgent(){const manifest=JSON.parse(await fs.readFile(path.join(root,"library/source-manifest.json"),"utf8"));const rows=[];for(const s of manifest.sources){const p=path.join(root,"vendor",s.repo.split("/").pop(),".git");try{await fs.access(p);rows.push({repo:s.repo,pulled:true});}catch{rows.push({repo:s.repo,pulled:false});}}const digest=crypto.createHash("sha256").update(JSON.stringify(rows)).digest("hex");return {agent:"source-sentinel",ok:true,digest,rows};}
async function networkAgent(){const raw=process.env.AZAZEL_ALLOWED_CIDRS||"";if(!raw)return {agent:"network-inventory",ok:true,skipped:true,reason:"AZAZEL_ALLOWED_CIDRS not configured"};if(process.env.AZAZEL_ALLOW_NETWORK_SCAN!=="1")return {agent:"network-inventory",ok:true,skipped:true,reason:"Set AZAZEL_ALLOW_NETWORK_SCAN=1 to authorize discovery"};const cidrs=raw.split(",").map(x=>x.trim()).filter(Boolean);if(cidrs.length>16)throw new Error("Maximum 16 authorized CIDR entries");const args=["-sn","-T2","--max-rate","50",...cidrs];return await new Promise(resolve=>{const p=spawn("nmap",args,{stdio:["ignore","pipe","pipe"]});let out="",err="";p.stdout.on("data",x=>out+=x);p.stderr.on("data",x=>err+=x);p.on("error",e=>resolve({agent:"network-inventory",ok:false,error:e.message}));p.on("close",code=>resolve({agent:"network-inventory",ok:code===0,exitCode:code,output:out.slice(0,12000),error:err.slice(0,2000)}));});}
const agents=[hostAgent(),sourceAgent(),...endpoints.map(relayAgent)];
if(process.env.AZAZEL_ALLOWED_CIDRS)agents.push(networkAgent());
const results=await Promise.allSettled(agents);let failed=false;
for(const x of results){const r=x.status==="fulfilled"?x.value:{agent:"agent",ok:false,error:String(x.reason)};if(r.ok===false)failed=true;process.stdout.write(JSON.stringify(r)+"\n");}
process.exitCode=failed?1:0;
