import { allowMethods, authed } from "@/lib/middleware";
import { getReport } from "@/lib/reports";
import { readId } from "@/lib/validation";

// POST /api/reports/5: the AI writes the report of check 5
export default authed(async (req, res) => {
  allowMethods(req, res, "POST");
  const report = await getReport(readId(req.query.id), req.user.id);
  res.status(200).json({ report });
});
