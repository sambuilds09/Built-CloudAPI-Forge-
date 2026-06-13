const state = {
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
  ],
  pipelineRunning: false,
  logsPaused: false
};

const titles = {
  overview: ["Operations overview", "Live state across your cloud infrastructure"],
  apis: ["API catalog", "Manage services across environments and providers"],
  pipelines: ["Deployment pipelines", "Build, validate, and release with confidence"],
  monitoring: ["Monitoring", "Performance, resources, and active alerts"],
  logs: ["Live logs", "Search and inspect application events"]
};

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with ${response.status}`);
  }
  return response.json();
}

function applyServerState(nextState) {
  state.apis = nextState.apis || state.apis;
  state.deployments = nextState.deployments || state.deployments;
  state.releases = nextState.releases || state.releases;
  state.activities = nextState.activities || state.activities;
  state.logs = nextState.logs || state.logs;
}

function svg(id) {
  return `<svg><use href="#${id}"></use></svg>`;
}

function initials(name) {
  return name.split("-").map(part => part[0]).join("").slice(0, 2).toUpperCase();
}

function showToast(title, text) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<strong>${title}</strong><span>${text}</span>`;
  document.getElementById("toastRegion").appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function navigate(view) {
  document.querySelectorAll(".view").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  document.getElementById(`${view}View`).classList.add("active");
  document.getElementById("pageTitle").textContent = titles[view][0];
  document.getElementById("pageSubtitle").textContent = titles[view][1];
  document.getElementById("sidebar").classList.remove("open");
}

function renderDeployments() {
  document.getElementById("recentDeployments").innerHTML = state.deployments.slice(0, 4).map((d, index) => `
    <div class="deployment-item">
      <span class="api-symbol ${index % 3 === 1 ? "blue" : index % 3 === 2 ? "yellow" : ""}">${initials(d.api)}</span>
      <span class="deployment-name"><strong>${d.api}</strong><small>${d.version}</small></span>
      <span class="provider-tag ${d.provider === "Azure" ? "azure" : ""}">${d.provider}</span>
      <span class="env-tag">${d.env}</span>
      <span class="deployment-time"><span class="status-tag ${d.status}">${d.status}</span><br>${d.time}</span>
    </div>`).join("");
}

function renderHealth() {
  document.getElementById("healthList").innerHTML = state.apis.map(api => `
    <div class="health-row"><strong>${api.name}</strong><span>${api.uptime}</span><i style="background:${api.health === "Degraded" ? "var(--yellow)" : "var(--green)"}"></i></div>`).join("");
}

function renderApis() {
  const search = document.getElementById("apiSearch").value.toLowerCase();
  const env = document.getElementById("environmentFilter").value;
  const filtered = state.apis.filter(api => api.name.includes(search) && (env === "All environments" || api.env === env));
  document.getElementById("apiRows").innerHTML = filtered.length ? filtered.map(api => `
    <div class="api-row">
      <span class="api-main"><span class="api-symbol ${api.color}">${api.initials}</span><span><strong>${api.name}</strong><small>${api.repo}</small></span></span>
      <span class="env-tag">${api.env}</span>
      <span class="provider-tag ${api.provider === "Azure" ? "azure" : ""}">${api.provider}</span>
      <span class="status-tag ${api.health === "Healthy" ? "success" : "running"}">${api.health}</span>
      <span>${api.requests}</span>
      <span class="latency">${api.latency}</span>
      <button class="row-menu" aria-label="API options">${svg("icon-more")}</button>
    </div>`).join("") : `<div class="empty-state">No APIs match this filter.</div>`;
  document.querySelector(".nav-count").textContent = state.apis.length;
  document.getElementById("deployApi").innerHTML = state.apis.map(api => `<option>${api.name}</option>`).join("");
}

function renderActivity() {
  document.getElementById("activityList").innerHTML = state.activities.map(item => `
    <div class="activity-item"><span class="activity-icon">${svg(item.icon)}</span><span><strong>${item.title}</strong><p>${item.detail}</p></span><time>${item.time}</time></div>`).join("");
}

function renderReleases() {
  document.getElementById("releaseHistory").innerHTML = state.releases.map((release, index) => `
    <div class="release-item"><div class="release-top"><strong>${release.version}</strong>${release.current ? `<span class="status-tag success">Current</span>` : ""}</div><p>${release.note}</p><div class="release-meta"><span>${release.time}</span>${index > 0 ? `<button class="rollback-button" data-release="${release.version}">Rollback</button>` : ""}</div></div>`).join("");
  document.querySelectorAll(".rollback-button").forEach(button => button.addEventListener("click", () => {
    showToast("Rollback started", `Restoring ${button.dataset.release} to production`);
    const api = button.dataset.release.split(" · ")[0];
    state.deployments.unshift({ api, version: button.dataset.release.split(" · ")[1], provider: "AWS", env: "Production", status: "running", time: "Just now" });
    renderDeployments();
  }));
}

