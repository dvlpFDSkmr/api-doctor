import type { NextApiRequest, NextApiResponse } from "next";
import { buildAuthCookie } from "@/lib/cookies";
import { signToken } from "@/lib/jwt";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return res.status(401).json({ error: "Email or password is incorrect" });

  const isCorrect = await verifyPassword(password, user.passwordHash);
  if (!isCorrect) return res.status(401).json({ error: "Email or password is incorrect" });

  res.setHeader("Set-Cookie", buildAuthCookie(signToken({ userId: user.id })));
  res.status(200).json({ message: "Logged in" });
}
