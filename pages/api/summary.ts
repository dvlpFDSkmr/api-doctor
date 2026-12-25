import { askAi } from "@/lib/ai";
import { AppError } from "@/lib/errors";
import { allowMethods, authed } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";

const PROMPT = `You are a web expert. You get the last checks of all websites of one owner as JSON, newest first.
Say which website needs attention first, and why. If you see a pattern over time, mention it.
Answer in 2 or 3 short sentences of plain text. Never invent numbers.`;

// POST /api/summary: the AI looks at all my websites.
export default authed(async (req, res) => {
  allowMethods(req, res, "POST");
  const monitors = await prisma.monitor.findMany({
    where: { userId: req.user.id },
    select: {
      name: true,
      checks: {
        orderBy: { id: "desc" },
        take: 10,
        select: { status: true, totalMs: true, score: true, createdAt: true },
      },
    },
  });

  const summary = await askAi(PROMPT, monitors).catch(() => {
    throw new AppError(503, "The AI cannot answer right now. Please try again later.");
  });
  res.status(200).json({ summary });
});
