import { allowedMethods, authed } from "@/lib/middleware";
import { toCurrentUser } from "@/lib/users";

export default authed((req, res) => {
  allowedMethods(req, res, "GET");
  res.status(200).json({ user: toCurrentUser(req.user) });
});
