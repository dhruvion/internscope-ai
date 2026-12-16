import {analyse} from './resume.js'
export const normal=s=>s.toLowerCase().replace(/machine learning/g,'ml').replace(/natural language processing/g,'nlp').replace(/artificial intelligence/g,'ai').replace(/scikit[ -]learn/g,'sklearn').replace(/javascript/g,'js').replace(/front[- ]end/g,'frontend').replace(/\b(classification|classifier)\b/g,'classify').replace(/[^a-z0-9+#]+/g,' ').trim()
const words=s=>new Set(normal(s).split(' ').filter(w=>w.length>1&&!/^(and|the|for|with|on|to|of|in|intern)$/.test(w)))
export const active=(jobs,today)=>jobs.filter(j=>j.paid&&!j.closed&&!j.unavailable&&(!j.deadline||j.deadline>=today))
export function unique(jobs){
 const seen=new Set()
 return jobs.filter(j=>{
 const k=[j.company,normal(j.title).replace(/^ml engineering intern$/,'ml intern'),j.city||'',j.mode,j.work||''].map(normal).join('|')
 if(seen.has(k))return false
 seen.add(k);return true
 })
}
export function rank(jobs,text){
 const docs=jobs.map(j=>words([j.title,...j.skills,j.work].join(' ')))
 const df=new Map()
 for(const d of docs)for(const t of d)df.set(t,(df.get(t)||0)+1)
 const q=[...words(text)].filter(t=>df.has(t))
 const weight=t=>(1+Math.log((1+docs.length)/(1+df.get(t))))**2
 const sum=a=>[...a].reduce((n,t)=>n+weight(t),0)
 const norm=Math.sqrt(sum(q))
 const foundSet=new Set(analyse(text,{skills:[...new Set(jobs.flatMap(j=>j.skills))]}).found)
 return jobs.map((j,i)=>{
 const found=j.skills.filter(s=>foundSet.has(s)),missing=j.skills.filter(s=>!foundSet.has(s))
 const similarity=sum(q.filter(t=>docs[i].has(t)))/(norm*Math.sqrt(sum(docs[i]))||1)
 const coverage=found.length/(j.skills.length||1)
 return {j,found,missing,similarity,coverage,score:Math.round(70*coverage+30*similarity)}
 }).sort((a,b)=>b.score-a.score)
}
export function risks(text,url=''){
 const flags=[]
 if(/(?:pay|send|deposit|transfer).{0,35}(?:fee|₹|inr|deposit)|(?:registration|training|application) fee (?:required|of|is mandatory)/i.test(text))flags.push('Payment request. Verify fees directly with the employer.')
 if(/(?:send|provide|share).{0,25}(?:otp|password|bank login)/i.test(text))flags.push('Request for sensitive credentials. Do not share them.')
 if(/guaranteed (?:income|selection|job)|earn .{0,24}per day/i.test(text))flags.push('Unverified earnings or selection promise.')
 try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||/(^|\.)(bit\.ly|tinyurl\.com|t\.co)$/.test(u.hostname))flags.push('Check the destination on the official careers page.')}
 catch{flags.push('No valid employer URL provided.')}
 return flags
}
export function estimate(job,all){
 const peers=all.filter(j=>j.company!==job.company&&j.pay?.length).map(j=>[j,j.skills.filter(s=>job.skills.includes(s)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,5)
 if(peers.length<3)return null
 return {n:peers.length,value:Math.round(peers.reduce((v,[j,w])=>v+w*(j.pay[0]+j.pay.at(-1))/2,0)/peers.reduce((v,[,w])=>v+w,0))}
}
