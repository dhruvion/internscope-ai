import model from './projection.js'
const index=new Map(model.tokens.map((term,i)=>[term,i]))
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0)
export function retrieve(text){
  const vector=Array(model.weights[0].length).fill(0)
  const tokens=text.toLowerCase().replace(/\bml\b/g,'machine learning')
      .replaceAll('sklearn','scikit-learn').match(/\b\w\w+\b/g)||[]
  for(const token of tokens){
    const row=model.weights[index.get(token)]
    if(row)row.forEach((value,i)=>vector[i]+=value)
  }
  const length=Math.hypot(...vector)
  if(!length)return []
  return model.vectors.map((v,i)=>({
    id:model.ids[i],cosine:dot(vector,v)/(length*Math.hypot(...v))
  })).filter(r=>r.cosine>0.00001).sort((a,b)=>b.cosine-a.cosine)
}
export const pay=model.pay
