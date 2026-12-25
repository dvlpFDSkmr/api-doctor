// three small functions that turn unknown input into safe values, or throw a clear 400.

import { AppError } from "./errors";

// id checker
export function readId(raw: string | string[] | undefined): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, "Id must be a +ve whole number");
  return id;
}

// read text, which is trimmed, should be in min & max range
export function readText(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== "string") throw new AppError(400, `${label} is required`);
  const text = value.trim();

  if (text.length < min)
    throw new AppError(400, min === 1 ? `${label} is required` : `${label} needs at least ${min} characters`);

  if (text.length > max) throw new AppError(400, `${label} can have at most ${max} characters`);

  return text;
}

export function isEmail(value: string): boolean {
  // testing via Regex
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
