import { AppError } from "./errors";
import { readText } from "./validation";

const PRIVATE = ["localhost", "127.", "10.", "172.16.", "192.168.", "169.254.", "0.", "["];

export function readUrl(value: unknown): string {
  let text = readText(value, "URL", 1, 500);
  if (!text.includes("://")) text = `https://${text}`;

  const isWeb = text.startsWith("http://") || text.startsWith("https://");
  if (!isWeb || !URL.canParse(text)) throw new AppError(400, "That is not a valid web address");

  const { hostname } = new URL(text);
  const isPrivate = PRIVATE.some((start) => hostname.startsWith(start));

  if (isPrivate && process.env.ALLOW_LOCAL_URLS !== "true") {
    throw new AppError(400, "Private addresses are not allowed");
  }

  return new URL(text).toString();
}
