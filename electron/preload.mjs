// [SS][tdoc-10151] Narrow IPC bridge. Renderer receives no Node or filesystem globals.
import {contextBridge,ipcRenderer} from "electron";
contextBridge.exposeInMainWorld("azazel",{
 identity:()=>ipcRenderer.invoke("host:identity"),library:()=>ipcRenderer.invoke("library:get"),startTerminal:()=>ipcRenderer.invoke("terminal:start"),
 writeTerminal:(id,data)=>ipcRenderer.send("terminal:input",{id,data}),resizeTerminal:(id,cols,rows)=>ipcRenderer.send("terminal:resize",{id,cols,rows}),stopTerminal:id=>ipcRenderer.send("terminal:stop",{id}),
 onTerminalData:fn=>{const h=(_e,x)=>fn(x);ipcRenderer.on("terminal:data",h);return()=>ipcRenderer.removeListener("terminal:data",h);},
 onTerminalExit:fn=>{const h=(_e,x)=>fn(x);ipcRenderer.on("terminal:exit",h);return()=>ipcRenderer.removeListener("terminal:exit",h);},
 grantStorage:()=>ipcRenderer.invoke("storage:grant"),listStorage:directory=>ipcRenderer.invoke("storage:list",{directory}),readFile:file=>ipcRenderer.invoke("storage:read",{file}),writeFile:(file,data)=>ipcRenderer.invoke("storage:write",{file,data}),openPath:target=>ipcRenderer.invoke("host:open-path",{target}),
 openBrowser:urls=>ipcRenderer.invoke("browser:open",{urls}),relayStatus:()=>ipcRenderer.invoke("relay:status"),sendAzazel:(channel,data)=>ipcRenderer.invoke("relay:azazel-send",{channel,data}),sendNexus:data=>ipcRenderer.invoke("relay:nexus-reply",{data}),askAI:(prompt,history)=>ipcRenderer.invoke("ai:ask",{prompt,history})
});
