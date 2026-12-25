import { AppError } from "./errors";
import { MonitorInput } from "./types";
import { readText } from "./validation";

// Any of the four fields may be missing, and each may hold anything.
type RawInput = Partial<Record<keyof MonitorInput, unknown>>;

// "expectedStatus" , "slowMs" and give def vals
const DEFAULTS: Readonly<Pick<MonitorInput, "expectedStatus" | "slowMs">> = {
  expectedStatus: 200,
  slowMs: 1000,
};

export function readUrl(value: unknown): URL {
  const text = readText(value, "URL", 1, 500);
  // sometimes, ppl include, google.com direct
  const withProtocol = text.includes("://") ? text : `https://${text}`;
  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new AppError(400, "This is not a valid URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AppError(400, "Only http and https addresses can be checked");
  }
  url.hash = "";
  return url;
}

// A form sends text, so convert first and check then.
function readNumber(value: unknown, label: string, min: number, max: number): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new AppError(400, `${label} must be between ${min} and ${max}`);
  }
  return number;
}

export function readMonitorInput(body: unknown): MonitorInput {
  // body overwrite defaults
  const raw: RawInput = { ...DEFAULTS, ...(body as RawInput) };
  const url = readUrl(raw.url);
  return {
    name: raw.name ? readText(raw.name, "Name", 1, 60) : url.hostname,
    url: url.toString(),
    expectedStatus: readNumber(raw.expectedStatus, "Expected status", 100, 599),
    slowMs: readNumber(raw.slowMs, "Slow after", 100, 5000),
  };
}
