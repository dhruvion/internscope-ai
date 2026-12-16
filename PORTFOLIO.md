# Internscope · Internship matching and market analysis

[Try the recruiter demo](https://internscope-career-lab-dv.sharphill32769.chatgpt.site)

## Portfolio description

I built a browser-based internship matcher that explains which skills influenced each recommendation. It extracts text from résumés locally, compares skills and project descriptions, and highlights missing evidence. I also built a separate FastAPI and SQLite experiment to test latent semantic retrieval and compare stipend regression with a simple baseline.

## Résumé bullet

Built an explainable JavaScript internship ranker with local PDF parsing and TF-IDF similarity. Evaluated it on 15 synthetic queries and tested a Python stipend model using employer-held-out validation.

## Interview walkthrough

Switch profiles and show the top result changing. Explain the 70/30 weighting as a design choice. Point out how a role can be a strong text match and still require a different graduation year. Open Market and explain why an undisclosed stipend stays out of the average.

If asked about reliability, describe how an unreadable career page can look like an empty job board. The private system records failed reads separately and only counts a successful retry once. Its target is 500 daily attempts. Actual readable coverage varies.

If asked what to improve, discuss collecting independently labelled queries, evaluating ambiguous descriptions and comparing results against a simple keyword baseline.