function renderTraffic() {
  const hours = Number(document.getElementById("trafficRange").value);
  const values = Array.from({ length: hours }, (_, i) => 35 + Math.sin(i / 2.5) * 13 + Math.random() * 30);
  document.getElementById("trafficChart").innerHTML = values.map(value => `<i class="bar" style="height:${Math.round(value)}%" data-value="${Math.round(value * 820)} req"></i>`).join("");
}

function renderPerformance() {
  const colors = ["#20a66a", "#3986dd", "#e6a23c"];
  const paths = colors.map((color, line) => {
    const points = Array.from({ length: 18 }, (_, i) => {
      const base = line === 2 ? 145 : 80 + line * 25;
      return `${(i / 17) * 100},${base + Math.sin(i * .8 + line) * 17 + Math.random() * 14}`;
    }).join(" ");
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  }).join("");
  document.getElementById("performanceChart").innerHTML = `<svg viewBox="0 0 100 250" preserveAspectRatio="none">${paths}</svg>`;
}

function renderPipeline(statuses = ["complete", "complete", "complete", "complete", "complete"]) {
  const stages = [
    ["Source", "GitHub", "icon-git"],
    ["Build", "Docker", "icon-box"],
    ["Test", "Automated", "icon-check"],
    ["Security", "Scan", "icon-alert"],
    ["Deploy", "Production", "icon-rocket"]
  ];
  document.getElementById("pipelineFlow").innerHTML = stages.map((stage, i) => `
    <div class="pipeline-stage ${statuses[i]}"><span class="stage-icon">${svg(stage[2])}</span><strong>${stage[0]}</strong><small>${stage[1]}</small></div>`).join("");
}

function renderLogs() {
  const search = document.getElementById("logSearch").value.toLowerCase();
  const level = document.getElementById("logLevel").value;
  const filtered = state.logs.filter(log => log.join(" ").toLowerCase().includes(search) && (level === "All levels" || log[1] === level));
  document.getElementById("logStream").innerHTML = filtered.map(log => `
    <div class="log-line"><span class="log-time">${log[0]}</span><span class="log-level ${log[1]}">${log[1]}</span><span class="log-service">${log[2]}</span><span>${log[3]}</span></div>`).join("");
}

async function runPipeline(api = "payment-api", version = "v2.4.1", provider = "AWS", env = "Production", note = "Automated production release") {
  if (state.pipelineRunning) {
    showToast("Pipeline already running", "Wait for the active release to complete.");
    return;
  }
  state.pipelineRunning = true;
  navigate("pipelines");
  const consoleEl = document.getElementById("pipelineConsole");
  consoleEl.textContent = "";
  const messages = [
    `[source] Cloning cloud-team/${api} from main`,
    `[source] Checked out commit 74ac91e`,
    `[build] Building container image ${api}:${version}`,
    `[build] Installing production dependencies`,
    `[build] Image built and tagged successfully`,
    `[test] Running unit and integration tests`,
    `[test] 84 tests passed in 11.8s`,
    `[security] Scanning image for vulnerabilities`,
    `[security] No critical vulnerabilities found`,
    `[deploy] Releasing ${api}:${version} to ${env} on ${provider}`,
    `[deploy] Waiting for healthy instances`,
    `[deploy] Rollout complete · 100% traffic shifted`
  ];
  const stageAt = [0, 2, 5, 7, 9];
  for (let i = 0; i < messages.length; i++) {
    const currentStage = [...stageAt].reverse().findIndex(value => i >= value);
    const stageIndex = 4 - currentStage;
    const statuses = Array.from({ length: 5 }, (_, s) => s < stageIndex ? "complete" : s === stageIndex ? "running" : "");
    renderPipeline(statuses);
    consoleEl.textContent += `${new Date().toLocaleTimeString()}  ${messages[i]}\n`;
    consoleEl.scrollTop = consoleEl.scrollHeight;
    await new Promise(resolve => setTimeout(resolve, 470));
  }
  renderPipeline();
  state.pipelineRunning = false;
  state.deployments.unshift({ api, version, provider, env, status: "success", time: "Just now" });
  state.releases.unshift({ version: `${api} · ${version}`, note: document.getElementById("deployNote").value || "Automated production release", time: "Just now", current: true });
  state.releases.slice(1).forEach(item => item.current = false);
  state.activities.unshift({ icon: "icon-rocket", title: "Deployment completed", detail: `${api} ${version} to ${env.toLowerCase()}`, time: "Now" });
  try {
    applyServerState(await apiRequest("/api/deployments", {
      method: "POST",
      body: JSON.stringify({ api, version, provider, env, note })
    }));
  } catch (error) {
    showToast("Deployment saved locally", "The API update failed after the pipeline completed.");
  }
  renderDeployments();
  renderReleases();
  renderActivity();
  showToast("Deployment successful", `${api} ${version} is live in ${env}.`);
}

function openModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function exportLogs() {
  const content = state.logs.map(log => log.join("  ")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  link.download = "cloudapi-forge-logs.txt";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Logs exported", "The current log stream was downloaded.");
}

function wireEvents() {
  document.querySelectorAll(".nav-item").forEach(item => item.addEventListener("click", () => navigate(item.dataset.view)));
  document.querySelectorAll("[data-jump]").forEach(item => item.addEventListener("click", () => navigate(item.dataset.jump)));
  document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
  document.getElementById("deployButton").addEventListener("click", () => openModal("deploymentModal"));
  document.querySelectorAll(".close-modal").forEach(item => item.addEventListener("click", () => closeModal("deploymentModal")));
  document.getElementById("registerApiButton").addEventListener("click", () => openModal("registerModal"));
  document.querySelectorAll(".close-register").forEach(item => item.addEventListener("click", () => closeModal("registerModal")));
  document.querySelectorAll(".modal-backdrop").forEach(modal => modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal.id);
  }));
  document.getElementById("deploymentForm").addEventListener("submit", event => {
    event.preventDefault();
    const provider = document.querySelector("input[name=provider]:checked").value;
    const values = [document.getElementById("deployApi").value, document.getElementById("deployVersion").value, provider, document.getElementById("deployEnvironment").value, document.getElementById("deployNote").value || "Automated production release"];
    closeModal("deploymentModal");
    runPipeline(...values);
  });
  document.getElementById("registerForm").addEventListener("submit", async event => {
    event.preventDefault();
    const name = document.getElementById("newApiName").value;
    try {
      applyServerState(await apiRequest("/api/apis", {
        method: "POST",
        body: JSON.stringify({
          name,
          repo: document.getElementById("newApiRepo").value,
          env: document.getElementById("newApiEnv").value,
          provider: document.getElementById("newApiProvider").value
        })
      }));
      renderAll();
      closeModal("registerModal");
      event.target.reset();
      showToast("API registered", `${name} is now available in the catalog.`);
      return;
    } catch (error) {
      showToast("Registration saved locally", "The API server did not accept the request.");
    }
    state.apis.push({
      name,
      repo: document.getElementById("newApiRepo").value,
      env: document.getElementById("newApiEnv").value,
      provider: document.getElementById("newApiProvider").value,
      health: "Healthy", requests: "0", latency: "—", uptime: "100%", initials: initials(name), color: "blue"
    });
    renderApis();
    renderHealth();
    closeModal("registerModal");
    event.target.reset();
    showToast("API registered", `${name} is now available in the catalog.`);
  });
  document.getElementById("apiSearch").addEventListener("input", renderApis);
  document.getElementById("environmentFilter").addEventListener("change", renderApis);
  document.getElementById("trafficRange").addEventListener("change", renderTraffic);
  document.getElementById("runPipelineButton").addEventListener("click", () => runPipeline());
  document.getElementById("clearConsole").addEventListener("click", () => document.getElementById("pipelineConsole").textContent = "");
  document.getElementById("logSearch").addEventListener("input", renderLogs);
  document.getElementById("logLevel").addEventListener("change", renderLogs);
  document.getElementById("exportLogs").addEventListener("click", exportLogs);
  document.getElementById("pauseLogs").addEventListener("click", event => {
    state.logsPaused = !state.logsPaused;
    event.currentTarget.style.color = state.logsPaused ? "var(--red)" : "";
    showToast(state.logsPaused ? "Live logs paused" : "Live logs resumed", state.logsPaused ? "The current stream is frozen." : "New events will appear automatically.");
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(modal => closeModal(modal.id));
  });
}

async function tickLogs() {
  if (state.logsPaused) return;
  const services = state.apis.map(api => api.name);
  const messages = ["Request completed GET /health 200", "Container health check passed", "Metrics batch published", "Database connection returned to pool"];
  const service = services[Math.floor(Math.random() * services.length)];
  const message = messages[Math.floor(Math.random() * messages.length)];
  try {
    const result = await apiRequest("/api/logs", {
      method: "POST",
      body: JSON.stringify({ level: "INFO", service, message })
    });
    state.logs = result.logs;
    if (document.getElementById("logsView").classList.contains("active")) renderLogs();
    return;
  } catch (error) {
    // Fall through to client-side log generation when the API is unreachable.
  }
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${now.toTimeString().slice(0, 8)}.${String(now.getMilliseconds()).padStart(3, "0")}`;
  state.logs.unshift([stamp, "INFO", service, message]);
  state.logs = state.logs.slice(0, 60);
  if (document.getElementById("logsView").classList.contains("active")) renderLogs();
}

function renderAll() {
  renderDeployments();
  renderHealth();
  renderApis();
  renderActivity();
  renderReleases();
  renderTraffic();
  renderPerformance();
  renderPipeline();
  renderLogs();
}

async function init() {
  try {
    applyServerState(await apiRequest("/api/state"));
  } catch (error) {
    showToast("Using local demo data", "The backend API is not reachable yet.");
  }
  renderAll();
  wireEvents();
  setInterval(tickLogs, 3500);
  setInterval(renderPerformance, 7000);
}

init();
