import { AppError } from "./errors";
import { readText } from "./validation";

export function readUrl(value: unknown): string {
  let text = readText(value, "URL", 1, 500);
  if (!text.includes("://")) text = `https://${text}`;

  const isWeb = text.startsWith("http://") || text.startsWith("https://");
  if (!isWeb || !URL.canParse(text)) throw new AppError(400, "That is not a valid web address");

  return new URL(text).toString();
}
