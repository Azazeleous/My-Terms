#!/usr/bin/env node
// [SS][tdoc-10150] AZAZEL native host: PTY, independent browser windows, scoped storage and AI.
import {app,BrowserWindow,ipcMain,dialog,shell,session} from "electron";
import {createRequire} from "node:module";
import path from "node:path";
import os from "node:os";
import fs from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {askAI} from "./ai-provider.mjs";
const require=createRequire(import.meta.url),pty=require("node-pty");
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,"..");
if(process.env.AZAZEL_PORTABLE==="1")app.setPath("userData",path.join(ROOT,".azazel-userdata"));
let mainWindow,storageRoots=[ROOT],terminals=new Map();
const within=(p,r)=>p===r||p.startsWith(r+path.sep);
async function granted(p){const real=await fs.realpath(p);if(!storageRoots.some(r=>within(real,r)))throw new Error("Select or grant this storage directory first.");return real;}
function createMain(){mainWindow=new BrowserWindow({width:1500,height:940,minWidth:900,minHeight:600,backgroundColor:"#080b0e",title:"AZAZEL§ Terminal",webPreferences:{preload:path.join(HERE,"preload.mjs"),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});mainWindow.loadFile(path.join(ROOT,"hud/electron.html"));}
app.whenReady().then(async()=>{storageRoots.push(await fs.realpath(app.getPath("userData")));session.defaultSession.setPermissionRequestHandler((_wc,permission,cb)=>cb(false));createMain();app.on("activate",()=>{if(!BrowserWindow.getAllWindows().length)createMain();});});
app.on("before-quit",()=>{for(const p of terminals.values())try{p.kill();}catch{}});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit();});
ipcMain.handle("library:get",async()=>JSON.parse(await fs.readFile(path.join(ROOT,"library/registry.json"),"utf8")));
ipcMain.handle("host:identity",()=>({platform:process.platform,arch:process.arch,hostname:os.hostname(),home:os.homedir(),root:ROOT,portable:process.env.AZAZEL_PORTABLE==="1"}));
ipcMain.handle("terminal:start",event=>{const id=String(Date.now())+"-"+Math.random().toString(36).slice(2,8),bin=process.platform==="win32"?"powershell.exe":(process.env.SHELL||"/bin/bash");const shellArgs=process.platform==="win32"?["-NoLogo","-NoExit","-Command",". '"+path.join(ROOT,"profiles/azazel.ps1")+"'"]:["-l"];const child=pty.spawn(bin,shellArgs,{name:"xterm-256color",cols:120,rows:34,cwd:ROOT,env:{...process.env,TERM:"xterm-256color",AZAZEL_ROOT:ROOT}});terminals.set(id,child);child.onData(data=>{if(!event.sender.isDestroyed())event.sender.send("terminal:data",{id,data});});child.onExit(info=>{terminals.delete(id);if(!event.sender.isDestroyed())event.sender.send("terminal:exit",{id,...info});});return {id};});
ipcMain.on("terminal:input",(_e,x)=>terminals.get(x.id)?.write(String(x.data)));
ipcMain.on("terminal:resize",(_e,x)=>{const p=terminals.get(x.id);if(p)p.resize(Math.max(20,Math.min(400,x.cols|0)),Math.max(5,Math.min(120,x.rows|0)));});
ipcMain.on("terminal:stop",(_e,x)=>{terminals.get(x.id)?.kill();terminals.delete(x.id);});
ipcMain.handle("storage:grant",async()=>{const r=await dialog.showOpenDialog(mainWindow,{title:"Grant AZAZEL storage access",properties:["openDirectory","createDirectory","multiSelections"]});if(!r.canceled)for(const p of r.filePaths){const real=await fs.realpath(p);if(!storageRoots.includes(real))storageRoots.push(real);}return storageRoots;});
ipcMain.handle("storage:list",async(_e,x)=>{const dir=await granted(x.directory);return (await fs.readdir(dir,{withFileTypes:true})).map(v=>({name:v.name,directory:v.isDirectory(),file:v.isFile()}));});
ipcMain.handle("storage:read",async(_e,x)=>{const p=await granted(x.file),st=await fs.stat(p);if(!st.isFile())throw new Error("Select a regular file.");return fs.readFile(p,"utf8");});
ipcMain.handle("storage:write",async(_e,x)=>{const parent=await granted(path.dirname(path.resolve(x.file))),target=path.join(parent,path.basename(x.file));await fs.writeFile(target,String(x.data),{mode:0o600});return {written:target};});
ipcMain.handle("browser:open",async(_e,x)=>{const opened=[];for(const raw of (Array.isArray(x.urls)?x.urls:[]).slice(0,4)){const u=new URL(String(raw));if(!["http:","https:"].includes(u.protocol))throw new Error("Only HTTP and HTTPS URLs are supported.");const win=new BrowserWindow({width:1180,height:820,backgroundColor:"#090b0d",webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});win.webContents.setWindowOpenHandler(({url})=>{const child=new BrowserWindow({width:1180,height:820,backgroundColor:"#090b0d",webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true}});child.loadURL(url);return {action:"deny"};});await win.loadURL(u.href);opened.push(u.href);}return opened;});
ipcMain.handle("ai:ask",(_e,x)=>askAI({prompt:String(x.prompt||""),history:Array.isArray(x.history)?x.history:[]}));
ipcMain.handle("host:open-path",async(_e,x)=>shell.openPath(await granted(x.target)));

const relayUrls={gaia:"https://gaia-genesis-device-relay.saytyarnornglorei.workers.dev",nexus:"https://nexus-penguin-relay-v1.saytyarnornglorei.workers.dev",azazel:"https://azazel-stdio-relay.saytyarnornglorei.workers.dev"};
ipcMain.handle("relay:status",async()=>{const paths=[["gaia",relayUrls.gaia+"/health"],["nexus",relayUrls.nexus+"/v1/healthz"],["azazel",relayUrls.azazel+"/health"]];const out={};await Promise.all(paths.map(async([id,url])=>{try{const r=await fetch(url,{signal:AbortSignal.timeout(6500)});out[id]={reachable:r.ok,status:r.status,data:await r.json()};}catch(e){out[id]={reachable:false,error:e.message};}}));return out;});
ipcMain.handle("relay:azazel-send",async(_e,x)=>{const token=process.env.AZAZEL_TOKEN;if(!token)throw new Error("AZAZEL_TOKEN is not set in the host environment.");const channel=x.channel==="stdout"?"stdout":"stdin";const r=await fetch(relayUrls.azazel+"/v1/"+channel,{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({node:os.hostname(),data:String(x.data||""),metadata:{origin:"azazel-electron-hud"}}),signal:AbortSignal.timeout(12000)});const d=await r.json();if(!r.ok)throw new Error(d.error||"AZAZEL relay request failed");return d;});
ipcMain.handle("relay:nexus-reply",async(_e,x)=>{let token=process.env.NEXUS_DEVICE_TOKEN||"";if(!token){try{token=JSON.parse(await fs.readFile(path.join(os.homedir(),".config/azazel/nexus-device.json"),"utf8")).token||"";}catch{}}if(!token)throw new Error("NEXUS device is not enrolled on this host.");const r=await fetch(relayUrls.nexus+"/v1/reply",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({kind:"note",body:String(x.data||"")}),signal:AbortSignal.timeout(12000)});const d=await r.json();if(!r.ok)throw new Error(d.error||"NEXUS relay request failed");return d;});
