"""Optional local API for experiments. No document storage or outgoing requests."""
from pathlib import Path
import json
import sqlite3
import re
from contextlib import closing
from functools import lru_cache
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.linear_model import Ridge
from sklearn.model_selection import LeaveOneGroupOut, cross_val_predict
from sklearn.pipeline import make_pipeline

root = Path(__file__).parent
app = FastAPI(title="Internscope local experiments")
db = root / "lab.sqlite"

def load():
    rows = json.loads((root / "sample.json").read_text())
    with closing(sqlite3.connect(db)) as con, con:
        con.executescript((root / "schema.sql").read_text())
        con.executemany("INSERT OR REPLACE INTO roles VALUES (?,?,?,?)",
                        [(j["id"], j["company"], j["title"], json.dumps(j)) for j in rows])
        return [json.loads(p) for p, in con.execute("SELECT payload FROM roles ORDER BY rowid")]

jobs = load()
def normalize(text):
    return re.sub(r"\bml\b", "machine learning", text.lower()).replace("sklearn", "scikit-learn")

def doc(j):
    return normalize(" ".join([j["title"], *j["skills"], j["work"]]))

encoder = make_pipeline(TfidfVectorizer(stop_words="english"),
                        TruncatedSVD(n_components=8, random_state=5))
vectors = encoder.fit_transform([doc(j) for j in jobs])

class Query(BaseModel):
    text: str = Field(min_length=1, max_length=40000)
    limit: int = Field(default=3, ge=1, le=20)

@app.get("/roles")
def roles():
    return jobs

@app.post("/rank")
def rank(query: Query):
    v = encoder.transform([normalize(query.text)])
    scores = cosine_similarity(v, vectors)[0]
    return [{"id":jobs[i]["id"], "title":jobs[i]["title"], "cosine":round(float(scores[i]),5)}
            for i in np.argsort(-scores) if scores[i] > 0.00001][:query.limit]



@app.get("/health")
def health():
    return {"ok": True, "roles":len(jobs)}

@app.get("/stipends")
@lru_cache(maxsize=1)
def stipends():
    known = [j for j in jobs if j["pay"]]
    x = [doc(j)+" "+j["mode"] for j in known]
    y = np.array([np.mean(j["pay"]) for j in known])
    groups = np.array([j["company"] for j in known])
    model = make_pipeline(TfidfVectorizer(stop_words="english"), Ridge(alpha=0.5))
    pred = cross_val_predict(model, x, y, groups=groups, cv=LeaveOneGroupOut())
    baseline = np.array([np.mean(y[groups != g]) for g in groups])
    model.fit(x, y)
    return {"synthetic":True,"n":len(x),"grouped_mae_inr":round(np.mean(abs(pred-y))),
            "baseline_mae_inr":round(np.mean(abs(baseline-y))),
            "estimates":{j["id"]:round(model.predict([doc(j)+" "+j["mode"]])[0])
                         for j in jobs if not j["pay"]}}

if __name__ == "__main__":
    print(json.dumps(stipends(), indent=2))
