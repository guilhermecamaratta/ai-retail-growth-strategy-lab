import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { answerQuestion } from "./agent.mjs";
import config from "../src/config.json" with { type: "json" };
export function requestAllowed(method, host, origin, port) {
  return (
    [`127.0.0.1:${port}`, `localhost:${port}`].includes(host) &&
    (method === "GET" || origin === `http://${host}`)
  );
}
export async function start() {
  const port = Number(process.env.PORT || config.port);
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    throw new Error("Invalid port.");
  const production = process.argv.includes("--production");
  const vite = production
    ? null
    : await (
        await import("vite")
      ).createServer({
        server: {
          host: "127.0.0.1",
          middlewareMode: true,
          hmr: { host: "127.0.0.1", port: port + 1000 },
        },
        appType: "spa",
      });
  const root = resolve("dist");
  let busy = false,
    last = 0,
    liveRequests = 0;
  const server = createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "DENY");
    const json = (status, body) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(body));
    };
    try {
      if (
        !requestAllowed(req.method, req.headers.host, req.headers.origin, port)
      )
        return json(403, { error: "Local same-origin requests only." });
      const path = new URL(req.url || "/", "http://localhost").pathname;
      if (path === "/api/status" && req.method === "GET")
        return json(200, {
          live: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL),
          scope: "synthetic, read-only study data",
        });
      if (path.startsWith("/api/")) {
        if (path !== "/api/agent")
          return json(404, { error: "Unknown endpoint." });
        if (req.method !== "POST")
          return json(405, { error: "POST required." });
        if (!req.headers["content-type"]?.startsWith("application/json"))
          return json(415, { error: "JSON required." });
        if (busy || Date.now() - last < 1500)
          return json(429, { error: "Wait briefly before the next question." });
        if (
          process.env.OPENAI_API_KEY &&
          process.env.OPENAI_MODEL &&
          liveRequests >= 12
        )
          return json(429, {
            error:
              "Local live-request budget reached. Restart deliberately to reset it.",
          });
        busy = true;
        last = Date.now();
        try {
          const chunks = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 8192) {
              json(413, { error: "Request too large." });
              req.destroy();
              return;
            }
            chunks.push(chunk);
          }
          const raw = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (
            typeof raw.question !== "string" ||
            raw.question.length > 1200 ||
            raw.question.trim().length < 4
          )
            return json(400, {
              error: "Use a study question of 4–1,200 characters.",
            });
          if (process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL)
            liveRequests++;
          return json(200, await answerQuestion(raw.question));
        } finally {
          busy = false;
        }
      }
      if (vite) return vite.middlewares(req, res);
      const file =
        path === "/"
          ? resolve(root, "index.html")
          : resolve(root, "." + decodeURIComponent(path));
      if (!file.startsWith(root + sep))
        return json(404, { error: "Not found." });
      const types = {
        ".html": "text/html",
        ".js": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
      };
      if (!types[extname(file)]) return json(404, { error: "Not found." });
      try {
        res.setHeader("Content-Type", types[extname(file)]);
        res.end(await readFile(file));
      } catch {
        return json(404, { error: "Not found." });
      }
    } catch {
      if (!res.writableEnded)
        json(502, {
          error:
            "Analysis unavailable. Check server configuration, model access and quota. No provider details are logged.",
        });
    }
  });
  server.requestTimeout = 90_000;
  server.headersTimeout = 15_000;
  server.listen(port, "127.0.0.1", () =>
    console.log(`${config.title}: http://127.0.0.1:${port}`),
  );
  server.on("close", () => void vite?.close());
  return server;
}
if (process.argv[1] && resolve(process.argv[1]) === resolve("server/index.mjs"))
  await start();
