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
const staticFiles = new Set(["index.html", "styles.css", "app.js"]);

const appState = {
  apis: [
    { name: "payment-api", repo: "cloud-team/payment-api", env: "Production", provider: "AWS", health: "Healthy", requests: "482K", latency: "108ms", uptime: "99.99%", initials: "PA", color: "" },
    { name: "users-api", repo: "cloud-team/users-api", env: "Production", provider: "Azure", health: "Healthy", requests: "361K", latency: "132ms", uptime: "99.98%", initials: "UA", color: "blue" },
    { name: "orders-api", repo: "cloud-team/orders-api", env: "Production", provider: "AWS", health: "Degraded", requests: "294K", latency: "412ms", uptime: "99.72%", initials: "OA", color: "yellow" },
    { name: "notification-api", repo: "cloud-team/notification-api", env: "Staging", provider: "Azure", health: "Healthy", requests: "143K", latency: "91ms", uptime: "99.95%", initials: "NA", color: "blue" }
  ],
  deployments: [
    { api: "payment-api", version: "v2.4.0", provider: "AWS", env: "Production", status: "success", time: "12 min ago" },
    { api: "users-api", version: "v1.8.3", provider: "Azure", env: "Production", status: "success", time: "1 hr ago" },
    { api: "notification-api", version: "v3.1.0-rc", provider: "Azure", env: "Staging", status: "running", time: "4 min ago" },
    { api: "orders-api", version: "v2.0.7", provider: "AWS", env: "Production", status: "success", time: "Yesterday" }
  ],
  releases: [
    { version: "payment-api · v2.4.0", note: "Improve webhook retry handling", time: "12 min ago", current: true },
    { version: "users-api · v1.8.3", note: "Optimize profile query cache", time: "1 hour ago" },
    { version: "orders-api · v2.0.7", note: "Add bulk order validation", time: "Yesterday" },
    { version: "payment-api · v2.3.8", note: "Dependency security updates", time: "3 days ago" }
  ],
  activities: [
    { icon: "icon-rocket", title: "Deployment completed", detail: "payment-api v2.4.0 to production", time: "12m" },
    { icon: "icon-alert", title: "Alert triggered", detail: "orders-api latency above threshold", time: "18m" },
    { icon: "icon-check", title: "Health check recovered", detail: "users-api is responding normally", time: "43m" },
    { icon: "icon-git", title: "Pipeline completed", detail: "users-api main · #184", time: "1h" }
  ],
  logs: [
    ["2026-06-08 15:12:44.028", "INFO", "payment-api", "Request completed POST /v2/payments 201 112ms"],
    ["2026-06-08 15:12:43.771", "INFO", "users-api", "Cache hit for user profile query"],
    ["2026-06-08 15:12:42.193", "WARN", "orders-api", "Response latency 428ms exceeds threshold 400ms"],
    ["2026-06-08 15:12:41.902", "INFO", "notification-api", "Delivered email notification job_id=ntf_8291"],
    ["2026-06-08 15:12:40.611", "INFO", "payment-api", "Health check passed instance=ip-10-4-2-17"],
    ["2026-06-08 15:12:38.304", "ERROR", "orders-api", "Inventory service timeout after 3000ms"],
    ["2026-06-08 15:12:36.940", "INFO", "users-api", "Request completed GET /v1/users/842 200 89ms"],
    ["2026-06-08 15:12:35.521", "INFO", "payment-api", "Webhook delivered event=payment.succeeded"]
  ]
};

function initials(name) {
  return String(name || "").split("-").map(part => part[0]).join("").slice(0, 2).toUpperCase();
}

function stamp() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${now.toTimeString().slice(0, 8)}.${String(now.getMilliseconds()).padStart(3, "0")}`;
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) throw new Error("Request body is too large");
  }
  return body ? JSON.parse(body) : {};
}

function snapshot() {
  return structuredClone(appState);
}

async function handleApi(request, response, pathname) {
  if (request.method === "GET" && pathname === "/api/state") {
    sendJson(response, 200, snapshot());
    return true;
  }

  if (request.method === "POST" && pathname === "/api/apis") {
    const body = await readJson(request);
    if (!body.name || !body.repo || !body.env || !body.provider) {
      sendJson(response, 400, { error: "name, repo, env, and provider are required" });
      return true;
    }
    const api = {
      name: body.name,
      repo: body.repo,
      env: body.env,
      provider: body.provider,
      health: "Healthy",
      requests: "0",
      latency: "-",
      uptime: "100%",
      initials: initials(body.name),
      color: body.provider === "Azure" ? "blue" : ""
    };
    appState.apis.push(api);
    appState.activities.unshift({ icon: "icon-box", title: "API registered", detail: `${api.name} added to ${api.env}`, time: "Now" });
    sendJson(response, 201, snapshot());
    return true;
  }

  if (request.method === "POST" && pathname === "/api/deployments") {
    const body = await readJson(request);
    if (!body.api || !body.version || !body.provider || !body.env) {
      sendJson(response, 400, { error: "api, version, provider, and env are required" });
      return true;
    }
    appState.deployments.unshift({ api: body.api, version: body.version, provider: body.provider, env: body.env, status: body.status || "success", time: "Just now" });
    appState.releases.unshift({ version: `${body.api} · ${body.version}`, note: body.note || "Automated production release", time: "Just now", current: true });
    appState.releases.slice(1).forEach(item => item.current = false);
    appState.activities.unshift({ icon: "icon-rocket", title: "Deployment completed", detail: `${body.api} ${body.version} to ${body.env.toLowerCase()}`, time: "Now" });
    appState.logs.unshift([stamp(), "INFO", body.api, `Deployment ${body.version} completed on ${body.provider} ${body.env}`]);
    appState.logs = appState.logs.slice(0, 60);
    sendJson(response, 201, snapshot());
    return true;
  }

  if (request.method === "POST" && pathname === "/api/logs") {
    const body = await readJson(request);
    const service = body.service || appState.apis[Math.floor(Math.random() * appState.apis.length)]?.name || "system";
    const level = body.level || "INFO";
    const message = body.message || "Container health check passed";
    appState.logs.unshift([stamp(), level, service, message]);
    appState.logs = appState.logs.slice(0, 60);
    sendJson(response, 201, { logs: appState.logs });
    return true;
  }

  if (pathname.startsWith("/api/")) {
    sendJson(response, 404, { error: "API route not found" });
    return true;
  }

  return false;
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (url.pathname === "/healthz") {
    response.writeHead(200, {"Content-Type": "text/plain"});
    response.end("healthy\n");
    return;
  }

  try {
    if (await handleApi(request, response, url.pathname)) return;
  } catch (error) {
    sendJson(response, 400, { error: error.message || "Invalid request" });
    return;
  }

  const pathname = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
  if (!staticFiles.has(pathname)) {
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
