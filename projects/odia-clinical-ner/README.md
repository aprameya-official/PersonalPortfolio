# Odia Clinical NER

[Live annotation lab](https://odia-clinical-ner.vercel.app/)

The annotation lab supports manual span edits, exact dictionary matching, BIO import, undo, BIO export and JSON export. JSON character offsets are JavaScript UTF-16 offsets with an exclusive end. BIO imports expect a single token and tag on each nonempty line with punctuation split into separate tokens. The lab keeps edits in memory. Export before leaving. The vocabulary and sample notes are illustrative. No model checkpoint or clinical data ships in this demo.

The team report from June 2025 describes 6,980 sentences and 87,517 tokens, seven entity types plus Outside, and the strongest reported scores for XLM-RoBERTa-large (0.93 precision, 0.85 recall and 0.89 F1). Aprameya Pattnaik conducted the literature survey and documented the methods and findings.

The file `src/results.json` contains the saved training table, token report and label counts from the separately supplied MuRIL notebook. The notebook split was 5,508 / 689 / 689 sentences for training, validation and test. Its peak validation F1 was 0.927713. The test classification report records token accuracy 0.9155 and weighted token F1 0.9131 including the outside tag. These are different measures. The source files do not explain the different corpus counts.

## Build and run

Use Node.js 22 or later. From this folder run

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080 --directory dist --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080/). To deploy on Vercel, use this folder as the project root, run `npm run build` and publish `dist`.

## MuRIL training notebook

[View the research notebook](research/Odia_Clinical_NER.ipynb). This copy omits saved outputs and the Google Drive mount. The setup cell targets the original Hugging Face API versions. Evaluation calls the installed seqeval package directly to avoid fetching a remote metric script. Supply an authorized UTF-8 `Odia_BIO.txt` in the notebook working directory, with one token and BIO tag per line and blank lines between sentences. The training corpus and model weights are excluded. The original split uses an unseeded shuffle, so new runs can produce different scores. The web app reads a snapshot of the original metrics and uses dictionary suggestions for editing.
