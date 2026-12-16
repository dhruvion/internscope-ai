// Public experiment with fictional data only. The résumé UI never calls this API.
import {samples} from '../../web/data.js'
import {unique} from '../../web/engine.js'
import {retrieve, pay} from '../../web/semantic.js'

const jobs = unique(samples)
const titles = new Map(jobs.map(j => [j.id,j.title]))
const reads = new Map([
  ['/health', {ok: true, roles: jobs.length}],
  ['/roles', jobs],
  ['/stipends', pay]
])
export const config = {path: ['/health','/roles','/stipends','/rank']}

function reply(data, status=200, extra={}) {
  return Response.json(data, {status, headers: {'Cache-Control':'no-store', ...extra}})
}

export default async function handle(request) {
  const path = new URL(request.url).pathname
  if (!config.path.includes(path)) return reply({error:'Unknown path'},404)
  const method = path === '/rank' ? 'POST' : 'GET'
  if (request.method !== method) return reply({error:'Method not allowed'},405,{Allow:method})
  if (reads.has(path)) return reply(reads.get(path))
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return reply({error:'Expected JSON'},415)
  if (Number(request.headers.get('content-length')) > 250000)
    return reply({error:'Request too large'},413)
  let body
  try {
    const raw=await request.text()
    if (raw.length > 250000) return reply({error:'Request too large'},413)
    body=JSON.parse(raw)
  } catch {
    return reply({error:'Invalid JSON'},400)
  }
  if (typeof body?.text !== 'string' || !body.text.length || body.text.length > 40000)
    return reply({error:'Provide 1 to 40000 characters'},422)
  const {text,limit=3}=body
  if (!Number.isInteger(limit) || limit < 1 || limit > 20)
    return reply({error:'Limit must be an integer between 1 and 20'},422)
  return reply(retrieve(text).slice(0,limit).map(({id,cosine})=>({
    id,title:titles.get(id),cosine:Number(cosine.toFixed(5))
  })))
}
