const http = require("node:http");
const { once } = require("node:events");
const path = require("node:path");
const fs = require("node:fs/promises");
const { loadCatalog } = require("./firebase.cjs");
const prepareCatalog = require("../dist/catalog.js");

const host = "127.0.0.1";
const firstPort = 8088;
const appId = "ke-sach-mam";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

async function listen(server) {
  for (let port = firstPort; port < firstPort + 10; port++) {
    const url = `http://${host}:${port}`;
    try {
      server.listen(port, host);
      await once(server, "listening");
      return url;
    } catch (error) {
      if (error.code !== "EADDRINUSE") throw error;
      const response = await fetch(url, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(1000),
      }).catch(() => null);
      if (response?.headers.get("X-Dev-App") === appId) {
        console.log("Kệ sách Mầm đang chạy tại", url);
        return;
      }
    }
  }
  throw Error("Các cổng 8088 đến 8097 đều đang được sử dụng.");
}

async function start() {
  let catalogReady;
  const server = http.createServer(async (req, res) => {
    const port = req.socket.localPort;
    const reject = (code) => {
      res.writeHead(code);
      res.end();
    };
    if (![host + ":" + port, "localhost:" + port].includes(req.headers.host))
      return reject(403);
    if (!["GET", "HEAD"].includes(req.method)) return reject(405);
    res.setHeader("X-Dev-App", appId);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    try {
      const url = new URL(req.url, "http://" + host);
      if (url.pathname === "/catalog.json") {
        const json = await catalogReady.catch(() => null);
        if (!json) return reject(503);
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        });
        return res.end(json);
      }
      const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      if (!/^(?:(?:art\/(?:scenes\/)?|fonts\/)?[\w-]+\.[a-z]+)$/.test(file))
        return reject(404);
      const type = mime[path.extname(file)];
      if (!type) return reject(404);
      const bytes = await fs.readFile(path.join(__dirname, "../dist", file));
      res.writeHead(200, { "Content-Type": type });
      res.end(bytes);
    } catch {
      reject(404);
    }
  });
  // Chỉ đọc Firestore sau khi đã giữ được cổng cho máy chủ mới.
  const url = await listen(server);
  if (!url) return;
  try {
    catalogReady = loadCatalog().then((catalog) => {
      const { books } = prepareCatalog(catalog);
      const json = JSON.stringify(catalog);
      console.log("Đã tải", books.length, "bài từ Firestore.", url);
      return json;
    });
    await catalogReady;
  } catch (error) {
    server.close();
    throw error;
  }
}
start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
