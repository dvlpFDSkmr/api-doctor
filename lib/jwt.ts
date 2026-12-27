import jwt from "jsonwebtoken";

export interface TokenPayload {
  userId: number;
}

// Seen is after expiry new token will not be built by iltself only by login
export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const SECRET = process.env.JWT_SECRET ?? "";

// what token has : userId + when made(fed by libaray) = IAT + when expired after its making
// token = header . payload . signature
//                     │           │
//             userId, iat, exp    JWT_SECRET se bana sign

// JWT_SECRET is a long random text only our server knows, with it we can not change userID from one to two and enter to somebody other's account [TOKEN BADALNE SE ROKTA HAI]
// secret does not goes in token its made sign goes 
// its leaking is bad, so kept in env
export function signToken(payload: TokenPayload): string {
  // every userid has its unique sign
  // calc method same for sign, Bas data alag hai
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
