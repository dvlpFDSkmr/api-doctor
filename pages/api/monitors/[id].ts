import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// DELETE /api/monitors/5
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "DELETE") return res.status(405).json({ error: "Use DELETE" });

  const user = await getUserFromCookies(req);
  if (!user) return res.status(401).json({ error: "Please log in" });

  // the website must belong to this user
  const id = Number(req.query.id) || 0;
  const monitor = await prisma.monitor.findFirst({ where: { id, userId: user.id } });
  if (!monitor) return res.status(404).json({ error: "Website not found" });

  await prisma.monitor.delete({ where: { id } });
  res.status(200).json({ message: "Deleted" });
}
