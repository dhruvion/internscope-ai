import {active} from './engine.js'
import seed from './openings.json' with {type:'json'}
export const directory='https://akshoraailabs.com/careers/internships'
export const indiaDate=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const source='https://raw.githubusercontent.com/dhruvion/internscope-ai/main/web/openings.json'
const key='internscope-public-v1'
const date=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
const field=s=>typeof s==='string'&&s.trim()&&s.length<=800
export function validate(feed,today=indiaDate()){
 if(!date(feed?.updated)||feed.updated>today||!Array.isArray(feed.jobs)||feed.jobs.length>1000)throw Error('Invalid feed')
 const ids=new Set(),links=new Set()
 for(const j of feed.jobs){
  const u=new URL(j.url)
  if(!/^[a-z0-9-]{1,100}$/.test(j.id)||typeof j.id!=='string'||ids.has(j.id)||
    u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||
    /[\s"'<>\\]/.test(j.url)||links.has(u.origin+u.pathname+u.search)||
    !date(j.checked)||j.checked>feed.updated||!(j.deadline===null||date(j.deadline))||
    j.paid!==true||!(j.pay===null||(Array.isArray(j.pay)&&j.pay.length===2&&j.pay.every(x=>Number.isSafeInteger(x)&&x>0)&&j.pay[1]>=j.pay[0]))||
    ![j.title,j.company,j.city,j.mode,j.term,j.work,j.criteria].every(field)||
    !Array.isArray(j.skills)||!j.skills.length||j.skills.length>30||!j.skills.every(field))throw Error('Invalid listing')
  ids.add(j.id);links.add(u.origin+u.pathname+u.search)
 }
 return feed
}
let feed=validate(seed,'9999-12-31')
let status='Saved copy'
try{
 const cached=validate(JSON.parse(localStorage.getItem(key)))
 if(cached.updated>=feed.updated)feed=cached
}catch{}
export function summary(){
 const count=new Set(openings().map(j=>j.company)).size
 return count+' employer'+(count===1?'':'s')+' · '+status+' · Updated '+feed.updated+' IST. Apply directly on the employer’s site.'
}
export async function refresh(request=fetch){
 try{
  const r=await request(source,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error()
  const latest=validate(await r.json())
  if(latest.updated<feed.updated)throw Error()
  feed=latest
  status='Daily listings'
  try{localStorage.setItem(key,JSON.stringify(feed))}catch{}
  return true
 }catch{status='Refresh unavailable, showing saved copy';return false}
}
export function openings(day=indiaDate()){
 return active(feed.jobs,day).filter(j=>j.checked<=day&&Date.parse(day)-Date.parse(j.checked)<7*86400000)
}
export function applicationUrl(job,day=indiaDate()){
 return openings(day).find(row=>row.id===job.id&&row.url===job.url)?.url||''
}
