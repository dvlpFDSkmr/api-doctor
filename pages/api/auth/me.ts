import { withUser } from "@/lib/middleware";

// checks whether user is there from cookies
export default withUser("GET", async (req, res, user) => {
  res.status(200).json({ user });
});
