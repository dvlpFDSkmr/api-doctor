import { writeReport } from "@/lib/ai";
import { checkWebsite } from "@/lib/checkWebsite";
import { AppError } from "@/lib/errors";
import { allowMethods, authed } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { readText } from "@/lib/validation";

// POST /api/monitors
export default authed(async (req, res) => {
  allowMethods(req, res, "POST");
  const userId = req.user.id;

  // "example.com" becomes "https://example.com".
  let text = readText(req.body?.url, "Address", 3, 500);
  if (!text.includes("://")) text = `https://${text}`;
  if (!text.startsWith("http") || !URL.canParse(text)) throw new AppError(400, "That is not a valid web address");
  
  const { href: url, host, hostname, pathname } = new URL(text);
  // A real domain has a dot, like "example.com". Only localhost has none.
  if (!hostname.includes(".") && hostname !== "localhost") throw new AppError(400, "That is not a valid web address");
  const name = pathname === "/" ? host : host + pathname;

  const facts = await checkWebsite(url);
  const report = await writeReport(facts);

  // The same address twice gives the same monitor.
  const monitor = await prisma.monitor.upsert({
    where: { userId_url: { userId, url } },
    update: {},
    create: { name, url, userId },
  });
  const check = await prisma.check.create({ data: { ...facts, report, monitorId: monitor.id } });
  res.status(201).json({ check });
});
