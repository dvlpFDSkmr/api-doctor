import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

// Is the server alive, and can it reach the database?
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await prisma.user.count();
    res.status(200).json({ message: "ok" });
  } catch {
    res.status(503).json({ error: "Database unavailable" });
  }
}
