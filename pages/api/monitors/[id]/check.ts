import { measure } from "@/lib/measure";
import { allowMethods, authed } from "@/lib/middleware";
import { findOwnMonitor } from "@/lib/monitors";
import { readId } from "@/lib/validation";

export default authed(async (req, res) => {
  allowMethods(req, res, "POST");
  const monitor = await findOwnMonitor(readId(req.query.id), req.user.id);
  const measurement = await measure(monitor.url);
  res.status(200).json({ measurement });
});
