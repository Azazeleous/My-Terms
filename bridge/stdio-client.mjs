#!/usr/bin/env node
// [SS][TDOC-10132] AZAZEL STDIN/STDOUT client — transport only; never executes received data.
import os from "node:os";
import process from "node:process";
import readline from "node:readline";
import { readFile, writeFile } from "node:fs/promises";

const args=process.argv.slice(2);
const getArg=(name)=>{const i=args.indexOf(name);return i>=0?args[i+1]:undefined;};
const base=(process.env.AZAZEL_RELAY_URL||getArg("--url")||"").replace(/\/+$/,"");
const token=process.env.AZAZEL_TOKEN||getArg("--token")||"";
const node=process.env.AZAZEL_NODE_ID||os.hostname();
const sendChannel=process.env.AZAZEL_SEND_CHANNEL||"stdin";
const receiveChannel=process.env.AZAZEL_RECEIVE_CHANNEL||"stdout";
const cursorFile=process.env.AZAZEL_CURSOR_FILE||os.homedir()+"/.azazel-stdio-"+node+"-"+receiveChannel+".cursor";

if(!base||!token||!["stdin","stdout"].includes(sendChannel)||!["stdin","stdout"].includes(receiveChannel)){
  process.stderr.write("Usage: AZAZEL_RELAY_URL=https://... AZAZEL_TOKEN=... node bridge/stdio-client.mjs [--url URL]\n");
  process.exitCode=2;
}else{
  const abort=new AbortController();
  let cursor=0;
  try{cursor=Number((await readFile(cursorFile,"utf8")).trim())||0;}catch{}
  const headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"};
  async function call(path,init={}){
    const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(12000)]);
    const response=await fetch(base+path,{...init,headers:{...headers,...init.headers},signal});
    if(!response.ok)throw new Error("HTTP "+response.status+" "+(await response.text()).slice(0,300));
    return response.json();
  }
  async function send(line){
    await call("/v1/"+sendChannel,{method:"POST",body:JSON.stringify({node,data:line,metadata:{transport:"stdio",version:"1.0"}})});
  }
  async function receive(){
    while(!abort.signal.aborted){
      try{
        const result=await call("/v1/"+receiveChannel+"?after="+cursor+"&limit=100");
        for(const event of result.events||[]){
          cursor=Math.max(cursor,Number(event.cursor)||cursor);
          if(event.node!==node)process.stdout.write(String(event.data)+"\n");
          await writeFile(cursorFile,String(cursor),"utf8");
        }
      }catch(error){
        if(!abort.signal.aborted)process.stderr.write("[AZAZEL-STDIO] "+error.message+"\n");
      }
      await new Promise(resolve=>setTimeout(resolve,1000));
    }
  }
  const input=readline.createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
  let sendQueue=Promise.resolve();
  input.on("line",line=>{sendQueue=sendQueue.then(()=>send(line)).catch(error=>process.stderr.write("[AZAZEL-STDIO] send: "+error.message+"\n"));});
  process.on("SIGINT",()=>{abort.abort();input.close();});
  process.stderr.write("[AZAZEL-STDIO] connected node="+node+" send="+sendChannel+" receive="+receiveChannel+" cursor="+cursor+"\n");
  receive();
}