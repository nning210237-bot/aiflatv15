import {uid,saveCase,getCase,listCaseIds,listTopicCaseIds,storageInfo} from "./_store.js";
import {fallbackCase} from "./_constants.js";
export default async function handler(req,res){
 try{
  if(req.method==="GET"){const topic=req.query.topic;const ids=topic?await listTopicCaseIds(topic):await listCaseIds();const cases=[];for(const id of ids){const c=await getCase(id);if(c)cases.push(c)}return res.status(200).json({ok:true,cases,storage:storageInfo()})}
  if(req.method==="POST"){const b=req.body||{};const topic=b.topic||"成人吞嚥評估";const level=b.level||"UGY";const mode=b.mode||"OSCE";const fb=fallbackCase(topic,level,mode);const c={id:b.id||uid("case"),title:b.title||fb.title,topic,level,mode,category:topic,caseContent:b.caseContent||fb.caseContent,roleSetting:b.roleSetting||fb.roleSetting,openingLine:b.openingLine||fb.openingLine,questions:Array.isArray(b.questions)&&b.questions.length?b.questions:fb.questions,rubric:b.rubric||fb.rubric,epaAnchor:b.epaAnchor||fb.epaAnchor,ilp:b.ilp||fb.ilp,aiDraft:b.aiDraft||"",createdAt:b.createdAt||Date.now(),updatedAt:Date.now()};await saveCase(c);return res.status(200).json({ok:true,case:c,storage:storageInfo()})}
  res.status(405).json({ok:false,error:"Method not allowed"})
 }catch(e){res.status(500).json({ok:false,error:e.message,storage:storageInfo()})}
}