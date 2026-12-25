import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Role } from "../generated/prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const accounts: { name: string; email: string; password: string; role: Role }[] = [
  { name: "admin", email: "admin@api.com", password: "admin", role: "ADMIN" },
  { name: "Riya", email: "riya@api.com", password: "Riya@12345", role: "USER" },
  { name: "Kabir", email: "kabir@api.com", password: "Kabir@12345", role: "USER" },
];

(async () => {
  for (const { password, ...account } of accounts) {
    await prisma.user.upsert({
      where: { email: account.email },
      update: {},
      create: { ...account, passwordHash: await hashPassword(password) },
    });
    console.log("ready:", account.email, account.role);
  }
  await prisma.$disconnect();
})();
