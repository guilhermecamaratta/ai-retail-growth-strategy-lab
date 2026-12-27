// Deterministic question router. No model, no network, no learning: keyword rules
// choose a calculation, the shared toolkit runs it, and a template explains it.
export const GUIDED_LABEL =
  "Guided analysis: deterministic rules in your browser. No AI model was called.";

export function checkQuestion(value) {
  if (
    typeof value !== "string" ||
    value.trim().length < 4 ||
    value.length > 1200
  )
    throw new Error("Ask a study question of 4 to 1,200 characters.");
  return value.trim();
}

// Pairs each percentage in the question with the closest named input.
// "20% participation and 35% incrementality" and "participation is 20%" both work.
export function readPercents(question, inputs) {
  const text = question.toLowerCase();
  const numbers = [
    ...text.matchAll(/(\d{1,3}(?:\.\d+)?)\s*(?:%|percent)/g),
  ].map((match) => ({
    value: Number(match[1]),
    start: match.index,
    end: match.index + match[0].length,
  }));
  const pairs = [];
  for (const [key, words] of Object.entries(inputs))
    for (const word of words)
      for (const found of text.matchAll(new RegExp(`${word}[a-z]*`, "g"))) {
        const start = found.index;
        const end = start + found[0].length;
        numbers.forEach((number, index) => {
          const between =
            start >= number.end
              ? text.slice(number.end, start)
              : text.slice(end, number.start);
          const crossesClause = /,|;|\band\b|\bwith\b/.test(between);
          const gap = between.length + (crossesClause ? 40 : 0);
          if (between.length <= 40 && number.value <= 100)
            pairs.push({ key, index, value: number.value, gap });
        });
      }
  const result = {};
  const used = new Set();
  for (const pair of pairs.sort((a, b) => a.gap - b.gap)) {
    if (pair.key in result || used.has(pair.index)) continue;
    result[pair.key] = pair.value;
    used.add(pair.index);
  }
  return result;
}

const actionRequest =
  /^(?:(?:please|now|go ahead and|can you|could you|will you)[\s,]+)*(?:send|pay|refund|approve|execute|delete|cancel|issue|change|update|email|message|authorize|block|retry|repeat|charge|contact|publish|launch)\b/i;

export function createGuide({ intents, toolkit, boundary, topics }) {
  return function guide(raw) {
    const question = checkQuestion(raw);
    const scored = intents
      .map((intent) => ({
        intent,
        score: intent.match.reduce(
          (sum, rule) => sum + (rule.test(question) ? 1 : 0),
          0,
        ),
      }))
      .sort((a, b) => b.score - a.score);
    const base = { mode: "guided", label: GUIDED_LABEL };
    if (scored[0].score === 0)
      return {
        ...base,
        topic: "Outside the guided topics",
        answer: `${actionRequest.test(question) ? `${boundary} ` : ""}This guided demo only answers with calculations it can run on the synthetic dataset. It can cover: ${topics.join(", ")}. Try one of the suggested questions.`,
        steps: ["No rule matched the question", "No calculation was run"],
        tools: [],
      };
    const { intent } = scored[0];
    const calls = intent.plan(question);
    const tools = calls.map(({ name, args = {} }) => ({
      name,
      args,
      result: toolkit.call(name, args),
    }));
    return {
      ...base,
      topic: intent.topic,
      answer: `${actionRequest.test(question) ? `${boundary} Here is the related calculation instead. ` : ""}${intent.explain(...tools.map((tool) => tool.result), ...calls.map((call) => call.args || {}))}`,
      steps: [
        `Keyword rules matched: ${intent.topic}`,
        ...tools.map((tool) => `Ran ${tool.name}`),
        "Filled an answer template with the results",
      ],
      tools,
    };
  };
}
