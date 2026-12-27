import { askAi } from "@/lib/ai";
import { withUser } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";

const QUESTION = `You are a web expert. These are the last checks of all my websites, newest first.
Which website needs attention first, and why?
Answer in 2 or 3 short sentences of plain text. Never invent numbers.`;

// POST /api/summary: the AI looks at all my websites
export default withUser("POST", async (req, res, user) => {
  const checks = await prisma.check.findMany({
    where: { monitor: { userId: user.id } },
    select: { status: true, totalMs: true, score: true, monitor: { select: { name: true } } },
    orderBy: { id: "desc" },
    take: 50,
  });

  try {
    const summary = await askAi(QUESTION, checks);
    res.status(200).json({ summary });
  } catch {
    res.status(503).json({ error: "The AI cannot answer right now. Please try again later." });
  }
});
