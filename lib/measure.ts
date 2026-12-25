// what a measurement looks like. The names are the same as in the table Check

export interface Measurement {
  statusCode: number | null;
  firstByteMs: number | null;
  totalMs: number;
  error: string | null;
  https: boolean;
  redirected: boolean;
  sizeKb: number;
  compression: string | null;
  caching: string | null;
  missingHeaders: string[];
}

const SECURITY_HEADERS = [
  "content-security-policy",
  "strict-transport-security",
  "x-frame-options",
  "x-content-type-options",
];

export async function measure(url: string): Promise<Measurement> {
  const start = Date.now();

  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    const firstByteMs = Date.now() - start;

    const body = await response.arrayBuffer();
    const totalMs = Date.now() - start;

    return {
      statusCode: response.status,
      firstByteMs,
      totalMs,
      error: null,
      https: response.url.startsWith("https:"),
      redirected: response.redirected,
      sizeKb: Math.ceil(body.byteLength / 1024),
      compression: response.headers.get("content-encoding"),
      caching: response.headers.get("cache-control"),
      missingHeaders: SECURITY_HEADERS.filter((name) => !response.headers.has(name)),
    };
  } catch {
    const totalMs = Date.now() - start;
    return {
      statusCode: null,
      firstByteMs: null,
      totalMs,
      error: totalMs >= 5000 ? "No answer within 5 seconds" : "Could not connect",
      https: url.startsWith("https:"),
      redirected: false,
      sizeKb: 0,
      compression: null,
      caching: null,
      missingHeaders: [],
    };
  }
}
