import { render } from "preact";
import { useState, useRef, useMemo } from "preact/hooks";
import {
  Tags,
  FileText,
  ChevronDown,
  ChevronRight,
  Download,
  ArrowUpRight,
  Undo2,
  BookOpen,
  Braces,
  Highlighter,
  ChartNoAxesCombined,
  Database,
  Info,
  Plus,
  Pencil,
  ShieldCheck,
  Check,
  Trash2,
  ArrowRight,
  Layers,
  FileDown,
  ListFilter,
  RotateCcw,
  ScanText,
} from "lucide-preact";
import { Modal, download } from "../shared.jsx";
import {
  kinds,
  samples,
  tokenize,
  suggest,
  change,
  bio,
  readBio,
} from "./entities.mjs";
import results from "./results.json";
import "./style.css";
const views = ["Annotation lab", "Model results", "Dataset"];
const lookup = Object.fromEntries(kinds.map((k) => [k[0], k]));
const theme = (id) => ({ "--color": lookup[id][2], "--tint": lookup[id][3] });
const fixed = (n) => Number(n).toLocaleString("en-US");
function Ribbon() {
  return (
    <svg class="ribbon" viewBox="0 0 550 188" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="d">
          <stop stop-color="#fad98a" />
          <stop offset=".4" stop-color="#ce573a" />
          <stop offset=".76" stop-color="#87234a" />
          <stop offset="1" stop-color="#ce83ae" />
        </linearGradient>
      </defs>
      {Array.from({ length: 34 }, (_, i) => (
        <path
          d={
            "M 0 " +
            (117 - i) +
            " C 120 " +
            (25 + i * 5) +
            " 148 " +
            (255 - i * 4) +
            " 275 " +
            (99 - i * 1.75) +
            " S 431 " +
            (198 - i * 5) +
            " 550 " +
            (59 + i * 2.2)
          }
          stroke="url(#d)"
          opacity=".57"
          stroke-width=".9"
        />
      ))}
      {[
        ["ଅ", 100, 83],
        ["ଓ", 284, 64],
        ["ଆ", 435, 110],
      ].map(([t, x, y], i) => (
        <g transform={"translate(" + x + " " + y + ")"}>
          <circle
            r={i === 1 ? 35 : 24}
            fill="#fbf9f5"
            stroke={i === 1 ? "#9b3d63" : "#dc967c"}
          />
          <text
            y={i === 1 ? 13 : 9}
            text-anchor="middle"
            font-size={i === 1 ? 35 : 25}
            fill="#852f52"
            font-family="Odia"
          >
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}
function make(i) {
  const text = samples[i][1];
  return { text, spans: suggest(tokenize(text)), name: samples[i][0] };
}
function App() {
  const [view, setView] = useState(0),
    [doc, setDoc] = useState(() => make(0)),
    [mode, setMode] = useState(0),
    [filter, setFilter] = useState(""),
    [modal, setModal] = useState(""),
    [selection, pick] = useState(null),
    [history, setHistory] = useState([]),
    [format, setFormat] = useState("text"),
    [error, warn] = useState(""),
    [last, notify] = useState("");
  const timer = useRef(null);
  const { text, name, spans } = doc;
  const tokens = useMemo(() => tokenize(text), [text]);
  const rows = useMemo(() => bio(tokens, spans), [tokens, spans]);
  const entityText = ({ from, to }) =>
    text.slice(tokens[from].start, tokens[to].end);
  const close = () => {
    setModal("");
    pick(null);
    warn("");
  };
  function load(next) {
    setDoc(next);
    setHistory((h) => [...h.slice(-19), doc]);
    setMode(0);
    setFilter("");
    close();
  }
  const tag = (s, type) => {
    load({ ...doc, spans: change(spans, s.from, s.to, type) });
  };
  const select = (s) => {
    pick(s);
    setModal("Annotate selection");
  };
  const input = () => {
    setFormat("text");
    setModal("Add text");
  };
  const changeView = (i) => {
    setView(i);
    window.scrollTo(0, 0);
  };
  function submit(e) {
    e.preventDefault();
    const raw = new FormData(e.currentTarget).get("text").trim();
    if (!raw) return warn("Add text to continue.");
    try {
      const obj =
        format === "bio"
          ? readBio(raw)
          : { text: raw, spans: suggest(tokenize(raw)) };
      load({ ...obj, name: format === "bio" ? "Imported BIO" : "Custom text" });
    } catch (err) {
      warn(err.message);
    }
  }
  function exportData(fmt) {
    const data =
      fmt === "json"
        ? JSON.stringify(
            {
              text,
              entities: spans.map((s) => ({
                text: entityText(s),
                label: s.type,
                start: tokens[s.from].start,
                end: tokens[s.to].end,
              })),
              tokens: rows,
            },
            null,
            2,
          )
        : rows
            .map(
              (t, i) =>
                (i && text.slice(rows[i - 1].end, t.start).includes("\n")
                  ? "\n"
                  : "") +
                t.word +
                " " +
                t.tag,
            )
            .join("\n") + "\n";
    download(
      "odia-annotation." + fmt,
      data,
      fmt === "json" ? "application/json" : "text/plain",
    );
    close();
    notify("Exported " + fmt.toUpperCase() + " file");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 2600);
  }
  const marked = [];
  let pos = 0;
  for (const s of spans) {
    const a = tokens[s.from].start,
      b = tokens[s.to].end;
    marked.push(
      text.slice(pos, a),
      <button
        class={"marked" + (filter && filter !== s.type ? " faded" : "")}
        style={theme(s.type)}
        onClick={() => select(s)}
      >
        {text.slice(a, b)}
        <span>{s.type}</span>
      </button>,
    );
    pos = b;
  }
  marked.push(text.slice(pos));
  return (
    <>
      <header class="top">
        <div class="shell between">
          <button class="brand" onClick={() => changeView(0)}>
            <span lang="or">ଓ</span>Odia Clinical NER
          </button>
          <nav>
            {views.map((v, i) => (
              <button
                class={i === view ? "active" : ""}
                aria-pressed={i === view}
                onClick={() => changeView(i)}
              >
                {v}
              </button>
            ))}
          </nav>
          <button class="about" onClick={() => setModal("Project notes")}>
            <BookOpen />
            Project notes
          </button>
        </div>
      </header>
      <main class="shell">
        <section class="hero">
          <div>
            <p class="eyebrow">
              Clinical NLP <i /> Odia language
            </p>
            <h1>{views[view]}</h1>
            <p>
              {
                [
                  "Identify and label clinical entities in Odia text.",
                  "Explore the team’s findings and the separate MuRIL training run.",
                  "Explore the corpus and the seven entity types used for annotation.",
                ][view]
              }
            </p>
          </div>
          <Ribbon />
        </section>
        {view === 0 ? (
          <>
            <div class="toolbar between wrap">
              <div class="row wrap">
                <button
                  class="btn sample"
                  onClick={() => setModal("Choose an example")}
                >
                  <FileText />
                  {name}
                  <ChevronDown />
                </button>
                <button class="new" onClick={input}>
                  <Plus />
                  Add text
                </button>
              </div>
              <div class="row">
                <button
                  class="square"
                  title="Undo last change"
                  aria-label="Undo last change"
                  disabled={!history.length}
                  onClick={() => {
                    setDoc(history.at(-1));
                    setHistory(history.slice(0, -1));
                    setFilter("");
                    setMode(0);
                  }}
                >
                  <Undo2 />
                </button>
                <button
                  class="btn primary"
                  onClick={() => setModal("Export annotations")}
                >
                  <Download />
                  Export
                  <ChevronDown />
                </button>
              </div>
            </div>
            <div class="workspace">
              <section class="panel editor">
                <div class="between edithead wrap">
                  <div>
                    <h2>Clinical text</h2>
                    <small class="hint">
                      {name === "Imported BIO"
                        ? "Imported annotations"
                        : "Dictionary-assisted labels"}
                    </small>
                  </div>
                  <div class="seg">
                    {["Highlights", "BIO tags"].map((m, i) => (
                      <button
                        class={mode === i ? "pressed" : ""}
                        onClick={() => setMode(i)}
                      >
                        {i ? <Braces /> : <Highlighter />}
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                {!mode ? (
                  <>
                    <div class="note" lang="or">
                      {marked}
                    </div>
                    <div class="between notefoot wrap">
                      <small>
                        {tokens.length} tokens &nbsp; · &nbsp; {spans.length}{" "}
                        entities
                      </small>
                      <button
                        onClick={() => {
                          pick({ from: 0, to: 0 });
                          setModal("Annotate selection");
                        }}
                      >
                        <Plus />
                        Label tokens
                      </button>
                    </div>
                  </>
                ) : (
                  <div class="biolist">
                    <div class="brow cap">
                      <span>Index</span>
                      <span>Token</span>
                      <span>BIO tag</span>
                      <span>Entity</span>
                    </div>
                    {rows.map(({ word, tag }, i) => {
                      const type = tag.slice(2);
                      return (
                        <button
                          class="brow"
                          onClick={() =>
                            select(
                              spans.find((s) => i >= s.from && i <= s.to) || {
                                from: i,
                                to: i,
                              },
                            )
                          }
                        >
                          <small>{i + 1}</small>
                          <span lang="or">{word}</span>
                          <b style={type ? theme(type) : {}}>{tag}</b>
                          <small>{lookup[type]?.[1] || "Outside"}</small>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div class="legend">
                  <div class="between">
                    <h3>Entity types</h3>
                    {filter && (
                      <button onClick={() => setFilter("")}>Show all</button>
                    )}
                  </div>
                  <div class="row wrap">
                    {kinds.map(([id, title]) => (
                      <button
                        style={theme(id)}
                        aria-pressed={filter === id}
                        onClick={() => {
                          setFilter(id === filter ? "" : id);
                          setMode(0);
                        }}
                      >
                        <i />
                        {title}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              <section class="panel entities">
                <div class="between">
                  <h2>
                    {filter ? lookup[filter][1] : "Entity list"}{" "}
                    <small>
                      {spans.filter((s) => !filter || s.type === filter).length}
                    </small>
                  </h2>
                  <Tags size={18} />
                </div>
                <div class="entityscroll">
                  {spans
                    .filter((s) => !filter || s.type === filter)
                    .map((s) => (
                      <button
                        class="entity"
                        style={theme(s.type)}
                        onClick={() => select(s)}
                      >
                        <i />
                        <span lang="or">{entityText(s)}</span>
                        <b>{s.type}</b>
                        <ChevronRight />
                      </button>
                    ))}
                  {!spans.some((s) => !filter || s.type === filter) && (
                    <p class="empty">
                      No matching labels. Use Label tokens to add one.
                    </p>
                  )}
                </div>
              </section>
            </div>
            <aside class="foot row">
              <Info size={17} />
              <p>
                Suggestions use a small local dictionary. Select a highlight to
                edit it. No trained model runs here. Use fictional text only.
              </p>
            </aside>
          </>
        ) : view === 1 ? (
          <Results />
        ) : (
          <Dataset />
        )}
        <footer class="between wrap">
          <span>Odia Clinical NER · Research project</span>
          <button onClick={() => setModal("Project notes")}>
            About the team <ArrowUpRight />
          </button>
        </footer>
      </main>
      {last && (
        <div class="toast" role="status">
          {last}
        </div>
      )}
      {modal && (
        <Modal key={modal} title={modal} close={close}>
          {modal === "Choose an example" && (
            <>
              {samples.map(([t, ex], i) => (
                <button class="example" onClick={() => load(make(i))}>
                  <span>
                    {t}
                    <small lang="or">{ex.slice(0, 42)}…</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
              <p class="sub">
                These fictional examples illustrate the labels. You can undo
                switching examples.
              </p>
            </>
          )}
          {modal === "Add text" && (
            <form onSubmit={submit}>
              <div class="seg">
                {["text", "bio"].map((f) => (
                  <button
                    type="button"
                    class={f === format ? "pressed" : ""}
                    onClick={() => {
                      setFormat(f);
                      warn("");
                    }}
                  >
                    {f === "text" ? "Odia text" : "BIO import"}
                  </button>
                ))}
              </div>
              <label>
                {format === "text"
                  ? "Enter fictional Odia text"
                  : "One token and BIO label per line"}
                <textarea
                  key={format}
                  lang="or"
                  name="text"
                  rows="6"
                  maxLength={format === "text" ? 5000 : 30000}
                  required
                  placeholder={
                    format === "text"
                      ? "ଏଠାରେ ଲେଖନ୍ତୁ…"
                      : "ସୁନୀତା B-PER\nଦାସ I-PER\nଆଜି O"
                  }
                />
              </label>
              <small>
                Text stays in this tab. Do not use real patient data.
              </small>
              {error && (
                <p role="alert" class="error">
                  {error}
                </p>
              )}
              <div class="actions">
                <button type="button" class="btn" onClick={close}>
                  Cancel
                </button>
                <button class="btn primary">
                  {format === "text" ? "Suggest labels" : "Import annotations"}
                  <ArrowRight />
                </button>
              </div>
            </form>
          )}
          {modal === "Export annotations" && (
            <>
              <p>
                Export {tokens.length} tokens and {spans.length} entities.
              </p>
              {[
                ["bio", "BIO text", "One token and label per line"],
                ["json", "JSON", "Includes text, labels and UTF-16 offsets"],
              ].map(([fmt, title, info]) => (
                <button class="example" onClick={() => exportData(fmt)}>
                  <span>
                    {title}
                    <small>{info}</small>
                  </span>
                  <FileDown />
                </button>
              ))}
            </>
          )}
          {selection && (
            <>
              <small>
                Select the first and last token, then choose a label. This
                replaces overlapping labels.
              </small>
              <div class="row">
                {["from", "to"].map((k) => (
                  <label>
                    {k === "from" ? "First token" : "Last token"}
                    <select
                      lang="or"
                      value={selection[k]}
                      onChange={(e) => {
                        const n = +e.currentTarget.value;
                        pick({
                          ...selection,
                          [k]: n,
                          ...(k === "from" && n > selection.to
                            ? { to: n }
                            : {}),
                        });
                      }}
                    >
                      {tokens.map((t, i) => (
                        <option
                          disabled={k === "to" && i < selection.from}
                          value={i}
                          selected={selection[k] === i}
                        >
                          {i + 1}. {t.word}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <p class="quote" lang="or">
                {entityText(selection)}
              </p>
              <div class="choices">
                {kinds.map(([id, title]) => (
                  <button style={theme(id)} onClick={() => tag(selection, id)}>
                    <i />
                    {title}
                    {selection.type === id && <Check />}
                  </button>
                ))}
              </div>
              <div class="actions">
                <button class="danger" onClick={() => tag(selection, null)}>
                  <Trash2 />
                  Clear label
                </button>
              </div>
            </>
          )}
          {modal === "Project notes" && (
            <>
              <p>
                <strong>
                  Named Entity Recognition on Clinical Data for Odia Language
                </strong>
              </p>
              <p>
                June 2025 · Institute of Technical Education and Research,
                Siksha ‘O’ Anusandhan, Bhubaneswar
              </p>
              <p>
                Our team compared IndicBERT, MuRIL, XLM-RoBERTa-base and
                XLM-RoBERTa-large for identifying entities in Odia clinical
                text.
              </p>
              <p>
                Aprameya Pattnaik conducted the literature review and compiled
                the technical documentation and experimental results. Bishwa
                Nath Giri, Lokanath Senapati and Prabhupad Pattanaik worked on
                annotation, modelling, training and validation.
              </p>
              <p class="sub">
                This interactive companion uses fictional examples and editable
                dictionary matches. Results are transcribed from the project
                report and the separate Colab notebook. This is a research
                demonstration for annotation, not a clinical tool.
              </p>
              <div class="actions">
                <button
                  class="btn primary"
                  onClick={() => {
                    close();
                    changeView(1);
                  }}
                >
                  See model results <ArrowRight />
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
function Stats({ values }) {
  return (
    <div class="stats">
      {values.map(([label, n]) => (
        <div>
          <small>{label}</small>
          <strong>{n}</strong>
        </div>
      ))}
    </div>
  );
}
function Results() {
  const [index, setIndex] = useState(6);
  const epoch = results.epochs[index];
  return (
    <div class="research">
      <section class="panel">
        <div class="eyebrow">Team report · June 2025</div>
        <h2>XLM-RoBERTa-large</h2>
        <p>
          The strongest model in the team’s comparison with IndicBERT, MuRIL and
          XLM-RoBERTa-base.
        </p>
        <Stats
          values={[
            ["Precision", "0.93"],
            ["Recall", "0.85"],
            ["F1 score", "0.89"],
          ]}
        />
      </section>
      <section class="panel">
        <div class="eyebrow">Separate notebook · Validation</div>
        <h2>MuRIL large cased</h2>
        <p>
          Ten epochs using Hugging Face Transformers and seqeval. Choose an
          epoch to inspect it. This run used a different sentence count, so its
          F1 scores are not directly comparable to the team benchmark.
        </p>
        <div class="chart">
          {results.epochs.map(([n, , , , f], i) => (
            <button
              onClick={() => setIndex(i)}
              aria-pressed={index === i}
              title={"Epoch " + n + " · F1 " + f}
            >
              <small>{(f * 100).toFixed(1)}</small>
              <span style={{ height: (f - 0.89) * 2400 + "px" }} />
              <b>{n}</b>
            </button>
          ))}
        </div>
        <small>
          Validation F1 (%) by epoch · bars start at 89% · peak at epoch 7
        </small>
        <Stats
          values={[
            ["Epoch", epoch[0]],
            ["F1", epoch[4].toFixed(4)],
            ["Precision", epoch[5].toFixed(4)],
            ["Recall", epoch[6].toFixed(4)],
          ]}
        />
      </section>
      <section class="panel">
        <div class="eyebrow">MuRIL notebook · Test set</div>
        <h2>Token classification</h2>
        <p>
          On 689 test sentences, token accuracy was 91.55% and weighted token F1
          was 0.9131. Both include the outside tag. The model missed all eight
          I-BOD tokens. I-LOC had no test examples in the printed report.
        </p>
        <div class="table">
          <table>
            <thead>
              <tr>
                {["Tag", "Precision", "Recall", "F1", "Support"].map((t) => (
                  <th>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.report.map((row) => (
                <tr>
                  {row.map((x) => (
                    <td>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
function Dataset() {
  return (
    <div class="research">
      <section class="panel">
        <div class="eyebrow">Team report</div>
        <h2>Odia clinical corpus</h2>
        <Stats
          values={[
            ["Sentences", "6,980"],
            ["Tokens", "87,517"],
            ["Entity types", 7],
          ]}
        />
        <p>
          The team manually labelled person names, diseases, symptoms,
          medications, treatments, anatomical locations and body parts. The
          eighth category, O, marks text outside an entity.
        </p>
      </section>
      <section class="panel">
        <div class="eyebrow">MuRIL notebook</div>
        <h2>6,886 sentences in this run</h2>
        <p>
          The notebook loaded a BIO file with fewer sentences than the report
          describes. The sources do not explain the difference.
        </p>
        <Stats
          values={[
            ["Training", "5,508"],
            ["Validation", "689"],
            ["Test", "689"],
          ]}
        />
        <h3>Label counts before tokenization</h3>
        <p>
          B marks the beginning of an entity and I marks subsequent words in
          that entity. The notebook also counted 46,465 outside tokens.
        </p>
        <div class="table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Code</th>
                <th>Beginning</th>
                <th>Inside</th>
              </tr>
            </thead>
            <tbody>
              {kinds.map(([k, t]) => (
                <tr style={theme(k)}>
                  <td>
                    <i />
                    {t}
                  </td>
                  <td>{k}</td>
                  <td>{fixed(results.counts["B-" + k])}</td>
                  <td>{fixed(results.counts["I-" + k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
render(<App />, document.getElementById("root"));
