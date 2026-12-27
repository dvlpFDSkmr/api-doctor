import type { NextApiRequest, NextApiResponse } from "next";
import { gzipSync } from "zlib";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // mock websited do not run in prod
  if (process.env.NODE_ENV === "production") {
    // 404 not found
    return res.status(404).json({ error: "Not found" });
  }

  switch (req.query.type) {
    case "ok":
      // healthy website sends these 5 headers
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.setHeader("Content-Security-Policy", "default-src 'self'");
      res.setHeader("Strict-Transport-Security", "max-age=31536000");
      res.setHeader("X-Frame-Options", "DENY");
      res.setHeader("X-Content-Type-Options", "nosniff");
      return res.status(200).json({ message: "I am healthy" });

    case "slow":
      await delay(3000);
      return res.status(200).json({ message: "Sorry I am late" });

    case "error":
      // 503 service unavailabke
      return res.status(503).json({ message: "I am broken" });

    case "heavy":
      // 6mb ki website, x repeated
      return res.status(200).send("x".repeat(6 * 1024 * 1024));

    case "hang":
      await delay(60000); // 1 min delay
      return res.status(200).json({ message: "Is anyone still there?" });

    case "compressed":
      // 50 KB of text, sent as a small gzip file
      res.setHeader("Content-Encoding", "gzip");
      return res.status(200).send(gzipSync("hello ".repeat(8500)));

    case "blocked":
      return res.status(403).json({ message: "No robots here" });

    case "redirect":
      return res.redirect(302, "/api/mock/ok");

    case "loop":
      // looped
      return res.redirect(302, "/api/mock/loop");

    default:
      return res.status(404).json({ error: "Unknown mock" });
  }
}
