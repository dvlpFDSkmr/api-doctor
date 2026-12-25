import jwt from "jsonwebtoken";

export interface TokenPayload {
  userId: number;
}

export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing. Add it to your .env file.");
  return secret;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getSecret(), { expiresIn: TOKEN_MAX_AGE_SECONDS });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    // jwt decode does not check the signature
    const decoded = jwt.verify(token, getSecret()) as jwt.JwtPayload & TokenPayload;
    return { userId: decoded.userId };
  } catch {
    return null;
  }
}
