import axios from "axios";
import { globalHttpAgent, globalHttpsAgent } from "request-filtering-agent";
import type { Facts } from "./types";

// SSRF protection: these two agents refuse private addresses like 192.168.1.1
// On my own computer it is off, because the mock websites run on localhost.
const allowLocal = process.env.ALLOW_LOCAL_URLS === "true";
const agents = allowLocal ? {} : { httpAgent: globalHttpAgent, httpsAgent: globalHttpsAgent };

// Opens a website and gives the facts. Gives null if we can not open this address at all.
export async function checkWebsite(url: string): Promise<Facts | null> {
  const start = Date.now();

  try {
    const response = await axios.get(url, {
      ...agents,
      timeout: 5000, // wait 5 seconds at most
      validateStatus: () => true, // do not throw for 404 or 500
      responseType: "arraybuffer", // to measure the size
      decompress: false, // to see if it was compressed
    });

    const totalMs = Date.now() - start;
    const works = response.status < 400;
    const fast = totalMs <= 2000;
    const https = url.startsWith("https");
    const compressed = Boolean(response.headers["content-encoding"]);
    const sizeKb = Math.ceil(response.data.length / 1024);
    const small = sizeKb <= 2000;
    const safeHeaders = Boolean(response.headers["x-frame-options"]); // only saved, not used for the score

    // 5 questions, 20 points for every yes
    let score = 0;
    if (works) score += 20;
    if (fast) score += 20;
    if (https) score += 20;
    if (compressed) score += 20;
    if (small) score += 20;

    let status: Facts["status"] = "UP";
    if (!fast) status = "SLOW";
    if (!works) {
      status = "DOWN";
      score = 0;
    }

    return { status, statusCode: response.status, totalMs, sizeKb, https, compressed, safeHeaders, score };
  } catch (error) {
    const message = String(error);
    if (message.includes("is not allowed")) return null; // private address (SSRF)
    if (message.includes("ENOTFOUND")) return null; // no website with this name

    // The website exists, but it did not answer.
    const totalMs = Date.now() - start;
    return { status: "DOWN", statusCode: null, totalMs, sizeKb: 0, https: false, compressed: false, safeHeaders: false, score: 0 };
  }
}
