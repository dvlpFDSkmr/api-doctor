import { prisma } from "@/lib/prisma";
import type { NextApiRequest, NextApiResponse } from "next";

// check whether server reached the DB/not
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).send("ok");
  } catch (error) {
    console.log("[Health]", error);
    // 503 : i am here but can not work RN
    res.status(503).send("database unavailable");
  }
}
