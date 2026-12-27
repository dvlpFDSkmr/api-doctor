import OpenAI from "openai";
import { MAX_KB, MAX_MS, type Report } from "./types";

// Sends a question and some data to the AI, gives back its answer as text.
export async function askAi(question: string, data: object) {
  const client = new OpenAI({
    apiKey: process.env.AI_API_KEY,
    baseURL: process.env.AI_BASE_URL, // opeanAI package sent on google gemini
    timeout: 15000,
    maxRetries: 1,
  });

  const answer = await client.chat.completions.create({
    model: process.env.AI_MODEL ?? "",
    reasoning_effort: "low", // think less, answer faster
    messages: [{ role: "user", content: question + "\n\nData: " + JSON.stringify(data) }],
  });
  // answer comes in list pick first one
  return answer.choices[0].message.content ?? ""; 
}

const REPORT_QUESTION = `You are a web expert. Explain the result of this website check to the owner in simple words.
Answer only with JSON in this form:
{
  "summary": "1 or 2 short sentences",
  "causes": ["1 to 3 probable causes, or an empty list if the status is UP"],
  "fixes": [{ "title": "short instruction", "how": "1 or 2 sentences" }]
}
Give 1 to 3 fixes, the most important first. Never invent numbers.

What the data means:
- totalMs: time to get the page. Good is ${MAX_MS} or less.
- sizeKb: size of the HTML file only, without pictures. Good is ${MAX_KB} or less.
- https and compressed: good is true.
- If the status is DOWN, only status and statusCode were measured. statusCode null means it did not open at all.`;

// We show this when the AI does not answer.
const DEFAULT_REPORT: Report = {
  byAi: false,
  summary: "This is standard advice. The score and the measurements on this page are real.",
  causes: ["Not known, because the AI could not answer"],
  fixes: [
    { title: "Look at the red crosses", how: "Each one costs 20 points." },
    { title: "Read the server log", how: "Look for errors at the time of this check." },
  ],
};

export async function writeReport(facts: object): Promise<Report> {
  try {
    const text = await askAi(REPORT_QUESTION, facts);
    const json = text.replace("```json", "").replace("```", ""); // the AI often adds these marks
    const data = JSON.parse(json); // text to object
    if (!data.summary || !data.causes || !data.fixes) return DEFAULT_REPORT;
    return { byAi: true, ...data };
  } catch (error) {
    console.log("[ai]", error);
    return DEFAULT_REPORT;
  }
}
