import test from 'node:test'
import assert from 'node:assert/strict'
import {openings,applicationUrl,validate,refresh,indiaDate} from '../web/openings.js'
import feed from '../web/openings.json' with {type:'json'}
import {application} from '../web/post.js'
import {samples} from '../web/data.js'
import {readFile} from '../web/resume.js'
import {rank} from '../web/engine.js'
const today=indiaDate()
const job={id:'test-web',title:'Frontend Intern',company:'Test',url:'https://example.org/web',city:'India',mode:'Remote',skills:['HTML','React'],work:'Develop websites',criteria:'Students',term:'3 months',paid:true,pay:null,checked:today,deadline:null}
const mock=jobs=>async()=>({ok:true,json:async()=>({updated:today,jobs})})
test('Validate the published feed and exclude private fields',()=>{
 validate(feed,'9999-12-31')
 assert.deepEqual(Object.keys(feed).sort(),['jobs','updated'])
 for(const j of feed.jobs)assert.deepEqual(Object.keys(j).sort(),Object.keys(job).sort())
})
test('Updated results retain the right employer link after upload',async()=>{
 const second={...job,id:'test-data',company:'Other',skills:['SQL'],url:'https://example.org/data'}
 assert.ok(await refresh(mock([second,job])))
 const cv=await readFile({name:'sample.txt',size:45,text:async()=>'HTML CSS JavaScript React Git'})
 const rows=rank(openings(),cv)
 assert.equal(rows.length,2)
 assert.equal(rows[0].j.id,job.id)
 assert.equal(applicationUrl(rows[0].j),job.url)
 assert.equal(applicationUrl({...job,url:second.url}),'')
 for(const j of samples)assert.equal(application(j),'')
})
test('Reject duplicates and unsafe data without losing the saved list',async()=>{
 for(const bad of [[job,job],[{...job,paid:false}],[{...job,url:'javascript:alert(1)'}],[{...job,deadline:'2027-02-31'}]]){
  assert.equal(await refresh(mock(bad)),false)
 }
 assert.equal(await refresh(async()=>{throw Error()}),false)
 assert.equal(openings().length,2)
})
test('Deadline inclusive, stale undated jobs and confirmed removals disappear',async()=>{
 const later=n=>new Date(Date.parse(today)+n*86400000).toISOString().slice(0,10)
 await refresh(mock([{...job,deadline:today}]))
 assert.equal(openings().length,1)
 assert.equal(applicationUrl(job,later(1)),'')
 await refresh(mock([job]))
 assert.equal(openings(later(6)).length,1)
 assert.equal(openings(later(7)).length,0)
 await refresh(mock([]))
 assert.equal(applicationUrl(job),'')
})
