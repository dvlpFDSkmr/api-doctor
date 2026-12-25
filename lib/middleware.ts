import type { NextApiRequest, NextApiResponse } from "next";
import { getUserFromCookies } from "./auth";
import { AppError } from "./errors";
import type { SafeUser } from "./users";

// A normal route, and a route that also has req.user.
export type Handler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;
export type AuthedRequest = NextApiRequest & { user: SafeUser };
export type AuthedHandler = (req: AuthedRequest, res: NextApiResponse) => Promise<void> | void;

// For public routes. Runs the route, turns errors into JSON, writes one log line.
export function api(handler: Handler): Handler {
  return async (req, res) => {
    const start = Date.now();
    try {
      await handler(req, res);
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.status).json({ error: error.message });
      } else {
        console.error("[api]", error);
        res.status(500).json({ error: "Something went wrong" });
      }
    }
    console.log(`${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
  };
}

// For private routes. Finds the user first, then runs the route.
export function authed(handler: AuthedHandler): Handler {
  return api(async (req, res) => {
    const user = await getUserFromCookies(req);
    if (!user) throw new AppError(401, "Please log in");
    await handler(Object.assign(req, { user }), res);
  });
}

// Throws 405 if the method is not in the list.
export function allowMethods(req: NextApiRequest, res: NextApiResponse, ...methods: string[]) {
  if (methods.includes(req.method ?? "")) return;
  res.setHeader("Allow", methods.join(", "));
  throw new AppError(405, `Method ${req.method} not allowed`);
}
