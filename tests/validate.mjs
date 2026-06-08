import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";

const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  "server.mjs",
  "Dockerfile",
  "nginx.conf",
  "docker-compose.yml",
  "k8s/deployment.yaml"
];

for (const file of requiredFiles) {
  await access(file, constants.R_OK);
}

const [html, css, js, dockerfile, manifest] = await Promise.all([
  readFile("index.html", "utf8"),
  readFile("styles.css", "utf8"),
  readFile("app.js", "utf8"),
  readFile("Dockerfile", "utf8"),
  readFile("k8s/deployment.yaml", "utf8")
]);

const checks = [
  [html.includes("<title>CloudAPI Forge | Deployment Platform</title>"), "document title"],
  [html.includes('id="deploymentForm"'), "deployment form"],
  [html.includes('id="pipelineFlow"'), "pipeline visualization"],
  [html.includes('id="logStream"'), "log stream"],
  [css.includes("@media (max-width: 760px)"), "mobile layout"],
  [js.includes("async function runPipeline"), "deployment simulation"],
  [js.includes("function renderLogs"), "log rendering"],
  [dockerfile.includes("HEALTHCHECK"), "container health check"],
  [manifest.includes("readinessProbe:"), "Kubernetes readiness probe"],
  [manifest.includes("HorizontalPodAutoscaler"), "Kubernetes autoscaling"]
];

const failures = checks.filter(([passed]) => !passed).map(([, name]) => name);
if (failures.length) {
  console.error(`Validation failed: ${failures.join(", ")}`);
  process.exit(1);
}

console.log(`Validated ${requiredFiles.length} files and ${checks.length} product capabilities.`);
