import type { NextApiRequest, NextApiResponse } from "next";
import { buildAuthCookie } from "@/lib/cookies";
import { signToken } from "@/lib/jwt";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const { name, email, password } = req.body;
  // name email and password validation
  if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password are required" });
  if (!email.includes("@")) return res.status(400).json({ error: "Email not valid" });
  if (password.length < 8) return res.status(400).json({ error: "Password needs at least 8 characters" });

  const oldUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (oldUser) return res.status(409).json({ error: "An account with this email already exists" });

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { name, email: email.toLowerCase(), passwordHash } });

  // log in directly after registering
  res.setHeader("Set-Cookie", buildAuthCookie(signToken({ userId: user.id })));
  res.status(201).json({ message: "Account created" });
}
