import { buildAuthCookie } from "@/lib/cookies";
import { AppError } from "@/lib/errors";
import { signToken } from "@/lib/jwt";
import { allowedMethods, api } from "@/lib/middleware";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { toCurrentUser } from "@/lib/users";
import { isEmail, readText } from "@/lib/validation";

export default api(async (req, res) => {
  allowedMethods(req, res, "POST");

  const body = req.body ?? {};
  const name = readText(body.name, "Name", 1, 50);
  const email = readText(body.email, "Email", 1, 200).toLowerCase();
  const password = readText(body.password, "Password", 8, 72);

  if (!isEmail(email)) throw new AppError(400, "Email not valid");

  const isUserExisting = await prisma.user.findUnique({ where: { email } });
  if (isUserExisting) throw new AppError(409, "An account with this email already exists");

  // create user
  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password) },
  });

  const token = signToken({ userId: user.id });
  res.setHeader("Set-Cookie", buildAuthCookie(token));

  // never return [passwordHash]
  return res.status(201).json({ user: toCurrentUser(user) });
});
