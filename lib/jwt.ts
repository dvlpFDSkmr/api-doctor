import jwt from "jsonwebtoken";

export interface TokenPayload {
  userId: number;
}

export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const SECRET = process.env.JWT_SECRET ?? "";

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: TOKEN_MAX_AGE_SECONDS });
}

// Gives back the payload, or null if the token is wrong or too old.
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
