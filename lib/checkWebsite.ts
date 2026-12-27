import axios from "axios";
import { globalHttpAgent, globalHttpsAgent } from "request-filtering-agent";
import { MAX_KB, MAX_MS, type Facts } from "./types";

// SSRF protection: these two agents refuse private addresses like 192.168.1.1
// Server-Side Request Forgery (SSRF) is a web security flaw where an attacker tricks a server into making network requests to places it shouldn't—usually inside its own private network.
// On my own computer it is off, because the mock websites run on localhost.

// main work done by request-filtering-agent, checks IP before connection
const allowLocal = process.env.ALLOW_LOCAL_URLS === "true";

// agent is one that connect to a website
// httpAgent	:: http:// wali websites ke liye
// httpsAgent	:: https:// wali websites ke liye

// 1. URL mila              meri-site.com
// 2. DNS se poocha         "iski IP kya hai?"
// 3. IP mili               142.250.1.1  ya  192.168.1.1
// 4. IP check ki           public ya private?

// hacker trying to be smart to get my private credntials(ROUTER ke) of router via my server
const agents = allowLocal ? {} : { httpAgent: globalHttpAgent, httpsAgent: globalHttpsAgent };

// Opens a website once and measures it.
// Gives the facts, or an error text if this website can not be measured.
export async function checkWebsite(url: string): Promise<Facts | string> {
  const start = Date.now();

  try {
    const response = await axios.get(url, {
      ...agents, // thorws error message
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ApiDoctor)", "Accept-Encoding": "gzip, br" }, // "you may send it compressed" :: Accept-Encoding
      timeout: 5000, // wait 5 seconds at most
      validateStatus: () => true, // do not throw for 404 or 500
      responseType: "arraybuffer", // to measure the size
      decompress: false, // keep the page as it was sent
    });
    const totalMs = Date.now() - start;
    const statusCode = response.status;

    // The website is online, but it does not let programs in. We only see its block page.
    if ([401, 403, 429].includes(statusCode)) {
      return "This website blocks automatic checks, so we can not measure it";
    }

    // 400 and higher means error, for example 404 or 500
    if (statusCode >= 400) return down(statusCode, totalMs);

    const finalUrl: string = response.request.res.responseUrl; // the address after all redirects
    const https = finalUrl.startsWith("https");
    const compressed = Boolean(response.headers["content-encoding"]); // is data compressed?
    const sizeKb = Math.ceil(response.data.length / 1024); // we are only measuring size of HTML file not Js

    // 5 questions, 20 points for every yes
    let score = 20; // 1. it opens
    if (totalMs <= MAX_MS) score += 20;
    if (sizeKb <= MAX_KB) score += 20;
    if (https) score += 20;
    if (compressed) score += 20;

    const status = totalMs <= MAX_MS ? "UP" : "SLOW";
    return { status, statusCode, totalMs, sizeKb, https, compressed, score };
  } catch (error) {
    const message = String(error);
    if (message.includes("is not allowed")) return "Private addresses are not allowed"; // SSRF
    if (message.includes("ENOTFOUND")) return "This website does not exist";
    return down(null, Date.now() - start); // it exists, but it did not open
  }
}

// A website that does not open gets 0 points, and there is nothing else to measure.
function down(statusCode: number | null, totalMs: number): Facts {
  return { status: "DOWN", statusCode, totalMs, sizeKb: 0, https: false, compressed: false, score: 0 };
}
