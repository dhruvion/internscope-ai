import {applicationUrl} from './openings.js'
export function application(job){
 const url=applicationUrl(job)
 return url?`<a class="apply" href="${url.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Apply Now</a>`:''
}
export function setupPosts(root,lookup,explain,escape){
 const dialog=document.createElement('dialog')
 dialog.className='post'
 dialog.setAttribute('aria-labelledby','post-title')
 document.body.append(dialog)
 dialog.addEventListener('click',event=>{
  if(event.target.closest('[data-close]')||event.target===dialog)dialog.close()
 })
 const displayDate=value=>new Date(value+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 root.addEventListener('click',event=>{
  const card=event.target.closest('article[data-post]')
  if(!card||event.target.closest('a,select,option,details,input,textarea,label'))return
  const action=event.target.closest('button')
  if(action&&!action.hasAttribute('data-open'))return
  if(!action&&window.getSelection()?.toString())return
  const match=lookup(card.dataset.post)
  if(!match)return
  const {j,score}=match
  const apply=application(j)
  const pay=j.pay?[...new Set(j.pay)].map(p=>'₹'+p.toLocaleString('en-IN')).join('–')+'/mo':'Amount undisclosed'
  dialog.innerHTML=`<section>
   <div class="row"><b>${escape(j.company)}</b><button data-close type="button" autofocus>Close</button></div>
   <h2 id="post-title">${escape(j.title)}</h2>
   <p>${escape(j.mode)} · ${escape(j.city)} · ${pay}</p>
   ${apply?`<div class="offer"><b>${j.deadline?'Apply by '+displayDate(j.deadline):'Deadline not listed'} · ${escape(j.term)}</b>
    <p>${apply}</p><p class="hint">Opens the employer’s site in a new tab. Complete the form there. Your résumé is not sent automatically.</p>
    <p class="hint">Last checked ${displayDate(j.checked)}. Confirm availability before applying.</p></div>`:
    `<div class="offer"><p>${j.url?'This posting is no longer verified as open.':'This is a fictional sample. Applications are unavailable.'}</p><a href="#matches" data-close>Find internships with application links</a></div>`}
   <h3>Role overview</h3><p>${escape(j.work)}</p>
   <div class="tags">${j.skills.map(s=>'<span>'+escape(s)+'</span>').join('')}</div>
   <h3>Résumé match · ${score}%</h3><details></details></section>`
  explain(j.id,dialog.querySelector('details'))
  dialog.showModal()
  dialog.scrollTop=0
 })
}
