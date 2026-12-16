# Internscope · Career Lab

[Open Recruiter Mode](https://internscope-ai.netlify.app/#recruiter) · [Find internships](https://internscope-ai.netlify.app/#matches) · [Try the demo](https://internscope-ai.netlify.app/#demo) · [Watch the 24-second walkthrough](docs/walkthrough.mp4) · [Market view](docs/market.jpg)

Compare a résumé with internships, inspect the evidence behind each score and explore skill demand. Find Internships shows a daily feed of paid employer postings. Click a title or View details, then Apply Now to complete the form on the employer’s website. No résumé is forwarded. Confirm availability and terms on the linked site. The separate demo and Market view use fictional listings.

![The sample profile ranked against fictional internships](docs/matches.jpg)

## Give it a minute

1. Select **Try demo** and open **Why this score?** under ML Engineering. The sample mentions three of the four skills. SQL is missing.
2. Switch to **Web development**. The frontend role moves to the top. Select Interview and open Tracker.
3. In **Market**, check why 12 roles produce only 11 known monthly stipends.
4. In **Check a listing**, run the example, remove the fee and guarantee, then run it again.

## Run on Windows

Use Node 24 and Python 3.12. The browser build needs no package installation. Run from the extracted directory.

```powershell
npm run build
npm test
node benchmark.mjs
py -3.12 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the local demo](http://127.0.0.1:8080). Use a second terminal for the optional Python experiments.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe api.py
.\.venv\Scripts\python.exe -m uvicorn api:app --host 127.0.0.1
```

## Architecture

```mermaid
flowchart TD
  A[Sample catalog] --> B[Deduplicate and filter]
  C[PDF or plain text] --> D[Browser text extraction]
  D --> E[Skills and TF-IDF]
  B --> E
  B --> F[Market aggregates]
  E --> G[Ranked roles and gaps]
  G --> H[Local stage tracker]
  I[Sample JSON] --> J[SQLite roles]
  J --> K[FastAPI experiments]
  K --> L[Latent semantic analysis]
  K --> M[Ridge regression]
```

The browser uses an in-memory résumé, a local PDF.js worker and browser storage for fictional role stages only. The optional API is independent. It never receives the browser résumé. It seeds SQLite from `sample.json` using the table and index in `schema.sql`. No private application records or account credentials are included. The GitHub Actions workflow runs the tests and packages the static build on pushes and pull requests.

## Local API

Open [Swagger UI](http://127.0.0.1:8000/docs) after launching Uvicorn. Bind to localhost only. The development server has no authentication.

| Endpoint | Behavior |
| --- | --- |
| GET /roles | Return the 12 sample rows |
| POST /rank | Send `{"text":"Figma research interviews","limit":3}` to get positive cosine matches in an eight-dimensional latent space |
| GET /stipends | Return employer-held-out errors and an experimental estimate for the undisclosed role |

## Model evaluation

| Experiment | Observed result | Reproduce |
| --- | --- | --- |
| Browser matching | 13/15 first-choice hits, mean reciprocal rank 0.887 | `node benchmark.mjs` |
| Ridge monthly stipend | ₹3,507 mean absolute error | `python api.py` |
| Training-fold mean baseline | ₹3,654 mean absolute error | `python api.py` |

The matching benchmark uses hand-authored queries with one target each. Vague feedback about users ranked UX research ninth. A general Python dataset query ranked data science fifth. The examples share vocabulary with the catalog. These checks cannot establish hiring accuracy or market performance.

The browser score combines 70% listed skill coverage with 30% cosine similarity over binary, inverse-document-frequency-weighted tokens. Synonyms are normalized. A small logistic model trained on synthetic sentences looks for project evidence. Eligibility is displayed separately. Negation, OCR and complex PDF layouts can cause mistakes.

The browser estimates pay from up to five other-employer roles weighted by shared skills and abstains below three comparable roles. Python evaluates a separate ridge model with one employer held out per fold, refitting the vocabulary in each fold. Only 11 synthetic rows disclose pay. The warning checker uses rules and cannot certify that a listing is safe.

## Engineering notes

- A duplicate alias is intentionally included in `web/data.js`. The tests verify the normalized result matches the API seed.
- The private deployment uses a separate Worker and D1 database for verified listings, review history and tracker records. This public package runs independently.
- PDF.js is distributed under the Apache 2.0 license in `web/pdfjs-license.txt`.
- Future work includes independent relevance labels, a larger licensed stipend dataset and language-specific parsing tests.


## Recruiter Mode

[Explore the project introduction and comparison](https://internscope-ai.netlify.app/#recruiter)

The interactive comparison runs both models locally. Python exports a vocabulary, IDF-weighted SVD projection and role vectors to `web/projection.js`. Run `python export_model.py` after changing the Python model, then `npm run build`. The Python parity test requires Node and compares five queries against the API, including repeated words and an unknown term. Cosine scores and skill coverage percentages have different scales.

## Netlify deployment

Import the existing GitHub repository on Netlify and select the main branch. The netlify.toml file runs the JavaScript tests, builds the site into `dist` and packages the functions separately. No secret keys or production database are required.

The Netlify Function serves the same fictional catalog, health check, ranking and stipend results as the local Python API. It uses the exported scikit-learn model for inference. Training, SQLite and FastAPI remain local. The résumé UI works in the browser and never posts documents to the API.

Open [the live health check](https://internscope-ai.netlify.app/health) to verify that all 12 roles are available. Open `/#recruiter` for the walkthrough. The public API accepts fictional examples only. The local static preview does not start Netlify Functions.

## Public feed

The scheduled review runs separately from the site. It writes reviewed public job data to `web/openings.json` on main. No account, résumé, alert recipient or tracker information belongs in this file. Visitors fetch the public JSON on load and periodically while the tab is open. The page can use a saved snapshot during an outage. Confirmed closures are removed on refresh. Deadlines are inclusive in India and listings expire seven days after verification even without a deadline. The demo is separate.

Each entry has a stable lowercase slug id, company, title, direct HTTPS url, mode, city, skills array, work, criteria, term, paid (true), pay (monthly INR range or null), checked and deadline (ISO dates, deadline nullable). The envelope contains updated (ISO date in India) and jobs. Review applications directly on the employer site. Run npm test before publishing changes.
