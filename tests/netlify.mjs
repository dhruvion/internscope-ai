import test from 'node:test'
import assert from 'node:assert/strict'
import handle, {config} from '../netlify/functions/internscope.mjs'
import {readFileSync} from 'node:fs'
const call=(path,options)=>handle(new Request('https://example.org'+path,options))
const post=body=>call('/rank',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
test('Public reads expose the same synthetic seed and model evaluation',async()=>{
  assert.deepEqual(config.path.sort(),['/health','/rank','/roles','/stipends'])
  assert.deepEqual(await (await call('/health')).json(),{ok:true,roles:12})
  assert.deepEqual(await (await call('/roles')).json(),JSON.parse(readFileSync('sample.json','utf8')))
  const pay=await (await call('/stipends')).json()
  assert.equal(pay.synthetic,true)
  assert.equal(pay.n,11)
  assert.equal(pay.grouped_mae_inr,3507)
})
test('Netlify ranking agrees with the Python reference query',async()=>{
  const response=await post({text:'SQL APIs React JS',limit:1})
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.deepEqual(await response.json(),[{id:'example11',title:'Full Stack Intern',cosine:0.98156}])
  assert.deepEqual(await (await post({text:'zzxxxyyy'})).json(),[])
})
test('Reject wrong paths, request types and limits',async()=>{
  assert.equal((await call('/api/tracker')).status,404)
  assert.equal((await call('/rank')).status,405)
  assert.equal((await call('/rank',{method:'POST',body:'hi'})).status,415)
  for(const x of [null,{text:'x',limit:21},{text:'x'.repeat(40001)},{text:''}]){
    assert.equal((await post(x)).status,422)
  }
})
