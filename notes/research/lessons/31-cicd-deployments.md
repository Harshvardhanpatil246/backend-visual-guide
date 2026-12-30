# Lesson 31 `cicd-deployments`: CI/CD and Safe Deployments (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L11, second half, rows #3 (CI/CD, 9 of 23 lists), #10 (blue-green, canary, rollback, zero downtime, 7), #19 (Kubernetes, 5), #21 (schema migrations in continuous delivery, 4).
Related: lesson 29 (tests run in CI), 30 (the image, config per environment), 28 (watch the canary), 16 (load balancers), 28/health checks (readiness gates rollouts).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh DevOps questions (R2 #11) | https://roadmap.sh/questions/devops | "Explain the difference between continuous integration and continuous deployment"; "What is a build pipeline?"; "Name some popular CI/CD tools"; "What is Kubernetes, and why is it used?" (rolling updates, self-healing); "What is a rollback, and when would you perform one?"; "Describe how you would set up a CI/CD pipeline from scratch"; "Describe the process of blue-green deployment"; "Explain the concept of a canary release"; "How would you optimize a CI/CD pipeline?" (parallel jobs, caching, fast tests first); "How would you implement zero-downtime deployments?" (blue-green, canary, rolling, feature flags); "Describe your approach to handling data migrations in a continuous deployment pipeline" (backward compatible, schema first, cleanup later) |
| Q2 | roadmap.sh backend questions (R2 #1) | https://roadmap.sh/questions/backend | "How would you set up a CI/CD pipeline for backend services?" (build on push, tests, deploy only after tests pass, artifact repository, rollback plan); "Describe the use of blue-green deployment"; "How do you manage schema migrations in a continuous delivery environment?" (migrations in version control, automated tools) |
| Q3 | Final Round AI backend questions (R2 #4) | https://www.finalroundai.com/blog/backend-developer-interview-questions | "How do you approach database migrations in a production environment?" (staging first, versioned migration tool, rollback strategy); "a project where you implemented CI/CD" (Jenkins, Docker) |
| Q4 | hackajob backend questions 2025 (R2 #3) | https://hackajob.com/talent/technical-assessment/backend-developer-interview-questions-preparation-guide-for-2025 | "How do you set up CI for backend projects?" (lint, test, build, deploy; GitHub Actions, GitLab CI, Jenkins); 500s after a deploy → check recent deployments, consider rollback |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | Martin Fowler: ContinuousDelivery | https://martinfowler.com/bliki/ContinuousDelivery.html |
| D2 | Martin Fowler: BlueGreenDeployment | https://martinfowler.com/bliki/BlueGreenDeployment.html |
| D3 | Martin Fowler / Danilo Sato: CanaryRelease | https://martinfowler.com/bliki/CanaryRelease.html |
| D4 | Kubernetes: Deployments | https://kubernetes.io/docs/concepts/workloads/controllers/deployment/ |
| D5 | Kubernetes: Pods | https://kubernetes.io/docs/concepts/workloads/pods/ |
| D6 | Kubernetes: Service | https://kubernetes.io/docs/concepts/services-networking/service/ |
| D7 | GitHub Docs: Building and testing Python | https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-python |
| D8 | Docker Docs: GitHub Actions (build and push) | https://docs.docker.com/build/ci/github-actions/ |
| D9 | Alembic tutorial | https://alembic.sqlalchemy.org/en/latest/tutorial.html |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is CI/CD; how would you set up a pipeline? | R2 #3: 9 of 23 (1,3,4,5,6,8,11,12,13) | 4 (Q1,Q2,Q3,Q4) | must |
| 2 | CI vs continuous delivery vs continuous deployment | inside #3 | 1 (Q1) | must |
| 3 | Blue-green, canary, rollback, zero downtime | R2 #10: 7 of 23 (1,2,6,8,11,12,14) | 2 (Q1,Q2) | imp |
| 4 | Kubernetes: what and why | R2 #19: 5 of 23 (2,11,12,13,14) | 1 (Q1) | imp (one step) |
| 5 | Schema migrations in continuous delivery | R2 #21: 4 of 23 (1,4,8,11) | 3 (Q1,Q2,Q3) | aware |
| 6 | CI/CD tools | inside #3 | 2 (Q1,Q4) | aware |
| 7 | Optimizing a slow pipeline | — | 1 (Q1) | aware |

## 3. Facts (each with its source)

CI and CD
1. Continuous integration: integrating, building and testing code automatically (D1); CI automatically builds and tests each committed change (Q1).
2. Continuous delivery: "the software can be released to production at any time"; the team may choose not to deploy every change (D1).
3. Continuous deployment: "every change goes through the pipeline and automatically gets put into production"; it requires continuous delivery (D1).
4. A deployment pipeline promotes builds through increasingly production-like environments with automated builds and tests (D1). Deploy only after tests pass, keep built artifacts in a repository, plan a rollback (Q2). Run fast tests early; parallelize and cache to speed the pipeline (Q1).
5. GitHub Actions Python workflow: `on: [push]`, `runs-on: ubuntu-latest`, `actions/checkout@v6`, `actions/setup-python@v5`, `pip install -r requirements.txt`, `pytest`; runners have pip installed (D7).
6. Building and pushing images from GitHub Actions: `docker/login-action`, `docker/setup-buildx-action`, `docker/build-push-action` with `push` and `tags`; registry credentials from repository secrets (D8). Tools on lists: GitHub Actions, GitLab CI, Jenkins, CircleCI (Q1, Q4).

Kubernetes (awareness)
7. A Pod is the smallest deployable unit: a group of one or more containers with shared storage and network (D5).
8. A Deployment provides declarative updates for Pods: you describe a desired state (for example `replicas: 3` of an image) and the controller moves the actual state to it at a controlled rate (D4).
9. A Service exposes a network application running as one or more Pods; Pods are ephemeral and their IPs change, and the Service decouples clients from them (D6).
10. Changing the Pod template (for example the image) triggers a rollout; RollingUpdate defaults `maxUnavailable` 25% and `maxSurge` 25%; `kubectl rollout status deployment/<name>`; `kubectl rollout undo deployment/<name>` returns to the previous revision; `revisionHistoryLimit` defaults to 10 (D4). Kubernetes is used for rolling updates and self-healing (Q1).

Deployment strategies
11. Blue-green: two production environments as identical as possible; one is live; test the new release on the idle one; switch the router so all requests go to the new one; roll back by switching back (D2).
12. Blue-green and the database: deploy schema changes separately; first make the schema work with both the old and new versions, then deploy, and remove old support later (D2).
13. Canary: roll out to a small subset of users first, ramp up while monitoring metrics; rollback is rerouting users back to the old version; the name comes from canaries in coal mines (D3).
14. Zero-downtime options: blue-green, canary, rolling updates, feature flags (Q1).
15. Rollback: return to a previous stable state after a bad deployment (crashes, serious bugs, security or performance problems) (Q1).

Migrations
16. Keep migrations in version control and run them with automated tools (Q2); test in staging, keep a rollback strategy (Q3); keep schema changes backward compatible, schema first, then the application, cleanup later (Q1).
17. Alembic: `alembic revision -m "..."` creates a migration script with `upgrade()` and `downgrade()`; `alembic upgrade head` applies pending migrations; `alembic downgrade -1` reverts one (D9).

## 4. Practical notes (real projects)

- GitHub Actions on every push and pull request: lint, unit tests, integration tests (Postgres service container), build the image, push `registry/shop-api:<commit sha>` on main; deploy to staging, smoke test, then promote the same tag to production (manual approval = continuous delivery; automatic = continuous deployment).
- Kubernetes Deployment with readiness and liveness probes (lesson 28); `kubectl set image` or a GitOps tool changes the tag; rolling update by default; canary with a second Deployment or a service mesh / Argo Rollouts (name only).
- Migrations: `alembic upgrade head` as a pipeline step before the new code; expand → migrate → contract across releases.
- Rollback: redeploy the previous tag; keep it simple and practiced.

## 5. Skip / one line

- Kubernetes internals (control plane, etcd, scheduler, kubelet), Helm, Operators, StatefulSets, GitOps, Terraform/IaC: skip (R2 skip list; DevOps-role depth).
- Pipeline metrics (DORA: deployment frequency, lead time, MTTR, change failure rate): skip or one line.
- DevSecOps scanning: skip.
- Feature flags: one line.
