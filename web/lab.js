import {openings,directory,refresh,summary} from './openings.js'
import {application,setupPosts} from './post.js'
import {samples} from './data.js'
const examples=unique(samples)
import {recruiter} from './recruiter.js'
import {active,unique,rank,risks,estimate} from './engine.js'
import {analyse,readFile} from './resume.js'
const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const profiles=['B.Tech in Computer Science, 2028\nBuilt a machine learning classifier using Python, Pandas and Scikit-learn. Tested it on 200 support requests. Used NumPy for analysis.','Built a responsive frontend using React, JavaScript, HTML and CSS. Checked 12 layouts with Git version control.','Designed a prototype using Figma. Conducted research and interviews with 10 students. Practiced prototyping.','']
const money=v=>'₹'+Math.round(v).toLocaleString('en-IN')
const pct=n=>Math.round(100*n)+'%'
const count=values=>{let m=new Map;for(const v of values)m.set(v,1+(m.get(v)||0));return [...m].sort((a,b)=>b[1]-a[1])}
const bars=(title,rows)=>`<section class="box"><h2>${title}</h2>${rows.slice(0,8).map(([s,v])=>`<div class="row"><span>${esc(s)}</span><b>${v}</b></div><div class="bar"><div style="width:${pct(v/(Math.max(...rows.map(x=>x[1]))||1))}"></div></div>`).join('')||'No data yet'}</section>`
let jobs=[],ledger,dupes=0,tab='matches',filter='All modes',text='',ranked=[],saved={}
const result=$('#results'),note=s=>$('#notice').textContent=s
try{saved=JSON.parse(localStorage.getItem('lab-stages')||'{}')||{}}catch{}
function updateRanking(){
 jobs=tab==='demo'||tab==='market'||tab==='recruiter'?examples:openings()
 dupes=tab==='market'?samples.length-examples.length:0
 ranked=rank(jobs,text)
 if(tab==='saved')ranked.push(...rank(examples,text))
}
function compute(){
 text=$('#cv').value.trim()
 updateRanking()
 const a=analyse(text,{skills:[...new Set(jobs.flatMap(j=>j.skills))]})
 const education=text.split('\n').find(s=>/b\.?tech|college|university|bachelor|degree/i.test(s))
 const experience=text.split('\n').find(s=>/intern(ship)?\b|experience|worked at/i.test(s))
 $('#summary').innerHTML=text?`<b>${a.found.length} skills mentioned</b> · ${a.project.length} project signals${education?'<br>Education · '+esc(education.slice(0,75)):''}${experience?'<br>Experience · '+esc(experience.slice(0,75)):''}`:'Enter a résumé or choose a sample profile.'
 draw()
}
function card({j,score,found,missing,coverage,similarity}){
 const check=j.restricted||j.degreeFit==='no'||j.semesterFit==='no'
 const amount=j.pay?[...new Set(j.pay)].map(money).join('–')+'/mo':'Paid · amount unknown'
 
 const stages=['Untracked','Saved','Applied','Interview','Offer','Rejected']
 return `<article data-post="${esc(j.id)}"><div class="row"><div class="role"><div class="logo">${esc(j.company.split(' ').map(s=>s[0]).join('').slice(0,2))}</div><div><h2><button type="button" class="post-title" data-open aria-haspopup="dialog">${esc(j.title)}</button></h2><p>${esc(j.company)}${j.url?"":" · Fictional demo"}</p></div></div><div class="score" style="--p:${score}%" aria-label="Résumé match ${score} percent">${score}%</div></div>
 <p class="meta">${esc(j.mode)} · ${esc(j.city||'India')} · <b>${amount}</b></p>
 ${check?'<p class="warn">Eligibility restriction · '+esc(j.criteria)+'</p>':''}
 <div class="tags">${found.map(s=>'<span>✓ '+esc(s)+'</span>').join('')}${missing.map(s=>'<span class="gap">'+esc(s)+'</span>').join('')}</div>
 <p>${esc(j.work)}</p>
 <div class="row bottom"><div class="post-controls"><button type="button" class="role-link" data-open aria-haspopup="dialog">View details</button><button class="link" data-id="${esc(j.id)}">Why this score?</button></div><div class="post-controls"><select class="stage" data-track="${esc(j.id)}" aria-label="Track ${esc(j.title)}">${stages.map(s=>`<option ${saved[j.id]===s?'selected':''}>${s}</option>`).join('')}</select>${application(j)}</div></div>
 <details hidden><summary>Score breakdown &amp; interview prep</summary></details></article>`
}
function explain(jid,d){
 const {j,coverage,similarity,missing,found}=ranked.find(x=>x.j.id===jid),a=analyse(text,j),pred=j.url?null:estimate(j,examples)
 d.hidden=false;d.open=true
 d.innerHTML=`<summary>Score breakdown &amp; interview prep</summary><p>Skill coverage ${pct(coverage)} × 70% + text similarity ${pct(similarity)} × 30%. The final score uses unrounded values. Text similarity uses TF-IDF with normalized terms. Eligibility is checked separately.</p><p>${esc(j.criteria||'Confirm education requirements with the employer.')}</p>
 <h3>Skill gaps</h3><p>${missing.length?'No mention of '+esc(missing.join(', '))+'. Try a small project using '+esc(missing[0])+' and document a test.':'All listed skills appear in the text. Be ready to demonstrate them.'}</p>
 <h3>Résumé feedback</h3><p>${esc(a.ideas.slice(0,2).join(' '))}</p>
 <h3>Practice question</h3><p>How would you use ${esc(found[0]||missing[0]||'your strongest skill')} for this task? What could go wrong and how would you measure the result?</p>
 <h3>Stipend estimate</h3><p>${pred?money(pred.value)+'/mo based on '+pred.n+' other roles weighted by shared skills. This is an estimate, independent of any listed offer.':'No independent estimate. Refer to the stated stipend and confirm with the employer.'}</p>`
}
function market(){
 const demo=true
 const known=jobs.filter(j=>j.pay?.length),mean=known.reduce((n,j)=>n+(j.pay[0]+j.pay.at(-1))/2,0)/(known.length||1)
 const days=ledger?.days?.filter(d=>d.at)||[]
 const boards=ledger?.boards||[]
 const reliability=boards.map(([id,name])=>{let ok=days.filter(d=>d.seen.includes(id)).length,n=ok+days.filter(d=>d.retry.includes(id)).length;return [name,ok,n]}).filter(r=>r[2]).sort((a,b)=>a[1]/a[2]-b[1]/b[2])
 result.innerHTML=`<div class="grid"><div class="box"><strong>${jobs.length} roles</strong><p>${new Set(jobs.map(j=>j.company)).size} employers · ${dupes} duplicate records hidden</p>${demo?'Fictional sample for demonstration.':'Excludes closed, overdue and unavailable roles.'}</div><div class="box"><strong>${known.length?money(mean)+'/mo':'Unknown'}</strong><p>Average of ${known.length} disclosed monthly range midpoints. Undisclosed amounts excluded.</p></div>${bars('Most requested skills',count(jobs.flatMap(j=>[...new Set(j.skills)])))}${bars('Work mode',count(jobs.map(j=>j.mode)))}${bars('Top employers',count(jobs.map(j=>j.company)))}${bars('Office locations',count(jobs.flatMap(j=>j.city&&j.city!=='India'?j.city.split(/, */):[])))}${days.length?bars('New roles by day',days.slice(0,7).map(d=>[d.date,d.added]))+
 `<div class="box"><h2>Board readability</h2>${days.slice(0,7).map(d=>`<p>${esc(d.date)} · ${d.seen.length}/${d.seen.length+d.retry.length} readable · ${d.retry.length} failed</p>`).join('')}<details><summary>Source history · ${days.length} recorded days</summary>${reliability.map(([n,o,t])=>`<p>${esc(n)} · ${o}/${t} readable (${pct(o/t)})</p>`).join('')}</details></div>`:''}</div>`
}
function draw(){
 $('#label').textContent=tab==='recruiter'?'RECRUITER MODE':'CAREER LAB'
 document.title=tab==='recruiter'?'Dhruv · Internscope project overview':'Career Lab · Internscope'
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)))
 const matcher=tab==='matches'||tab==='demo'
 $('aside').hidden=!matcher
 $('#mode').href=tab==='demo'?'#matches':'#demo'
 $('#mode').textContent=tab==='demo'?'Find internships':'Try demo'
 $('#note').textContent=tab==='demo'?'Fictional roles only.':'Apply directly with the employer. Nothing is submitted here.'
 result.className=matcher?'':'wide'
 $('#title').textContent={demo:'Sample matches',matches:'Find internships',market:'Market overview',risk:'Check a listing',saved:'Application tracker'}[tab]
 $('#sub').textContent={matches:summary(),demo:'Fictional roles for practice. Switch to Find Internships to apply.',market:'Market analysis of fictional examples only.',risk:'Check text and links locally for common warning signs.',saved:'Stages are saved on this browser only. Changing a stage does not submit an application.'}[tab]
 if(tab==='recruiter'){
   $('#title').textContent='Inside Internscope'
   $('#sub').textContent='Dhruv · B.Tech AI/ML · Internship discovery and recommendation'
   return recruiter(result,jobs)
 }
 if(tab==='market')return market()
 if(tab==='risk'){
 result.innerHTML=`<div class="box"><label for="ad">Listing text</label><textarea id="ad">Pay a registration fee of ₹500 for guaranteed selection.</textarea><label for="url">Employer URL</label><input id="url" value="https://example.org/jobs"><button class="primary" id="check">Check warning signs</button><div role="status" id="warnings"></div></div>`
 $('#check').onclick=()=>{const flags=risks($('#ad').value,$('#url').value);$('#warnings').innerHTML=flags.map(f=>'<p class="warn">'+f+'</p>').join('')+'<p>Rule-based check only. Verify the employer independently even if no warnings appear.</p>'};return
 }
 if(!jobs.some(j=>j.mode===filter))filter='All modes'
 const rows=ranked.filter(({j})=>tab==='saved'?saved[j.id]:filter==='All modes'||j.mode===filter)
 result.innerHTML=`<div class="row"><h2>${rows.length} ${tab==='saved'?'tracked':'ranked'} ${rows.length===1?'role':'roles'}</h2>${matcher?'<select id="filter" aria-label="Work mode">'+['All modes',...new Set(jobs.map(j=>j.mode))].map(s=>'<option '+(s===filter?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>':''}</div>`+(rows.map(card).join('')||(tab==='saved'?'<p>Choose a stage on a match to track it here.</p>':'<p>No current matches. <a href="'+directory+'" target="_blank" rel="noopener noreferrer">Check the employer’s internship board</a></p>'))
 if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;draw()}
}
setupPosts(result,id=>ranked.find(r=>r.j.id===id),explain,esc)
result.onclick=e=>{if(e.target.dataset.id)explain(e.target.dataset.id,e.target.closest('article').querySelector('details'))}
result.onchange=e=>{const id=e.target.dataset.track;if(!id)return
 if(e.target.value==='Untracked')delete saved[id];else saved[id]=e.target.value
 try{localStorage.setItem('lab-stages',JSON.stringify(saved))}catch{note('Browser storage unavailable. Changes last for this tab only.')}
 if(tab==='saved')draw()
}
const tabs=[...document.querySelectorAll('[data-tab]')]
function route(){
 document.querySelector('dialog.post')?.close()
 tab=location.hash==='#demo'?'demo':tabs.find(b=>b.dataset.tab===location.hash.slice(1))?.dataset.tab||'matches'
 filter='All modes';note('');compute();window.scrollTo(0,0)
}
tabs.forEach(b=>b.onclick=()=>{location.hash=b.dataset.tab})
window.addEventListener('hashchange',route)
$('#run').onclick=()=>{note("");compute();if(innerWidth<821)result.scrollIntoView()}
$('#cv').oninput=()=>{$('#sample').selectedIndex=3;note('Select Rank internships to update results.')}
$('#sample').onchange=()=>{note('');$('#cv').value=profiles[$('#sample').selectedIndex];compute()}
$('#reset').onclick=()=>{filter='All modes';$('#sample').selectedIndex=0;$('#sample').onchange()}
$('#file').onchange=async e=>{try{note('Reading file…');const t=await readFile(e.target.files[0]);$('#cv').value=t.slice(0,40000);$('#sample').selectedIndex=3;compute();if(innerWidth<821)result.scrollIntoView();note(t.length>40000?'Using the first 40,000 characters.':'')}catch{note('Could not read this file. Use a text PDF up to 12 pages or paste your text.')}finally{e.target.value=''}}
$('#cv').value=profiles[0]
route()

let lastSync=0
async function syncListings(){
 if(Date.now()-lastSync<60000)return
 lastSync=Date.now()
 await refresh()
 if(tab==='matches'||tab==='saved'){
  if(tab==='matches')$('#sub').textContent=summary()
  if(JSON.stringify(jobs)===JSON.stringify(openings()))return
  document.querySelector('dialog.post')?.close()
  updateRanking()
  draw()
 }
}
syncListings()
setInterval(()=>{if(!document.hidden)syncListings()},3600000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncListings()})
document.addEventListener('click',event=>{
 const link=event.target.closest('a.apply')
 if(link&&!openings().some(j=>new URL(j.url).href===link.href)){
  event.preventDefault()
  document.querySelector('dialog.post')?.close()
  updateRanking()
  draw()
  note('This role is no longer verified as open.')
 }
},true)
