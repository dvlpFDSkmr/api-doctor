import type { NextApiRequest, NextApiResponse } from "next";
import { AppError } from "./errors";

export type Handler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;

export function withLogger(handler: Handler): Handler {
  // async handler
  return async (req, res) => {
    const start = Date.now();
    await handler(req, res);
    console.log(`${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
  };
}

export function withError(handler: Handler): Handler {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      // known errors, instanceof asks "was this object made by that class?"
      if (error instanceof AppError) {
        res.status(error.status).json({ error: error.message });
        return;
      }

      // unknown errors
      console.error("[api]", req.method, req.url, error);
      res.status(500).json({ error: " Something went wrong " });
    }
  };
}

export function allowedMethods(req: NextApiRequest, res: NextApiResponse, ...methods: string[]) {
  if (methods.includes(req.method ?? "")) return;
  res.setHeader("Allow", methods.join(", "));
  // for non allowed methods, 405
  throw new AppError(405, `Method ${req.method} not allowed`);
}

export const api = (handler: Handler): Handler => withLogger(withError(handler));
