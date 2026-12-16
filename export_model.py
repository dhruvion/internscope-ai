"""Export the exact fitted projection. The recruiter demo does inference locally."""
import json
from api import encoder, vectors, jobs, root, stipends

tfidf, svd = encoder.steps[0][1], encoder.steps[1][1]
model = {
    "tokens": tfidf.get_feature_names_out().tolist(),
    "weights": (svd.components_.T * tfidf.idf_[:, None]).round(10).tolist(),
    "vectors": vectors.round(10).tolist(),
    "ids": [j["id"] for j in jobs],
    "pay": stipends()
}
(root / "web" / "projection.js").write_text(
    "export default " + json.dumps(model, separators=(",", ":")) + "\n",
    encoding="utf8"
)
