import { buildClearCookie } from "@/lib/cookies";
import { allowedMethods, api } from "@/lib/middleware";

export default api(async (req, res) => {
  allowedMethods(req, res, "POST");
  res.setHeader("Set-Cookie", buildClearCookie());
  // HTTP 204 No Content
  res.status(204).end();
});
