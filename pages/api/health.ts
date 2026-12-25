import { allowedMethods, api } from "@/lib/middleware";
import { prisma } from "@/lib/prisma";

// check whether server reached the DB/not
// api ke andar poora handler hi paas kardiya
export default api(async (req, res) => {
  allowedMethods(req, res, "GET");
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).send("ok");
  } catch (error) {
    console.log("[Health]", error);
    // 503 : i am here but can not work RN
    res.status(503).send("database unavailable");
  }
});
