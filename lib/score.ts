import type { Measurement } from "./measure";
import type { CheckStatus } from "./types";

export function decideStatus(result: Measurement): CheckStatus {
  if (result.statusCode === null || result.statusCode >= 400) {
    return "DOWN";
  }
  return result.totalMs > 1000 ? "SLOW" : "UP";
}

// Together at most 100 points.
export function giveScore(result: Measurement, status: CheckStatus): number {
  if (status === "DOWN") return 0;

  let score = 40; // the site answered
  if (result.totalMs <= 1000) score += 20;
  else if (result.totalMs <= 3000) score += 5;
  if (result.https) score += 10;
  if (result.compression) score += 5;
  if (result.caching) score += 5;
  score += 20 - 5 * result.missingHeaders.length; // 5 points for each of the four headers
  return score;
}
