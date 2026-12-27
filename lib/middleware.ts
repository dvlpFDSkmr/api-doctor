import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromCookies } from "./auth";

type User = { id: number; name: string; email: string };
type Handler = (req: NextApiRequest, res: NextApiResponse, user: User) => Promise<void>;

// Runs before a private route: 1. check the method, 2. check the login, 3. run the route.
// simplified code in auth rute side : AUTH MIDDLEWARE
export function withUser(method: string, handler: Handler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    if (req.method !== method) return res.status(405).json({ error: `Use ${method}` });

    const user = await getUserFromCookies(req);
    if (!user) return res.status(401).json({ error: "Please log in" });

    await handler(req, res, user);
  };
}
