import axios from "axios";
import { RequestFilteringHttpAgent, RequestFilteringHttpsAgent } from "request-filtering-agent";
import { AppError } from "./errors";

// These two agents refuse private addresses such as 192.168.1.1.
const options = { allowPrivateIPAddress: process.env.ALLOW_LOCAL_URLS === "true" };
const agents = {
  httpAgent: new RequestFilteringHttpAgent(options),
  httpsAgent: new RequestFilteringHttpsAgent(options),
};

// Visits a website and writes down the facts.
export async function checkWebsite(url: string) {
  const start = Date.now();
  try {
    const { status, data, headers } = await axios.get(url, {
      ...agents,
      proxy: false,
      signal: AbortSignal.timeout(5000), // give up after 5 seconds
      validateStatus: () => true, // a 404 or 503 is a result too, not an error
      responseType: "arraybuffer",
      decompress: false,
    });
    return addScore({
      statusCode: status,
      totalMs: Date.now() - start,
      sizeKb: Math.ceil(data.length / 1024),
      https: url.startsWith("https"),
      compressed: Boolean(headers["content-encoding"]),
      safeHeaders: Boolean(headers["x-frame-options"] && headers["x-content-type-options"]),
    });
  } catch (error) {
    if (String(error).includes("is not allowed")) throw new AppError(400, "Private addresses are not allowed");
    if (axios.isAxiosError(error) && error.code === "ENOTFOUND")
      throw new AppError(400, "This website does not exist. Check the spelling.");
    return addScore({
      statusCode: null,
      totalMs: Date.now() - start,
      sizeKb: 0,
      https: false,
      compressed: false,
      safeHeaders: false,
    });
  }
}

type Facts = {
  statusCode: number | null;
  totalMs: number;
  sizeKb: number;
  https: boolean;
  compressed: boolean;
  safeHeaders: boolean;
};

// The rules. Together at most 100 points.
function addScore(facts: Facts) {
  if (facts.statusCode === null || facts.statusCode >= 400) return { ...facts, status: "DOWN" as const, score: 0 };

  const isFast = facts.totalMs <= 1000;
  let score = 40; // the website works
  if (isFast) score += 20;
  if (facts.https) score += 20;
  if (facts.compressed) score += 10;
  if (facts.safeHeaders) score += 10;
  return { ...facts, status: isFast ? ("UP" as const) : ("SLOW" as const), score };
}
