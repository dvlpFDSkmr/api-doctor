import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromCookies } from "@/lib/auth";
import { checkWebsite } from "@/lib/checkWebsite";
import { prisma } from "@/lib/prisma";

// POST /api/monitors: check a website and save the result
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const user = await getUserFromCookies(req);
  if (!user) return res.status(401).json({ error: "Please log in" });

  // 1. clean the address: "google.com" becomes "https://google.com"
  let address = String(req.body.url).trim();
  if (!address.includes("://")) address = "https://" + address;
  if (!address.startsWith("http") || !URL.canParse(address)) {
    return res.status(400).json({ error: "That is not a valid web address" });
  }

  // a real website name has a dot, only localhost has none
  const { href, host, hostname, pathname } = new URL(address);
  if (!hostname.includes(".") && hostname !== "localhost") {
    return res.status(400).json({ error: "That is not a valid web address" });
  }

  // 2. open the website
  const facts = await checkWebsite(href);
  if (!facts) return res.status(400).json({ error: "This website does not exist, or it is a private address" });

  // 3. find the website of this user, or create it
  const name = pathname === "/" ? host : host + pathname;
  let monitor = await prisma.monitor.findFirst({ where: { url: href, userId: user.id } });
  if (!monitor) monitor = await prisma.monitor.create({ data: { name, url: href, userId: user.id } });

  // 4. save this check
  const check = await prisma.check.create({ data: { ...facts, monitorId: monitor.id } });
  res.status(201).json({ check });
}
