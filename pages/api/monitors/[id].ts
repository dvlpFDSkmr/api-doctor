import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";

// DELETE /api/monitors/5
export default withUser("DELETE", async (req, res, user) => {
  // the website must belong to this user
  const id = Number(req.query.id) || 0;
  const monitor = await prisma.monitor.findFirst({ where: { id, userId: user.id } });
  if (!monitor) return res.status(404).json({ error: "Website not found" });

  await prisma.monitor.delete({ where: { id } });
  res.status(200).json({ message: "Deleted" });
});
