import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, ShieldCheck } from "lucide-react";
import { askAnalyst, fetchLiveStatus, publicDemo } from "../lib/runtime.js";
import { suggestions } from "../lib/guided.js";
import { analystTools } from "../deck/Slides.jsx";

const label = (key) => key.replace(/([A-Z])/g, " $1").toLowerCase();
function Value({ value }) {
  if (Array.isArray(value))
    return typeof value[0] === "object" ? (
      <div className="evidence-table" data-scroll>
        <table>
          <thead>
            <tr>
              {Object.keys(value[0]).map((key) => (
                <th key={key}>{label(key)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {value.map((row, index) => (
              <tr key={index}>
                {Object.values(row).map((cell, at) => (
                  <td key={at}>{String(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <ul>
        {value.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  return (
    <span>
      {typeof value === "boolean" ? (value ? "yes" : "no") : String(value)}
    </span>
  );
}

export default function Analyst() {
  const [question, setQuestion] = useState("");
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const end = useRef(null);
  useEffect(() => {
    fetchLiveStatus().then(setLive);
  }, []);
  useEffect(() => {
    if (log.length)
      end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [log]);
  async function ask(text) {
    if (busy) return;
    setBusy(true);
    setQuestion("");
    try {
      const reply = await askAnalyst(text);
      setLog((current) => [...current, { question: text, reply }]);
    } catch (error) {
      setLog((current) => [
        ...current,
        { question: text, error: error.message },
      ]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="analyst">
      <header className="analyst-intro">
        <h1>Ask the study analyst</h1>
        <p>
          {live
            ? "Live mode: a language model chooses the tools and writes the answer. It can be wrong, so check the evidence."
            : "Guided mode: fixed rules choose a calculation and a template explains it. No AI model is called."}
        </p>
      </header>
      <section className="analyst-side">
        <h2>Try a question</h2>
        <ul className="prompt-list">
          {suggestions.map((text) => (
            <li key={text}>
              <button type="button" disabled={busy} onClick={() => ask(text)}>
                {text}
              </button>
            </li>
          ))}
        </ul>
        <h2>What it can use</h2>
        <ul className="tool-list">
          {analystTools.map(([name, text]) => (
            <li key={name}>
              <code>{name}</code>
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p className="analyst-limit">
          <ShieldCheck size={20} />
          <span>
            Read-only. It cannot browse, run code, send messages, release
            rewards or change data. It uses the default study data, not the
            values you set in the lab.
          </span>
        </p>
      </section>
      <section className="chat">
        <header>
          <Bot size={20} />
          <strong>{live ? "Live AI analyst" : "Guided analyst"}</strong>
          <span>
            {live
              ? "Model connected on your own server"
              : publicDemo
                ? "Runs in your browser"
                : "No API key configured"}
          </span>
        </header>
        <div className="chat-log" aria-live="polite">
          {!log.length && (
            <div className="chat-empty">
              <Bot size={34} />
              <h2>Start with a question about the study</h2>
              <p>
                You can include your own assumptions, for example 20%
                participation and 35% incrementality.
              </p>
            </div>
          )}
          {log.map((item, index) => (
            <article key={index} className="turn">
              <p className="turn-question">{item.question}</p>
              {item.error ? (
                <p className="turn-error" role="alert">
                  {item.error}
                </p>
              ) : (
                <div className="turn-answer">
                  <small>{item.reply.topic}</small>
                  <p>{item.reply.answer}</p>
                  <ol className="turn-steps">
                    {item.reply.steps.map((step, at) => (
                      <li key={at}>{step}</li>
                    ))}
                  </ol>
                  {item.reply.tools.map((tool, at) => (
                    <details
                      key={at}
                      open={at === 0 && index === log.length - 1}
                    >
                      <summary>
                        Evidence from <code>{tool.name}</code>
                      </summary>
                      <dl>
                        {Object.entries(tool.result).map(([key, value]) => (
                          <div
                            key={key}
                            className={Array.isArray(value) ? "is-wide" : ""}
                          >
                            <dt>{label(key)}</dt>
                            <dd>
                              <Value value={value} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ))}
                  <footer>{item.reply.label}</footer>
                </div>
              )}
            </article>
          ))}
          <span ref={end} />
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (question.trim().length >= 4) ask(question.trim());
          }}
        >
          <label className="sr-only" htmlFor="question">
            Your question
          </label>
          <input
            id="question"
            value={question}
            maxLength={1200}
            autoComplete="off"
            placeholder="Ask about the mix, the ranking or the pilot"
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button
            type="submit"
            aria-label="Ask"
            disabled={busy || question.trim().length < 4}
          >
            <ArrowUp size={20} />
          </button>
        </form>
      </section>
    </main>
  );
}
