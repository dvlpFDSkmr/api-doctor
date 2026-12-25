import { NextApiRequest } from "next";
import { SafeUser } from "./users";
import { AUTH_COOKIE } from "./cookies";
import { verifyToken } from "./jwt";
import { prisma } from "./prisma";

type HasCookies = Pick<NextApiRequest, "cookies">;

export async function getUserFromCookies(req: HasCookies): Promise<SafeUser | null> {
  const token = req.cookies[AUTH_COOKIE];
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    omit: { passwordHash: true },
  });

  return user;
}
