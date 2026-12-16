import test from 'node:test'
import assert from 'node:assert/strict'
import {openings, applicationUrl} from '../web/openings.js'
import {application} from '../web/post.js'
import {samples} from '../web/data.js'
import {readFile} from '../web/resume.js'
import {rank} from '../web/engine.js'
const rows=openings('2026-12-16')
test('Uploaded web résumé retains direct application links after ranking',async()=>{
 const cv=await readFile({name:'sample.txt',size:45,text:async()=>'HTML CSS JavaScript React Git'})
 const ranked=rank(rows,cv)
 assert.equal(ranked.length,7)
 assert.equal(new Set(rows.map(j=>j.url)).size,7)
 assert.match(ranked[0].j.title,/Frontend|React/)
 for(const {j} of ranked){
  const link=new URL(applicationUrl(j,'2026-12-16'))
  assert.equal(link.origin,'https://akshoraailabs.com')
  assert.equal(link.href,j.url)
 }
})
test('Demo jobs, altered links and expired jobs have no application route',()=>{
 for(const j of samples)assert.equal(application(j),'')
 assert.equal(applicationUrl({...rows[0],url:'https://example.com'},'2026-12-16'),'')
 assert.equal(openings('2027-02-13').length,7)
 assert.equal(openings('2027-02-14').length,0)
 assert.equal(applicationUrl(rows[0],'2027-02-14'),'')
})
