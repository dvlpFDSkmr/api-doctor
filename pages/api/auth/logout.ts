import { buildClearCookie } from "@/lib/cookies";
import { allowMethods, api } from "@/lib/middleware";

export default api(async (req, res) => {
  allowMethods(req, res, "POST");
  res.setHeader("Set-Cookie", buildClearCookie());
  // HTTP 204 No Content
  res.status(204).end();
});
