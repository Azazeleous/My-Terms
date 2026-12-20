// [SS][tdoc-10152] Live OpenAI Responses or Gemini API. Keys remain in host environment.
export async function askAI({prompt,history=[]}){
 if(!prompt.trim())throw new Error("Enter a prompt.");
 const provider=(process.env.AZAZEL_AI_PROVIDER||"openai").toLowerCase();
 if(provider==="openai"){
  const key=process.env.OPENAI_API_KEY;if(!key)throw new Error("Set OPENAI_API_KEY in the host environment.");
  const model=process.env.OPENAI_MODEL||"gpt-4.1-mini";
  const input=history.slice(-12).map(x=>({role:x.role,content:[{type:"input_text",text:x.text}]}));
  input.push({role:"user",content:[{type:"input_text",text:prompt}]});
  const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{authorization:"Bearer "+key,"content-type":"application/json"},body:JSON.stringify({model,input}),signal:AbortSignal.timeout(90000)});
  const d=await r.json();if(!r.ok)throw new Error(d.error?.message||"OpenAI request failed");
  return {provider,model,text:d.output?.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n")||d.output_text||""};
 }
 if(provider==="gemini"){
  const key=process.env.GEMINI_API_KEY;if(!key)throw new Error("Set GEMINI_API_KEY in the host environment.");
  const model=process.env.GEMINI_MODEL||"gemini-2.5-flash";
  const contents=history.slice(-12).map(x=>({role:x.role==="assistant"?"model":"user",parts:[{text:x.text}]}));contents.push({role:"user",parts:[{text:prompt}]});
  const url="https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(key);
  const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents}),signal:AbortSignal.timeout(90000)});
  const d=await r.json();if(!r.ok)throw new Error(d.error?.message||"Gemini request failed");
  return {provider,model,text:(d.candidates?.[0]?.content?.parts||[]).map(x=>x.text||"").join("\n")};
 }
 throw new Error("AZAZEL_AI_PROVIDER must be openai or gemini.");
}
