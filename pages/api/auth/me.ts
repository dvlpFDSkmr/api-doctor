import { allowMethods, authed } from "@/lib/middleware";
import { toCurrentUser } from "@/lib/users";

export default authed((req, res) => {
  allowMethods(req, res, "GET");
  res.status(200).json({ user: toCurrentUser(req.user) });
});
