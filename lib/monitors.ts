import { AppError } from "./errors";
import { prisma } from "./prisma";

export const newestChecks = { orderBy: { createdAt: "desc" as const }, take: 12 };

// Finds a monitor only if it belongs to this user.
export async function findOwnMonitor(id: number, userId: number) {
  const monitor = await prisma.monitor.findFirst({ where: { id, userId } });
  if (!monitor) throw new AppError(404, "Monitor not found");
  return monitor;
}

export function listMonitors(userId: number) {
  return prisma.monitor.findMany({
    where: { userId },
    include: { checks: newestChecks },
    orderBy: { id: "asc" },
  });
}
