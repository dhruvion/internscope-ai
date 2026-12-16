import {retrieve,pay} from './semantic.js'
import {rank} from './engine.js'
const examples=[
  'Built a React frontend in HTML CSS and JS',
  'SQL APIs React JS',
  'Worked with users to learn what needed fixing',
  'Studied datasets using Python'
]
export function recruiter(root,jobs){
 root.innerHTML=`<div class="review">
  <section class="box overview">
   <div><small>PROJECT OVERVIEW</small><h2>Internscope</h2>
   <p>I’m Dhruv, a B.Tech AI/ML student. I built Internscope to answer a question I had while applying for internships. Which roles match my projects, and what evidence is missing from my résumé?</p>
   <p>I designed the scoring logic, browser interface and a separate Python experiment. The demo uses fictional roles and keeps résumé text on your device.</p>
   <a class="primary" href="#demo">Try the sample matcher</a></div>
   <div><video poster="/matches.jpg" controls playsinline preload="none" aria-label="Silent walkthrough of ranking, market analytics and tracking" src="/walkthrough.mp4"></video><p class="hint">24-second walkthrough · Silent, with captions</p></div>
  </section>
  <section class="box compare"><small>INTERACTIVE EXPERIMENT</small>
  <h2>How do the ranking models compare?</h2>
  <p>Pick a sample query or enter your own. Both models run in this browser.</p>
  <label for="case">Example query</label><select id="case"></select>
  <label for="query">Skills or experience</label><input maxlength="500" id="query">
  <div class="grid" aria-live="polite"><div id="skills"></div><div id="latent"></div></div>
  <p class="hint">The first model combines skill coverage and TF-IDF. The second compares eight-dimensional vectors trained with scikit-learn. Their scores use different scales.</p></section>
  <div class="grid">
   <section class="box"><small>RANKING EVALUATION</small><h2>13 of 15 first choices</h2>
   <p>The skill-based ranker placed the intended role first on 13 hand-written queries. Mean reciprocal rank was 0.887. These synthetic examples share vocabulary with the roles.</p>
   <details><summary>Where the matcher missed</summary><p>In the third example, UX Research ranked ninth. The fourth placed Data Science fifth. General language gave the ranker little evidence to distinguish roles. I’d next test this on independently labelled queries.</p></details></section>
   <section class="box"><small>STIPEND EXPERIMENT</small><h2>₹${pay.grouped_mae_inr.toLocaleString('en-IN')} average error</h2>
   <p>Ridge regression reduced monthly mean absolute error from ₹${pay.baseline_mae_inr.toLocaleString('en-IN')} for a simple average baseline. Each test held out one employer at a time.</p>
   <p>The 11 fictional stipends demonstrate the evaluation method. They cannot establish real-world pay accuracy.</p></section>
  </div>
  <section class="box"><small>ARCHITECTURE</small><h2>How I built it</h2>
   <div class="layers"><div><h3>Browser</h3><p>PDF.js extracts text. JavaScript normalizes synonyms, filters duplicates and explains each score. Only fictional tracker stages persist.</p></div>
   <div><h3>Python experiments</h3><p>FastAPI reads SQLite fixtures. Scikit-learn fits the text projection and evaluates pay errors. An export script packages the fitted projection for the browser.</p></div>
   <div><h3>Private monitoring</h3><p>A separate Worker and D1 database record distinct employers, failed checks and successful retries. This demo has no access to that data.</p></div></div>
  </section></div>`
 const field=root.querySelector('#query'),picker=root.querySelector('#case')
 const names=['Frontend engineering','Full stack','Ambiguous user research','Broad Python experience']
 names.forEach((name,i)=>picker.add(new Option(name,i)))
 const show=(id,label,rows)=>{
   const box=root.querySelector(id)
   box.replaceChildren()
   const heading=document.createElement('h3')
   heading.textContent=label
   box.append(heading)
   if(!rows.length)box.append('No matching terms')
   for(const [title,score] of rows.slice(0,3)){
     const p=document.createElement('p'),b=document.createElement('b')
     b.textContent=score
     p.append(title,b)
     box.append(p)
   }
 }
 function compare(){
   show('#skills','Skill match',rank(jobs,field.value).filter(r=>r.score).map(r=>[r.j.title,r.score+'%']))
   show('#latent','Latent similarity',retrieve(field.value).map(r=>[jobs.find(j=>j.id===r.id).title,r.cosine.toFixed(3)]))
 }
 picker.onchange=()=>{field.value=examples[picker.value];compare()}
 field.oninput=compare
 picker.onchange()
}
