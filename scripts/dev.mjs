import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = process.env.HOST || "127.0.0.1";
const EXPLICIT_PORT = Boolean(process.env.PORT);
const START_PORT = Number(process.env.PORT) || 5173;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

const RELOAD_SNIPPET = `<script>
(() => {
  const es = new EventSource("/__dev_reload");
  es.onmessage = () => location.reload();
})();
</script>`;

const clients = new Set();
let reloadTimer = null;

function notifyReload(reason) {
  if (reloadTimer) clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    if (clients.size > 0) {
      console.log(`[dev] reloading (${reason})`);
      for (const res of clients) {
        res.write("data: reload\n\n");
      }
    }
  }, 80);
}

function resolveFilePath(reqUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(reqUrl, "http://localhost").pathname);
  } catch {
    return { status: 400 };
  }

  if (pathname === "/") pathname = "/index.html";

  const candidate = path.resolve(ROOT, "." + pathname);
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    return { status: 403 };
  }

  let stat;
  try {
    stat = fs.statSync(candidate);
  } catch {
    return { status: 404 };
  }

  if (stat.isDirectory()) {
    const indexFile = path.join(candidate, "index.html");
    if (fs.existsSync(indexFile)) return { status: 200, filePath: indexFile };
    return { status: 404 };
  }

  return { status: 200, filePath: candidate };
}

const server = http.createServer((req, res) => {
  if (req.url === "/__dev_reload") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write(": connected\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const resolved = resolveFilePath(req.url || "/");
  if (resolved.status !== 200) {
    res.writeHead(resolved.status, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(resolved.status === 404 ? "Not Found" : "Bad Request");
    return;
  }

  const { filePath } = resolved;
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  if (ext === ".html") {
    fs.readFile(filePath, "utf8", (err, html) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Internal Server Error");
        return;
      }
      const injected = /<\/body>/i.test(html)
        ? html.replace(/<\/body>/i, `${RELOAD_SNIPPET}\n</body>`)
        : `${html}\n${RELOAD_SNIPPET}`;
      res.writeHead(200, {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      });
      res.end(req.method === "HEAD" ? undefined : injected);
    });
    return;
  }

  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  stream.pipe(res);
});

function listen(port) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.off("listening", onListening);
      if (err.code === "EADDRINUSE" && !EXPLICIT_PORT) {
        resolve(listen(port + 1));
      } else {
        reject(err);
      }
    };
    const onListening = () => {
      server.off("error", onError);
      resolve(port);
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, HOST);
  });
}

const fsWatchers = [];
function watchStatic() {
  fsWatchers.push(
    fs.watch(ROOT, (_event, filename) => {
      if (filename && filename.endsWith(".html")) {
        notifyReload(filename);
      }
    })
  );

  const sharedDir = path.join(ROOT, "shared-vocab");
  if (fs.existsSync(sharedDir)) {
    fsWatchers.push(
      fs.watch(sharedDir, (_event, filename) => {
        if (filename && (filename.endsWith(".js") || filename.endsWith(".css"))) {
          notifyReload(`shared-vocab/${filename}`);
        }
      })
    );
  }
}

const viteWatcher = await build({
  configFile: path.join(ROOT, "vite.config.mts"),
  build: { watch: {} },
});

let firstBuildDone = false;
if (viteWatcher && typeof viteWatcher.on === "function") {
  viteWatcher.on("event", (event) => {
    if (event.code === "END") {
      if (firstBuildDone) {
        notifyReload("assets/ui");
      } else {
        firstBuildDone = true;
      }
    } else if (event.code === "ERROR") {
      console.error("[dev] Vite build error:", event.error);
    }
  });
}

watchStatic();
const port = await listen(START_PORT);
console.log(`\n  Dev server running at http://localhost:${port}/\n`);

function shutdown() {
  for (const w of fsWatchers) w.close();
  for (const res of clients) res.end();
  clients.clear();
  if (viteWatcher && typeof viteWatcher.close === "function") {
    viteWatcher.close();
  }
  server.closeAllConnections?.();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 200).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
