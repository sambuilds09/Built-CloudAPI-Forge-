import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const root = import.meta.dirname;
const port = Number(process.env.PORT || 9100);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

createServer(async (request, response) => {
  if (request.url === "/healthz") {
    response.writeHead(200, {"Content-Type": "text/plain"});
    response.end("healthy\n");
    return;
  }

  const pathname = request.url === "/" ? "index.html" : request.url.split("?")[0].replace(/^\/+/, "");
  const allowed = new Set(["index.html", "styles.css", "app.js"]);
  if (!allowed.has(pathname)) {
    response.writeHead(404, {"Content-Type": "text/plain"});
    response.end("Not found\n");
    return;
  }

  try {
    const content = await readFile(join(root, pathname));
    response.writeHead(200, {"Content-Type": types[extname(pathname)] || "application/octet-stream"});
    response.end(content);
  } catch {
    response.writeHead(500, {"Content-Type": "text/plain"});
    response.end("Server error\n");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`CloudAPI Forge: http://localhost:${port}`);
});
