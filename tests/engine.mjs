import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { samples } from '../web/data.js'
import { active, rank, unique, risks, estimate } from '../web/engine.js'
import { readFile } from '../web/resume.js'
const rows=unique(samples)
test('alias duplicate and consistent API fixture',()=>{
 assert.equal(rows.length,12)
 assert.deepEqual(rows, JSON.parse(readFileSync('sample.json')))
 assert.equal(unique([...rows,{...rows[0],company:'Different'}]).length,13)
})
test('clear eligibility and availability boundaries',()=>{
 const j=rows[0]
 assert.deepEqual(active([j,{...j,paid:false},{...j,closed:true},{...j,unavailable:true},{...j,deadline:'2020-01-01'}],'2026-12-16'),[j])
})
test('ranking, aliases and gaps',()=>{
 const [first]=rank(rows,'Python Pandas sklearn SQL')
 assert.equal(first.j.id,'example0')
 assert.deepEqual(first.missing,[])
 assert.ok(rank(rows,'').every(r=>r.score===0))
 assert.ok(rank(rows,'HTML CSS JS React').every(r=>r.score>=0&&r.score<=100))
})
test('insufficient comparables trigger abstention',()=>{
 assert.equal(estimate(rows[0],rows.slice(0,3)),null)
 assert.ok(estimate(rows[0],rows).value>0)
})
test('warning checks are local',()=>{
 assert.equal(risks('Guaranteed selection. Pay a registration fee','http://example.org').length,3)
 assert.equal(risks('Paid internship','https://example.org').length,0)
})
test('file guard and TXT input',async()=>{
 await assert.rejects(readFile({size:6000000}))
 assert.equal(await readFile({name:'cv.txt',size:3,text:async()=>'SQL'}),'SQL')
})
test('public site has no catalog endpoint or document upload',()=>{
 for(const file of ['lab.js','engine.js','data.js','resume.js']){
  assert.doesNotMatch(readFileSync('web/'+file,'utf8'),/fetch\(|\/api\/|sendBeacon|XMLHttpRequest/)
 }
})
