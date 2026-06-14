import { Redis } from "@upstash/redis";

const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const hasRedis = Boolean(redisUrl && redisToken);
const redis = hasRedis ? new Redis({ url: redisUrl, token: redisToken }) : null;

const memory = globalThis.__teachflowV15Memory || new Map();
globalThis.__teachflowV15Memory = memory;

export function storageInfo(){
  return {using:hasRedis?"Upstash Redis":"temporary memory fallback",hasRedis,hasUrl:Boolean(redisUrl),hasToken:Boolean(redisToken)}
}
export async function getValue(key,fallback){if(redis){const v=await redis.get(key);return v??fallback} return memory.has(key)?memory.get(key):fallback}
export async function setValue(key,value){if(redis){await redis.set(key,value);return} memory.set(key,value)}
export async function getList(key){const x=await getValue(key,[]);return Array.isArray(x)?x:[]}
export async function saveId(listKey,id){const list=await getList(listKey);if(!list.includes(id)){list.unshift(id);await setValue(listKey,list)}}
export function uid(prefix="id"){return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,9)}`}
export function makeCode(prefix="ST"){return `${prefix}${Math.floor(1000+Math.random()*9000)}`}

export async function saveCase(c){await setValue(`tf15:case:${c.id}`,c);await saveId("tf15:case_ids",c.id);await saveId(`tf15:topic:${c.topic}:case_ids`,c.id)}
export async function getCase(id){return await getValue(`tf15:case:${id}`,null)}
export async function listCaseIds(){return await getList("tf15:case_ids")}
export async function listTopicCaseIds(topic){return await getList(`tf15:topic:${topic}:case_ids`)}

export async function saveRecord(r){await setValue(`tf15:record:${r.id}`,r);await saveId("tf15:record_ids",r.id)}
export async function getRecord(id){return await getValue(`tf15:record:${id}`,null)}
export async function listRecordIds(){return await getList("tf15:record_ids")}

export async function saveCourse(c){await setValue(`tf15:course:${c.code}`,c);await saveId("tf15:course_codes",c.code)}
export async function getCourse(code){return await getValue(`tf15:course:${code}`,null)}
export async function listCourseCodes(){return await getList("tf15:course_codes")}
export async function getStudents(code){const s=await getValue(`tf15:students:${code}`,[]);return Array.isArray(s)?s:[]}
export async function saveStudents(code,students){await setValue(`tf15:students:${code}`,students)}
export async function getAnswers(code){const a=await getValue(`tf15:answers:${code}`,{});return a&&typeof a==="object"?a:{}}
export async function saveAnswers(code,answers){await setValue(`tf15:answers:${code}`,answers)}

export async function saveSession(s){await setValue(`tf15:session:${s.id}`,s);await saveId("tf15:session_ids",s.id)}
export async function getSession(id){return await getValue(`tf15:session:${id}`,null)}
export async function listSessionIds(){return await getList("tf15:session_ids")}