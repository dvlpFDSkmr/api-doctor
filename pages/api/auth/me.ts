import { withUser } from "@/lib/middleware";

export default withUser("GET", async (req, res, user) => {
  res.status(200).json({ user });
});
