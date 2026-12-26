import type { IncomingMessage } from "http";
import { AUTH_COOKIE } from "./cookies";
import { verifyToken } from "./jwt";
import { prisma } from "./prisma";

type RequestWithCookies = IncomingMessage & { cookies: { [name: string]: string | undefined } };

// Who is logged in? Gives the user, or null.
export async function getUserFromCookies(req: RequestWithCookies) {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, name: true, email: true }, // never the password
  });
}
