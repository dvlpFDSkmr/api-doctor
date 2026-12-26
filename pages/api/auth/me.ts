import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromCookies } from "@/lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const user = await getUserFromCookies(req);
  if (!user) return res.status(401).json({ error: "Please log in" });

  res.status(200).json({ user });
}
