import {fallbackCase, buildCasePrompt} from "./_constants.js";
function cleanJson(text){return text.trim().replace(/^```json/i,"").replace(/^```/,"").replace(/```$/,"").trim()}
export default async function handler(req,res){
 if(req.method!=="POST") return res.status(405).json({ok:false,error:"Only POST"});
 const apiKey=process.env.OPENAI_API_KEY; const model=process.env.OPENAI_MODEL||"gpt-4.1-mini";
 const p=req.body||{}; const topic=p.topic||"成人吞嚥評估"; const level=p.level||"UGY"; const mode=p.mode||"OSCE";
 if(!apiKey){const c=fallbackCase(topic,level,mode);return res.status(200).json({ok:true,warning:"OPENAI_API_KEY 尚未設定，使用內建示範案例。",caseData:c,aiDraft:JSON.stringify(c,null,2)})}
 try{
  const prompt=buildCasePrompt(p);
  const rr=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({model,input:prompt,temperature:0.3})});
  const data=await rr.json(); if(!rr.ok)return res.status(rr.status).json({ok:false,error:data.error?.message||"OpenAI API 呼叫失敗"});
  let text=data.output_text||data.output?.map(i=>i.content?.map(c=>c.text||"").join("\n")).join("\n")||"";
  let obj; try{obj=JSON.parse(cleanJson(text))}catch(e){const m=text.match(/\{[\s\S]*\}/); obj=m?JSON.parse(m[0]):fallbackCase(topic,level,mode)}
  const fb=fallbackCase(topic,level,mode);
  const caseData={...fb,...obj,topic,level,mode,questions:Array.isArray(obj.questions)?obj.questions:fb.questions};
  res.status(200).json({ok:true,caseData,aiDraft:JSON.stringify(caseData,null,2)});
 }catch(e){res.status(500).json({ok:false,error:e.message})}
}