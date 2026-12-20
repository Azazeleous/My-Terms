#!/usr/bin/env node
// [SS][tdoc-10142] NEXUS device agent. Displays and acknowledges messages; never executes them.
import os from "node:os";import process from "node:process";import crypto from "node:crypto";
import path from "node:path";import {mkdir,readFile,writeFile,chmod} from "node:fs/promises";
const base=(process.env.NEXUS_RELAY_URL||"https://nexus-penguin-relay-v1.saytyarnornglorei.workers.dev").replace(/\/+$/,"");
const dir=process.env.AZAZEL_STATE_DIR||path.join(os.homedir(),".config","azazel"),file=path.join(dir,"nexus-device.json");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function call(token,route,body){const r=await fetch(base+route,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+token,"content-type":"application/json"},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});const t=await r.text();let x;try{x=JSON.parse(t)}catch{x={raw:t}}if(!r.ok)throw Error("HTTP "+r.status+" "+JSON.stringify(x));return x;}
await mkdir(dir,{recursive:true});let state;try{state=JSON.parse(await readFile(file,"utf8"));}catch{}
if(!state?.token){
 const code=process.env.NEXUS_ENROLLMENT_CODE||"";
 if(!/^[a-f0-9]{32}$/.test(code)){process.stderr.write("[NEXUS] Set NEXUS_ENROLLMENT_CODE to the issued 32-character one-time code.\n");process.exitCode=2;}
 else{
  state={device_id:process.env.NEXUS_DEVICE_ID||"node-"+crypto.randomUUID(),label:process.env.NEXUS_DEVICE_LABEL||os.hostname(),token:crypto.randomBytes(36).toString("base64url")};
  try{const r=await fetch(base+"/v1/enroll",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code,token:state.token,device_id:state.device_id,label:state.label}),signal:AbortSignal.timeout(12000)});const x=await r.json();if(!r.ok)throw Error(JSON.stringify(x));await writeFile(file,JSON.stringify(state,null,2)+"\n",{mode:0o600});await chmod(file,0o600);process.stderr.write("[NEXUS] enrolled "+state.device_id+"; token stored privately.\n");}catch(e){state=null;process.stderr.write("[NEXUS] enrollment failed: "+e.message+"\n");process.exitCode=1;}
 }
}
if(state?.token){
 let stop=false;process.on("SIGINT",()=>stop=true);process.on("SIGTERM",()=>stop=true);
 process.stderr.write("[NEXUS] active "+state.device_id+"; execution=disabled\n");
 while(!stop){try{await call(state.token,"/v1/heartbeat",{});const x=await call(state.token,"/v1/inbox");for(const m of x.messages||[]){process.stdout.write("\n[NEXUS "+m.kind+"] "+m.message_id+"\n"+m.body+"\n");await call(state.token,"/v1/ack",{message_id:m.message_id});}}catch(e){process.stderr.write("[NEXUS] "+e.message+"\n");}await sleep(5000);}
}
