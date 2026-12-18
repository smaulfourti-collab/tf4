const express=require("express");
const path=require("path");
const app=express();
const PORT=Number(process.env.PORT||3000);
const OPENAI_API_KEY=process.env.OPENAI_API_KEY||"";
const TELEGRAM_BOT_TOKEN=process.env.TELEGRAM_BOT_TOKEN||"";
const OPENAI_MODEL=process.env.OPENAI_MODEL||"gpt-4.1-mini";
app.use(express.json({limit:"1mb"}));
app.use(express.static(path.join(__dirname)));
const instructions="You are ChatterDesk AI, an assistant for creator-business operations. Draft natural and respectful fan replies, improve scripts, suggest non-pushy upsells, and summarize conversations. Never fabricate personal experiences or pressure people. Keep answers practical and ready to copy.";
async function askAI(message){
 if(!OPENAI_API_KEY)throw new Error("OPENAI_API_KEY is missing in .env");
 const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:OPENAI_MODEL,instructions,input:message,max_output_tokens:700})});
 const d=await r.json();if(!r.ok)throw new Error(d.error?.message||"OpenAI API error "+r.status);
 const out=(d.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n").trim();
 if(!out)throw new Error("Empty AI response");return out;
}
app.get("/api/health",(_q,s)=>s.json({ok:true,openaiConfigured:!!OPENAI_API_KEY,telegramConfigured:!!TELEGRAM_BOT_TOKEN}));
app.post("/api/chat",async(q,s)=>{try{const m=String(q.body?.message||"").trim();if(!m||m.length>8000)return s.status(400).json({error:"Message must be 1–8,000 characters"});s.json({reply:await askAI(m)});}catch(e){console.error(e.message);s.status(503).json({error:e.message});}});
async function tg(method,body){const r=await fetch("https://api.telegram.org/bot"+TELEGRAM_BOT_TOKEN+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!d.ok)throw Error(d.description||"Telegram API error");return d.result;}
async function pollTelegram(){let offset=0;console.log("Telegram polling active");while(true){try{const updates=await tg("getUpdates",{offset,timeout:25,allowed_updates:["message"]});for(const u of updates){offset=u.update_id+1;const m=u.message;if(!m?.text||m.from?.is_bot)continue;try{const reply=await askAI(m.text);await tg("sendMessage",{chat_id:m.chat.id,text:reply.slice(0,4000)});}catch(e){console.error("Telegram reply:",e.message);}}}catch(e){console.error("Telegram polling:",e.message);await new Promise(r=>setTimeout(r,5000));}}}
app.listen(PORT,()=>{console.log("ChatterDesk at http://localhost:"+PORT);if(TELEGRAM_BOT_TOKEN)pollTelegram();else console.log("Telegram token missing; bot not started");});
