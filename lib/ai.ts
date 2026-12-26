import OpenAI from "openai";
import type { Report } from "./types";

// Sends instructions and data to the AI. Returns its answer as text.
export async function askAi(instructions: string, data: object): Promise<string> {
  const client = new OpenAI({ apiKey: process.env.AI_API_KEY, baseURL: process.env.AI_BASE_URL, timeout: 15_000, maxRetries: 1 });
  const answer = await client.chat.completions.create({
    model: process.env.AI_MODEL ?? "",
    reasoning_effort: "low", // think less, answer faster
    messages: [
      { role: "system", content: instructions },
      { role: "user", content: JSON.stringify(data) },
    ],
  });
  return answer.choices[0].message.content ?? "";
}

const REPORT_PROMPT = `You are a web expert. You get the result of one website check as JSON.
Explain it to the owner in simple words. Answer only with JSON in this form:
{
  "summary": "1 or 2 short sentences",
  "details": "4 or 5 sentences: what was measured and what it means for visitors",
  "causes": ["1 to 3 probable causes"],
  "fixes": [{ "title": "short instruction", "how": "1 or 2 sentences" }]
}
Give 2 to 4 fixes, the most important first. Never invent numbers.`;

// Plan B, if the AI does not answer.
const STANDARD_REPORT: Report = {
  byAi: false,
  summary: "The AI is not available right now, so this is standard advice.",
  details: "The measurements and the score on this page are real. Only the explanation is missing. Check the website again in a few minutes to get it.",
  causes: ["Not known, because the AI could not answer"],
  fixes: [
    { title: "Look at the red values", how: "Each red value in the measurements costs points." },
    { title: "Read the server log", how: "Look for errors at the time of this check." },
  ],
};

export async function writeReport(facts: object): Promise<Report> {
  try {
    const text = await askAi(REPORT_PROMPT, facts);

    // The AI may write words around the JSON, so cut it out first.
    const data = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    if (!data.summary || !data.details || !Array.isArray(data.causes) || !Array.isArray(data.fixes)) throw new Error("Incomplete answer");
    return { byAi: true, summary: data.summary, details: data.details, causes: data.causes, fixes: data.fixes };
  } catch (error) {
    console.error("[ai]", error);
    return STANDARD_REPORT;
  }
}
