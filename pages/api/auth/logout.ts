import type { NextApiRequest, NextApiResponse } from "next";
import { buildClearCookie } from "@/lib/cookies";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  res.setHeader("Set-Cookie", buildClearCookie());
  res.status(200).json({ message: "Logged out" });
}
