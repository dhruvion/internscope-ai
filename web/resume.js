// On-device English project evidence classifier. Synthetic examples are only
// training data. No document is used to train the model or sent off device.
const examples=[
 ['Built a Python classifier and checked it on 120 labelled examples.',1],
 ['Reduced checkout load time by 30% using a cached API response.',1],
 ['Created and deployed a React dashboard with filters for campus events.',1],
 ['Trained a regression model on housing data using pandas and compared it against a baseline.',1],
 ['Designed wireframes in Figma and validated the signup flow with five users.',1],
 ['Implemented login and wrote integration tests to cover expired sessions.',1],
 ['Automated data cleaning with a Python script that removes duplicate rows.',1],
 ['Analysed campaign data to identify the source of repeat orders.',1],
 ['Led a team of four that shipped a mobile app for class attendance.',1],
 ['Tested model outputs against a set of interview questions and documented errors.',1],
 ['Compared three classifiers using precision and recall on held-out data.',1],
 ['Deployed a SQL reporting tool for the student club.',1],
 ['Wrote email campaigns that grew event registrations by 15 percent.',1],
 ['Integrated an API and added a fallback for invalid responses.',1],
 ['Debugged a race condition that caused duplicate payments.',1],
 ['Built a chatbot using the Gemini API.',1],
 ['Worked on a machine learning project.',0],
 ['Passionate student interested in learning about data science and AI.',0],
 ['Familiar with Python, Git, ML and APIs.',0],
 ['Seeking an opportunity to improve my skills in Python and contribute to a team.',0],
 ['I have good communication and leadership skills.',0],
 ['Responsible for working on a website.',0],
 ['Helped with a project.',0],
 ['Team member for an application development project using JavaScript.',0],
 ['Skills include JavaScript, HTML, Python and CSS.',0],
 ['Completed a data science course in 2025.',0],
 ['First year student with an interest in technology and a positive mindset.',0],
 ['Looking to build my experience in data analysis and web design.',0],
 ['Basic knowledge of a Python framework.',0],
 ['Fast learner with a passion for analytics.',0],
 ['Python, libraries and machine learning projects',0],
 ['Built an app.',0],['Experience with REST APIs.',0],['Used Excel.',0]
];
const action=/\b(built|automated|analysed|analyzed|applied|architected|achieved|improved|created|compared|cleaned|coordinated|deployed|developed|designed|delivered|debugged|evaluated|engineered|implemented|increased|integrated|launched|led|managed|made|optimised|optimized|organized|organised|prepared|produced|published|reduced|released|researched|resolved|shipped|tested|trained|validated|visuali[sz]ed|wrote|fixed|maintained|contributed)\b/i;
const measure=/\b\d+(?:\.\d+)?(?:%|\s*(?:users?|tests?|examples?|cases?|minutes?|seconds?|ms|hours?|students?|rows?|records?|queries|pages?|teams?|requests?|samples?|models?|percent|datasets?|projects?|clients?|posts?|images?|visitors?|downloads?)\b)|\b(accuracy|f1|precision|recall|latency|mae|rmse)\s*(?:of|=|:)?\s*\d/i;
const weak=/\b(worked on|helped|responsible for|knowledge of|familiar with|passionate|seeking|interested in|learner|looking to|aspiring)\b/i;
function features(s){
 const words=s.trim().split(/\s+/);
 return [1,+action.test(s),+measure.test(s),+weak.test(s),+/\b(using|with|via|through|against|on|in)\b/i.test(s),
  +/\b(that|to|for|by|against|baseline|cover|resulting|enabling|so)\b/i.test(s),Math.min(1,words.length/12),
  +/\b(script|dashboard|classifier|model|app|website|api|pipeline|report|tool|service|database|campaign|prototype|portfolio|tests?|workflow|data|chatbot)\b/i.test(s)];
}
const sigmoid=(x,w)=>1/(1+Math.exp(-x.reduce((n,f,i)=>n+f*w[i],0)));
function train(data){
 const pairs=data.map(([s,y])=>[features(s),y]);
 const w=Array(pairs[0][0].length).fill(0);
 for(let epoch=0;epoch<400;epoch++){
  const gradients=w.map(()=>0);
  for(const [x,label] of pairs){
   const delta=label-sigmoid(x,w);
   x.forEach((v,i)=>gradients[i]+=v*delta);
  }
  w.forEach((v,i)=>w[i]+=.45*(gradients[i]/pairs.length-(i ? .012 : 0)*v));
 }
 return w;
}
const weights=train(examples);
export const evidence=s=>sigmoid(features(s),weights);
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}#+]+/gu,' ').trim();
const synonyms=[
 ['machine learning','basic ml','ml','ml basics','basic machine learning'],
 ['scikit learn','sklearn'],['js','javascript'],['ts','typescript'],['node js','nodejs'],
 ['rest api','rest apis','restful apis','restful api'],['llms','llm','large language model','large language models'],
 ['rag','retrieval augmented generation'],['prompting','prompt engineering'],['react','react js','reactjs'],
 ['nlp','natural language processing'],['cv computer vision','computer vision'],
 ['data visualisation','data visualization'],['postgres','postgresql'],['next js','nextjs'],
 ['ai','artificial intelligence'],['excel','microsoft excel','ms excel']
];
function hasSkill(doc,skill){
 const base=norm(skill);
 const terms=synonyms.find(group=>group.includes(base))||[base];
 if(base==='apis'||base==='api')return /\bapis?\b/.test(doc);
 if(base==='r')return /(?:\br programming\b|\br language\b|\br studio\b|\brstudio\b|(?:^| )r (?:python|sql|statistics|ggplot2|shiny|tidyverse)\b)/.test(doc);
 return terms.some(t=>t&&doc.includes(' '+t+' '));
}
export function analyse(text,job){
 const doc=' '+norm(text)+' ';
 const found=job.skills.filter(skill=>hasSkill(doc,skill)),missing=job.skills.filter(s=>!found.includes(s));
 const lines=text.split(/[\n•▪●]+|(?<=[.!?])\s+(?=[A-Z])/).map(l=>l.replace(/^\s*[-*–·]\s*/,'').trim())
  .filter(l=>l.length>=12&&!/https?:|@|\b(?:phone|mobile)\b|\+?\d[\d\s()-]{8}/i.test(l)).slice(0,300)
  .map(s=>({s:s.slice(0,450),p:evidence(s),match:found.filter(t=>hasSkill(' '+norm(s)+' ',t))}));
 const project=lines.filter(l=>l.p>=.60).sort((a,b)=>b.match.length-a.match.length||b.p-a.p);
 const vague=lines.find(l=>weak.test(l.s)&&l.p<.6);
 const sample=vague||project.find(l=>!measure.test(l.s))||project[0];
 const ideas=[],tool=found[0]||'a tool you actually used';
 if(!/\b(b\s?tech|bachelor|b\s?e|btech|university|college|education)\b/.test(doc)||!/\b20[2-4]\d\b/.test(doc))
  ideas.push('State your B.Tech programme, current semester and expected graduation year so the employer can check student eligibility.');
 if(!project.length)ideas.push('Add a project bullet that names what you built, how you used '+tool+' and how you checked that it worked.');
 else if(found.length&&!project.some(l=>l.match.length))ideas.push('Connect '+tool+' to a project bullet so a reviewer can see how you used it.');
 if(!project.some(l=>measure.test(l.s)))ideas.push('Give one verifiable result. For example, include the number of test cases or the size of a dataset. Use figures you can reproduce.');
 if(!/(github\.com|gitlab\.com|https?:\/\/|portfolio|demo link)/i.test(text))ideas.push('Include a working project link or portfolio with a short setup guide and an example output.');
 if(missing.length)ideas.push('Check the posting for '+missing.slice(0,3).join(', ')+'. Add these only if you have used them and can explain your work.');
 if(!ideas.length)ideas.push('Put your most relevant project first and trim unrelated coursework. Verify every number and link.');
 return {found,missing,project,ideas,sample,words:text.trim().split(/\s+/).length,
  template:'Built [specific feature] using '+(sample?.match[0]||found[0]||'[tool]')+' to [solve a problem]. Verified it with [test or comparison] and observed [actual result].'};
}
export async function readFile(file){
 if(!file||file.size>5*1024*1024)throw Error('Choose a file up to 5 MB.');
 if(/\.(txt|md)$/i.test(file.name)){
  const text=await file.text();
  if(text.includes('\0'))throw Error('Use plain UTF-8 text or paste the content.');
  return text;
 }
 if(!/\.pdf$/i.test(file.name))throw Error('Choose a PDF or text file, or paste the text.');
 const pdf=await import('./pdf.min.js');
 pdf.GlobalWorkerOptions.workerSrc='/pdf.worker.min.js';
 const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:false,disableFontFace:true});
 try{
  const doc=await task.promise;
  if(doc.numPages>12)throw Error('Use a PDF of up to 12 pages or paste the relevant sections.');
  let text='';
  for(let n=1;n<=doc.numPages;n++){
   const page=await doc.getPage(n);
   const {items}=await page.getTextContent();
   text+=items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('')+'\n';
   if(text.length>40000)break;
  }
  if(text.trim().length<25)throw Error('No readable text found. For a scanned PDF, paste your résumé text.');
  return text;
 }finally{await task.destroy()}
}
