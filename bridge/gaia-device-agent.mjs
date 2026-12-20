#!/usr/bin/env node
// [SS][tdoc-10141] GAIA device bridge. No shell, eval, or arbitrary process execution.
import os from "node:os";
import process from "node:process";
import WebSocket from "ws";
const relay=(process.env.GAIA_RELAY_URL||"https://gaia-genesis-device-relay.saytyarnornglorei.workers.dev").replace(/\/+$/,"");
const token=process.env.GAIA_DEVICE_TOKEN||"";
const upstream=process.env.GAIA_MCP_UPSTREAM||"http://127.0.0.1:3000/mcp";
const node=process.env.GAIA_NODE_ID||os.hostname();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
if(!token){process.stderr.write("[GAIA] Set GAIA_DEVICE_TOKEN.\n");process.exitCode=2;}
else{
 let stop=false,delay=1000;process.on("SIGINT",()=>stop=true);process.on("SIGTERM",()=>stop=true);
 while(!stop){
  try{
   const u=new URL("/device",relay);u.protocol=u.protocol==="https:"?"wss:":"ws:";
   const ws=new WebSocket(u,{headers:{Authorization:"Bearer "+token}});
   await new Promise(resolve=>{
    ws.on("open",()=>{delay=1000;process.stderr.write("[GAIA] connected "+node+" -> "+upstream+"\n");});
    ws.on("message",async raw=>{
     let m;try{m=JSON.parse(String(raw));}catch{return;}
     if(m.type!=="request"||typeof m.id!=="string"||typeof m.body!=="string")return;
     try{
      const h={"content-type":"application/json","accept":"application/json, text/event-stream"};
      for(const k of ["content-type","accept","mcp-protocol-version","mcp-session-id"])if(m.headers&&m.headers[k])h[k]=m.headers[k];
      const r=await fetch(upstream,{method:"POST",headers:h,body:m.body,signal:AbortSignal.timeout(110000)});
      ws.send(JSON.stringify({type:"response",id:m.id,status:r.status,headers:{"content-type":r.headers.get("content-type")||"application/json"},body:await r.text()}));
     }catch(e){try{ws.send(JSON.stringify({type:"response",id:m.id,status:502,headers:{"content-type":"application/json"},body:JSON.stringify({error:"local_mcp_upstream_failed",detail:e.message})}));}catch{}}
    });
    ws.on("close",resolve);ws.on("error",e=>{process.stderr.write("[GAIA] "+e.message+"\n");resolve();});
   });
  }catch(e){process.stderr.write("[GAIA] "+e.message+"\n");}
  if(!stop){await sleep(delay);delay=Math.min(delay*2,30000);}
 }
 process.stderr.write("[GAIA] stopped.\n");
}