export const samples=[
['ML Engineering','Cobalt Orchard','Remote','India',18,'Python|Pandas|Scikit-learn|SQL','Train a classifier on support requests and evaluate precision on a held-out set.'],
['Data Analyst','Linen Orbit','Hybrid','Pune',15,'SQL|Excel|Python|Tableau','Build a dashboard to explain changes in retention.'],
['Frontend Engineering','Cinder Kite','Remote','India',16,'JavaScript|CSS|React|HTML','Build accessible search filters for a product catalog.'],
['NLP Research','Quiet Delta','On-site','Bengaluru',24,'Python|NLP|PyTorch|Transformers','Compare text embeddings on a multilingual search benchmark.'],
['Product Design','Ochre Loom','Remote','India',12,'Figma|Prototyping|Research','Interview customers and prototype a new checkout.'],
['Backend Engineering','Circuit Finch','Hybrid','Noida',19,'Python|FastAPI|SQL|Docker','Design an API and database for a shared calendar.'],
['Computer Vision','Prism Fern','On-site','Chennai',22,'Python|PyTorch|OpenCV|NumPy','Evaluate image classification on a noisy dataset.'],
['Analytics Engineering','Juniper Pixel','Remote','India',17,'Python|SQL|Pandas|Git','Automate data quality checks for reporting pipelines.'],
['UX Research','Ochre Loom','Hybrid','Mumbai',14,'Research|Figma|Interviews','Test a prototype and present usability findings.'],
['Web Development','Tidal Loom','On-site','Delhi',11,'JavaScript|HTML|CSS|Git','Build a responsive landing page and test browser compatibility.'],
['Data Science','Cobalt Orchard','Remote','India',0,'Python|NumPy|Statistics|Pandas','Compare regression models and explain forecasting errors.'],
['Full Stack','Circuit Finch','Hybrid','Noida',20,'React|JavaScript|SQL|APIs','Develop a task board with authentication and filters.'],
['Machine Learning','Cobalt Orchard','Remote','India',18,'Python|Pandas|Scikit-learn|SQL','Train a classifier on support requests and evaluate precision on a held-out set.']
].map(([title,company,mode,city,k,s,work],i)=>({id:'example'+i,title:title+' Intern',company,mode,city,pay:k?[k*1000,k*1000]:null,skills:s.split('|'),work,criteria:i===3?'Final year required':'Open to undergraduate students',restricted:i===3,paid:true}))
