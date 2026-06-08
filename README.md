# CloudAPI Forge

CloudAPI Forge is a standalone cloud operations dashboard for managing APIs deployed
across AWS and Azure. It demonstrates the complete delivery lifecycle without
requiring cloud credentials, so every workflow can be explored locally.

## Capabilities

- Register and search an API catalog across AWS, Azure, production, and staging
- Configure releases and watch automated source, build, test, scan, and deploy stages
- Inspect request traffic, API health, resource use, response times, and active alerts
- Search, filter, pause, and export a live application log stream
- Review release history and trigger production rollbacks
- Package the dashboard with Docker and deploy it with Kubernetes rolling updates and HPA
- Validate, build, smoke test, publish to GHCR, and optionally deploy using GitHub Actions

## Run Locally

```powershell
.\start.ps1
```

Open `http://localhost:9100`.

Docker is also supported:

```powershell
docker compose up --build
```

## Validate

```powershell
npm test
```

## CI/CD Deployment

Pushes publish an immutable image to GitHub Container Registry. To enable the
optional Kubernetes deployment job, set the GitHub Actions variable
`ENABLE_K8S_DEPLOY` to `true` and add a base64-encoded `KUBE_CONFIG` secret.

The static `cloudapi-forge:latest` image in
`k8s/deployment.yaml` is intended for local clusters. The workflow replaces it
with the immutable GHCR image during deployment.
