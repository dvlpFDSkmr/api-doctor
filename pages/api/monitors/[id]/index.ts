import { AppError } from "@/lib/errors";
import { allowMethods, authed } from "@/lib/middleware";
import { findOwnMonitor } from "@/lib/monitors";
import { prisma } from "@/lib/prisma";
import { readId } from "@/lib/validation";

export default authed(async (req, res) => {
  allowMethods(req, res, "PATCH", "DELETE");
  const id = readId(req.query.id);
  await findOwnMonitor(id, req.user.id); // throws 404 if it is not yours

  if (req.method === "DELETE") {
    await prisma.monitor.delete({ where: { id } });
    res.status(204).end();
    return;
  }

  const isPaused = req.body?.isPaused;
  if (typeof isPaused !== "boolean") throw new AppError(400, "isPaused must be true or false");
  const monitor = await prisma.monitor.update({ where: { id }, data: { isPaused } });
  res.status(200).json({ monitor });
});
