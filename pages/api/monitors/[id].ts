import { AppError } from "@/lib/errors";
import { allowMethods, authed } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";
import { readId } from "@/lib/validation";

// DELETE /api/monitors/5
export default authed(async (req, res) => {
  allowMethods(req, res, "DELETE");
  const { count } = await prisma.monitor.deleteMany({
    where: { id: readId(req.query.id), userId: req.user.id }, // only my own
  });
  if (count === 0) throw new AppError(404, "Website not found");
  res.status(204).end();
});
