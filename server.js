const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const PORT = Number(process.env.PORT) || 10000;
const HOST = "0.0.0.0";
const PUBLIC_DIR = path.resolve(__dirname, "public");
const STARTED_AT = new Date().toISOString();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(body);
}

function serveStatic(reqPath, res) {
  let decoded;
  try {
    decoded = decodeURIComponent(reqPath.split("?")[0]);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("طلب غير صالح");
    return;
  }

  const relativePath = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const resolved = path.resolve(PUBLIC_DIR, relativePath);

  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("غير مسموح");
    return;
  }

  fs.stat(resolved, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("الصفحة غير موجودة");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin"
    });

    const stream = fs.createReadStream(resolved);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      }
      res.end("خطأ داخلي في الخادم");
    });
    stream.pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("الطريقة غير مدعومة");
    return;
  }

  if (urlPath === "/health") {
    sendJson(res, 200, {
      status: "ok",
      uptimeSeconds: Math.floor(process.uptime())
    });
    return;
  }

  if (urlPath === "/api/status") {
    sendJson(res, 200, {
      student: "أحمد صلاح علي قاسم",
      platform: "Render (Docker Web Service)",
      runtime: "Node.js داخل حاوية Docker",
      nodeVersion: process.version,
      architecture: `${os.platform()} / ${os.arch()}`,
      containerHostname: os.hostname(),
      port: PORT,
      uptimeSeconds: Math.floor(process.uptime()),
      startedAt: STARTED_AT,
      serverTime: new Date().toISOString()
    });
    return;
  }

  serveStatic(req.url || "/", res);
});

server.listen(PORT, HOST, () => {
  console.log(`Server running inside container at http://${HOST}:${PORT}`);
});
