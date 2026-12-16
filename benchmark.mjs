import {samples} from './web/data.js'
import {rank,unique} from './web/engine.js'
const queries=[
 ['I used sklearn, SQL and Pandas for machine learning',0],
 ['Built a retention dashboard in Tableau using Excel and SQL',1],
 ['Built a React frontend in HTML CSS and JS',2],
 ['NLP with transformers and PyTorch',3],
 ['Figma prototyping and product design',4],
 ['FastAPI Docker API SQL',5],
 ['OpenCV NumPy PyTorch image classification',6],
 ['Data pipelines with Git SQL and Pandas',7],
 ['Usability interviews and research',8],
 ['HTML CSS and Git responsive website',9],
 ['Statistics and NumPy forecasting using Pandas',10],
 ['SQL APIs React JS',11],
 ['Worked on a service for backend requests',5],
 ['Worked with users to learn what needed fixing',8],
 ['Studied datasets using Python',10]
]
const ranks=queries.map(([text,id])=>rank(unique(samples),text).findIndex(r=>r.j.id==='example'+id)+1)
console.log(JSON.stringify({queries:queries.length,ranks,top1:ranks.filter(x=>x===1).length,top3:ranks.filter(x=>x>0&&x<=3).length,MRR:+(ranks.reduce((s,r)=>s+1/r,0)/ranks.length).toFixed(3)}))
