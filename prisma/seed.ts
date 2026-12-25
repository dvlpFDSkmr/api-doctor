import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const accounts: { name: string; email: string; password: string }[] = [
  { name: "Dev kumar", email: "dev@api.com", password: "devkumar" },
  { name: "Kabir", email: "kabir@api.com", password: "Kabir@12345" },
];

(async () => {
  for (const { password, ...account } of accounts) {
    const passwordHash = await hashPassword(password);
    await prisma.user.upsert({
      where: { email: account.email },
      update: { passwordHash },
      create: { ...account, passwordHash },
    });
    console.log("ready:", account.email);
  }
  await prisma.$disconnect();
})();