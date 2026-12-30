# Lesson 30 `config-and-containers`: Config, Secrets and Docker Containers (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L11, first half, rows #4 (Docker / containerisation, container vs VM, 8 of 23 lists) and #9 (config, environment variables, secrets, 7 of 23).
Scope: CI/CD, registries, deploy strategies and Kubernetes belong to lesson 31. Container internals (namespaces, cgroups) belong to the OS course.
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh backend questions (R2 #1) | https://roadmap.sh/questions/backend | "What is containerization, and how does it benefit backend development?" (portable unit with dependencies; isolation; simpler deploys) |
| Q2 | roadmap.sh DevOps questions (R2 #11) | https://roadmap.sh/questions/devops | "What is Docker, and why is it used?"; "What is a container, and how is it different from a virtual machine?"; "How do containers help with consistency in development and production?"; "What is the role of Docker Compose?"; "How do you handle secrets management in a DevOps pipeline?" (CI/CD variables, HashiCorp Vault, access control, never hardcode) |
| Q3 | GeeksforGeeks Docker questions (R2 #13) | https://www.geeksforgeeks.org/devops/docker-interview-questions/ | Q1 What is Docker; Q3 image vs container (read-only template vs instance); Q8 Docker vs virtualization; Q10 Dockerfile; Q11 CMD vs ENTRYPOINT; Q13 ARG vs ENV; Q15 build context and .dockerignore; Q16 multi-stage builds; Q46 image vs layer; Q47 build cache (a miss invalidates later layers); Q52/Q53 Compose vs Dockerfile; Q61 Docker secrets (Swarm) |
| Q4 | GeeksforGeeks Node.js questions (R2 #15) | https://www.geeksforgeeks.org/node-js/node-interview-questions-and-answers/ | Q33 "How to handle environment variables in Node.js?" (process.env, .env with dotenv) |
| Q5 | Unstop backend questions (R2 #2) | https://unstop.com/blog/backend-interview-questions | "What is the purpose of environment variables in backend development?" (keys and passwords out of code; one codebase, many configs) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | The Twelve-Factor App: III. Config | https://12factor.net/config |
| D2 | Docker docs: What is an image? | https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/ |
| D3 | Docker docs: What is a container? | https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/ |
| D4 | Docker docs: Building best practices | https://docs.docker.com/build/building/best-practices/ |
| D5 | Docker docs: Build secrets | https://docs.docker.com/build/building/secrets/ |
| D6 | Docker docs: Compose application model | https://docs.docker.com/compose/intro/compose-application-model/ |
| D7 | FastAPI: FastAPI in Containers - Docker | https://fastapi.tiangolo.com/deployment/docker/ |
| D8 | Pydantic: Settings management (pydantic-settings) | https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/ |
| D9 | AWS Secrets Manager: What is it? | https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is Docker / containerization and why use it? | R2 #4: 8 of 23 (1,4,5,9,11,12,13,14) | 3 (Q1,Q2,Q3) | must |
| 2 | Container vs virtual machine | inside #4 | 2 (Q2,Q3) | must |
| 3 | Config and environment variables | R2 #9: 7 of 23 (2,7,11,13,14,15,16) | 3 (Q3,Q4,Q5) | imp |
| 4 | Secrets management | inside #9 | 2 (Q2,Q3) | imp |
| 5 | Image vs container | — | 1 (Q3) | imp |
| 6 | Dockerfile; layers and build cache | — | 1 (Q3: Q10, Q46, Q47) | imp |
| 7 | Docker Compose | — | 2 (Q2,Q3) | aware |
| 8 | Multi-stage builds, .dockerignore, ARG vs ENV, CMD vs ENTRYPOINT | — | 1 (Q3) | aware (one line each; CMD vs ENTRYPOINT skipped per R2 skip list) |

## 3. Facts (each with its source)

Config
1. Config is "everything that is likely to vary between deploys": handles to the database and other backing services, credentials to external services, per-deploy values such as the hostname (D1).
2. "The twelve-factor app stores config in environment variables": easy to change per deploy, unlikely to be committed by accident, language-agnostic (D1). Config files are easy to check in by mistake (D1).
3. Litmus test: the codebase "could be made open source at any moment, without compromising any credentials" (D1). Internal config that does not vary between deploys (such as routes) is not config and stays in code (D1).
4. pydantic-settings: a `BaseSettings` class reads each field from an environment variable of the same name (case-insensitive by default); `SettingsConfigDict(env_file='.env')` loads a dotenv file; environment variables always take priority over the dotenv file; a missing required field raises a validation error ("Field required"); `SecretStr` is used for secret values (D8).

Secrets
5. Secret managers store, retrieve and rotate database credentials, API keys and other secrets; you replace hard-coded credentials with a runtime call; automatic rotation; rotating needs no app redeploy; access control and audit logs (D9).
6. Docker: build arguments and environment variables are inappropriate for secrets because they persist in the final image; use secret mounts (`RUN --mount=type=secret,id=...`, `docker build --secret id=...,src=...`) (D5).
7. Pipelines: CI/CD-managed variables or HashiCorp Vault, strict access control, never hardcode (Q2).

Images and containers
8. An image is a package of everything a container needs to start: OS files, the runtime, dependencies, code, default command; "Once built, an image never changes"; it is a stack of layers, each a set of file changes (D2).
9. A container is an isolated process with its own filesystem; a running instance of an image; many containers can start from one image, each adding a thin writable layer; containers share the image's layers (D2, D3).
10. Container vs VM: a VM boots its own full OS including its own kernel; a container has no guest OS and shares the host's kernel, so it is lighter and starts in about a second; VMs give stronger isolation (D3).

Dockerfile and builds
11. FastAPI's Dockerfile: `FROM python:3.x`, `WORKDIR /code`, copy `requirements.txt` first, `RUN pip install --no-cache-dir --upgrade -r ...`, then `COPY ./app`, `CMD ["fastapi", "run", "app/main.py", "--port", "80"]` (D7).
12. Copy only the requirements first because it rarely changes, so Docker reuses the cached install layer; copy the code near the end because it changes most often (D7). A cache miss invalidates all later layers (Q3).
13. Always use the exec form of `CMD` so the app can shut down gracefully (D7). Build and run: `docker build -t myimage .`, `docker run -d --name mycontainer -p 80:80 myimage` (D7).
14. Best practices: multi-stage builds give a smaller final image with only runtime files; `.dockerignore` excludes files from the build context; choose a trusted, minimal base image; use `USER` to run as a non-root user when possible; one concern per container as a rule of thumb (D4).
15. ARG is build-time only; ENV persists in the image and at runtime (Q3).

Compose
16. Docker Compose defines a multi-container application in a YAML file (`compose.yaml`) with services, networks and volumes; `docker compose up` starts it, `docker compose down` stops and removes it (D6).

## 4. Practical notes (real projects)

- FastAPI service: `app/config.py` with a pydantic-settings `Settings` class; `.env` for local development only, listed in `.gitignore` and `.dockerignore`; a committed `.env.example` documents the variable names without values.
- Production: secrets in AWS Secrets Manager / GCP Secret Manager / Vault, injected as environment variables or files by the platform (Kubernetes secrets, ECS task definitions); rotate on any leak.
- Dockerfile: slim base, requirements first, code last, non-root `USER`, exec-form `CMD`; CI builds one tagged image (lesson 31) that runs unchanged in staging and production.
- Local dev: `compose.yaml` with the API, Postgres and Redis; `docker compose up`.

## 5. Skip / one line

- CMD vs ENTRYPOINT, volumes, Swarm and Docker secrets, image save/export: skip (R2 skip list; GfG-only depth).
- Namespaces and cgroups: OS course.
- Kubernetes ConfigMaps/Secrets: lesson 31 at most.
- Distroless images, image signing, SBOMs: skip.
