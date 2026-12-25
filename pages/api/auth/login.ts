import { buildAuthCookie } from "@/lib/cookies";
import { AppError } from "@/lib/errors";
import { signToken } from "@/lib/jwt";
import { allowedMethods, api } from "@/lib/middleware";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { toCurrentUser } from "@/lib/users";
import { isEmail, readText } from "@/lib/validation";

export default api(async (req, res) => {
  allowedMethods(req, res, "POST");

  const body = req.body ?? {};
  const email = readText(body.email, "Email", 1, 200).toLowerCase();
  const password = readText(body.password, "Password", 8, 72);
  if (!isEmail(email)) throw new AppError(400, "Email not valid");

  const role = body.role === "ADMIN" ? "ADMIN" : "USER";
  const user = await prisma.user.findUnique({ where: { email } });
  const isCorrect = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !isCorrect || user.role !== role) {
    throw new AppError(401, "Email, password or role is incorrect");
  }

  const token = signToken({ userId: user.id });
  res.setHeader("Set-Cookie", buildAuthCookie(token));

  res.status(200).json({ user: toCurrentUser(user) });
});
