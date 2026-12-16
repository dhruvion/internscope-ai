// Public employer pages reviewed on 16 December 2026. Never import private tracker data.
import {active} from './engine.js'
const tracks=[
 ['frontend-development','Frontend Development',['HTML','CSS','JavaScript','React','Git'],'Build responsive web pages and connect reusable interface components to application data.'],
 ['react-js','React.js Developer',['React','JavaScript','HTML','CSS','Git'],'Implement interactive interfaces with React and maintain reusable components.'],
 ['next-js','Next.js Frontend',['Next.js','React','TypeScript','Tailwind CSS','Git'],'Develop web interfaces using Next.js and TypeScript.'],
 ['full-stack','Full-Stack Development',['React','Node.js','Databases','Git'],'Connect a web interface to backend APIs, design database tables and deploy features.'],
 ['python-fastapi','Python / FastAPI Backend',['Python','FastAPI','SQL','Git'],'Work on Python API endpoints and SQL-backed services.'],
 ['ai-ml','AI / Machine Learning',['Python','Pandas','NumPy','Scikit-learn'],'Use Python to prepare data and evaluate machine learning models.'],
 ['computer-vision','Computer Vision',['Python','OpenCV','Image Processing','Git'],'Work with images and video on object tracking and text recognition.']
]
export const directory='https://akshoraailabs.com/careers/internships'
const listings=tracks.map(([slug,title,skills,work])=>({
 id:'akshora-'+slug+'-202612',title:title+' Intern',skills,work,
 url:directory+'/'+slug+'-intern',company:'Akshora AI Labs',
 mode:'Remote or on-site',city:'Noida',paid:true,pay:[8000,18000],
 checked:'2026-12-16',deadline:'2027-02-13',term:'3 or 6 months',
 criteria:'Students and freshers with relevant coding skills can apply. Confirm your semester, hours and remote arrangement with the employer. Stipend depends on evaluation.'
}))
export const indiaDate=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
export const openings=(date=indiaDate())=>active(listings,date)
export function applicationUrl(job,date=indiaDate()){
 return listings.find(row=>row.id===job.id&&row.url===job.url&&row.deadline>=date)?.url||''
}
