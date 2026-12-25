import { AppError } from "@/lib/errors";
import { allowMethods, authed } from "@/lib/middleware";
import { listMonitors, newestChecks } from "@/lib/monitors";
import { prisma } from "@/lib/prisma";
import { readUrl } from "@/lib/url";
import { readText } from "@/lib/validation";

export default authed(async (req, res) => {
  allowMethods(req, res, "GET", "POST");
  const userId = req.user.id;

  if (req.method === "GET") {
    const monitors = await listMonitors(userId);
    res.status(200).json({ monitors });
    return;
  }

  if (req.user.role === "ADMIN") throw new AppError(403, "Admins cannot monitor websites");

  const url = readUrl(req.body?.url);
  const name = req.body.name ? readText(req.body.name, "Name", 1, 60) : new URL(url).hostname;

  // Create it, or return the one that is already there.
  const monitor = await prisma.monitor.upsert({
    where: { userId_url: { userId, url } },
    update: {},
    create: { name, url, userId },
    include: { checks: newestChecks },
  });
  res.status(201).json({ monitor });
});
