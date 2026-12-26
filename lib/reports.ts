import { writeReport } from "./ai";
import { AppError } from "./errors";
import { prisma } from "./prisma";
import type { Report } from "./types";

// Gives the report of one check. The AI writes it only once, then it is saved.
export async function getReport(checkId: number, userId: number): Promise<Report> {
  const check = await prisma.check.findFirst({
    where: { id: checkId, monitor: { userId } }, // only my own
  });
  if (!check) throw new AppError(404, "Report not found");

  const saved = check.report as Report;
  if (saved.summary) return saved;

  const { status, statusCode, totalMs, sizeKb, https, compressed, safeHeaders, score } = check;
  const report = await writeReport({ status, statusCode, totalMs, sizeKb, https, compressed, safeHeaders, score });
  await prisma.check.updateMany({ where: { id: checkId }, data: { report } });
  return report;
}
