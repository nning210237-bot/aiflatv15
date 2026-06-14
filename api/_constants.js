export const TOPICS=["成人嗓音評估","成人嗓音治療","兒童構音評估","兒童構音治療","兒童語言評估","兒童語言治療","成人語言評估","成人語言治療","成人言語評估","成人言語治療","成人吞嚥評估","成人吞嚥治療","兒童吞嚥評估","兒童吞嚥治療"];
export const LEVELS=["UGY","PGY"];
export const MODES=["知識測驗筆試","OSCE","DOPS","CbD","Mini-CEX","ad-hoc EPA","AI病人對話"];

export function fallbackCase(topic="成人吞嚥評估",level="UGY",mode="OSCE"){
 return {
  title:`${topic}｜${level}｜${mode}示範案例`,
  topic, level, mode,
  caseContent:`這是一個${level}程度的「${topic}」${mode}示範案例。學員需根據情境進行臨床判斷、溝通或處置規劃。`,
  roleSetting:`AI扮演標準化病人、家屬或考官。情緒設定：焦慮但可合作。`,
  openingLine:"我最近狀況有點困擾，不太確定該怎麼辦，可以請你幫我看看嗎？",
  questions:[
   {stem:`【${topic}】面對個案資料不足時，下一步最合適的做法是？`,options:["直接給出診斷與治療建議","補充關鍵病史、觀察與標準化評估資料","只依家屬描述決定介入方向","先安排治療，不需要評估"],answer:1,explanation:"臨床訓練應先完成足夠資料蒐集，再進行判斷與介入規劃。"},
   {stem:`【${mode}】互動中最重要的能力是？`,options:["只背誦課本內容","整合病史、觀察、臨床推理與溝通","避免回應病人情緒","直接結束會談"],answer:1,explanation:"OSCE/Mini-CEX/CbD/DOPS等評核重點在能力表現，而不只是知識背誦。"}
  ],
  rubric:`${mode}評核規準：資料蒐集、臨床推理、技能執行、溝通表達、專業態度、反思與安全意識。`,
  epaAnchor:"Level 1 觀察、Level 2 共同操作、Level 3 間接監督、Level 4 可獨立執行、Level 5 可教學。",
  ilp:"若表現不足，建議建立短期ILP：補強臨床資料蒐集、練習口頭報告、模擬互動並接受教師回饋。"
 };
}

export function buildCasePrompt({topic,level,mode,caseContent,teacherNeed}){
 return `
你是一位資深語言治療臨床教師與醫事教育專家，熟悉 CBME、EPAs、OSCE、DOPS、CbD、Mini-CEX、ad-hoc EPA、形成性回饋與 ILP。

請針對以下設定生成「可存入平台案例庫」的AI互動訓練案例。

主題：${topic}
學員程度：${level}
訓練/評核模式：${mode}
教師需求：${teacherNeed||"無"}
教師提供案例：${caseContent||"請由AI自行生成符合主題的案例"}

請只輸出有效 JSON，不要 markdown。格式：
{
  "title": "案例名稱",
  "caseContent": "完整臨床案例內容",
  "roleSetting": "AI角色設定，包含病人/家屬/考官角色與情緒狀態",
  "openingLine": "AI角色開場白",
  "questions": [
    {"stem":"題幹","options":["A","B","C","D"],"answer":0,"explanation":"解析"}
  ],
  "rubric": "依${mode}設計的評分規準",
  "epaAnchor": "EPA授權判斷標準",
  "ilp": "ILP建議"
}
規則：
1. questions 至少2題，最多5題。
2. 題目需與案例一致。
3. 若是OSCE/Mini-CEX：強調病史詢問、溝通、臨床判斷。
4. 若是DOPS：強調操作流程、檢核點、安全。
5. 若是CbD：強調個案報告、臨床推理、治療計畫。
6. 若是ad-hoc EPA：強調可否獨立執行與授權等級。
`;
}

export function buildChatPrompt({caseData,history,userMessage}){
 const h=(history||[]).map(m=>`${m.role==="user"?"學員":"AI"}：${m.content}`).join("\n");
 return `
你正在進行 TeachFlow AI 的臨床互動模擬。

【模式】${caseData.mode}
【主題】${caseData.topic}
【程度】${caseData.level}
【案例】${caseData.caseContent}
【AI角色設定】${caseData.roleSetting}
【評分規準】${caseData.rubric}

對話紀錄：
${h}

學員最新輸入：
${userMessage}

請依模式回應：
- OSCE/Mini-CEX：扮演病人或家屬，回應學員，必要時透露線索。
- CbD：扮演考官，追問臨床推理與治療計畫。
- DOPS：扮演考官，確認操作步驟並提醒下一步。
- ad-hoc EPA：扮演教師，追問是否能獨立執行的證據。
請保持臨床真實感，不要直接公布完整答案。回應100字內。
`;
}

export function buildScoringPrompt({caseData,history}){
 const h=(history||[]).map(m=>`${m.role==="user"?"學員":"AI"}：${m.content}`).join("\n");
 return `
你是一位語言治療臨床教師，請根據以下互動紀錄進行${caseData.mode}評核。

案例：${caseData.caseContent}
評分規準：${caseData.rubric}
EPA標準：${caseData.epaAnchor}

互動紀錄：
${h}

請輸出繁體中文 JSON：
{
 "overallScore": 0-100,
 "dimensions": [
  {"name":"資料蒐集","score":0-100,"comment":"..."},
  {"name":"臨床推理","score":0-100,"comment":"..."},
  {"name":"溝通技巧","score":0-100,"comment":"..."},
  {"name":"專業態度","score":0-100,"comment":"..."}
 ],
 "epaLevel":"Level 1/2a/2b/3a/3b/3c/4/5",
 "strengths":["..."],
 "improvements":["..."],
 "ilp":"..."
}
只輸出JSON。
`;
}