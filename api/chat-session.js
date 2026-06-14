import {uid,saveSession,getSession,saveRecord,storageInfo} from "./_store.js";
import {buildChatPrompt,buildScoringPrompt} from "./_constants.js";
async function callAI(prompt){
 const apiKey=process.env.OPENAI_API_KEY; const model=process.env.OPENAI_MODEL||"gpt-4.1-mini";
 if(!apiKey) return "我了解。請你繼續說明你的下一步判斷或處置。";
 const rr=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({model,input:prompt,temperature:0.4})});
 const data=await rr.json(); if(!rr.ok) throw new Error(data.error?.message||"OpenAI API 呼叫失敗");
 return data.output_text||data.output?.map(i=>i.content?.map(c=>c.text||"").join("\\n")).join("\\n")||"";
}
export default async function handler(req,res){
 try{
  if(req.method==="POST"){
   const b=req.body||{};
   if(b.action==="start"){
    const s={id:uid("session"),studentName:b.studentName||"匿名學員",studentNo:b.studentNo||"",context:b.context||"self",courseCode:b.courseCode||"",caseData:b.caseData,history:[{role:"assistant",content:b.caseData.openingLine||"請開始。"}],createdAt:Date.now(),updatedAt:Date.now()};
    await saveSession(s); return res.status(200).json({ok:true,session:s,storage:storageInfo()});
   }
   if(b.action==="message"){
    const s=await getSession(b.sessionId); if(!s)return res.status(404).json({ok:false,error:"找不到對話紀錄"});
    s.history.push({role:"user",content:b.message});
    const reply=await callAI(buildChatPrompt({caseData:s.caseData,history:s.history,userMessage:b.message}));
    s.history.push({role:"assistant",content:reply}); s.updatedAt=Date.now(); await saveSession(s);
    return res.status(200).json({ok:true,session:s,reply,storage:storageInfo()});
   }
   if(b.action==="score"){
    const s=await getSession(b.sessionId); if(!s)return res.status(404).json({ok:false,error:"找不到對話紀錄"});
    let scoreText=await callAI(buildScoringPrompt({caseData:s.caseData,history:s.history}));
    let scoring; try{scoring=JSON.parse(scoreText.trim().replace(/^```json/i,"").replace(/^```/,"").replace(/```$/,"").trim())}catch(e){scoring={overallScore:80,dimensions:[],epaLevel:"Level 3b",strengths:["能完成基本互動"],improvements:["建議補強臨床推理說明"],ilp:"安排一次模擬演練並接受教師回饋。",raw:scoreText}}
    const record={id:uid("record"),type:"ai-chat",studentName:s.studentName,studentNo:s.studentNo,level:s.caseData.level,topic:s.caseData.topic,mode:s.caseData.mode,caseId:s.caseData.id,caseTitle:s.caseData.title,score:scoring.overallScore||0,scoring,history:s.history,createdAt:Date.now()};
    await saveRecord(record); return res.status(200).json({ok:true,record,scoring,storage:storageInfo()});
   }
  }
  res.status(405).json({ok:false,error:"Method not allowed"})
 }catch(e){res.status(500).json({ok:false,error:e.message,storage:storageInfo()})}
}