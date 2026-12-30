/* Lesson 31: CI/CD and Safe Deployments (research: notes/research/lessons/31-cicd-deployments.md; R2 lesson L11, second half) */
(() => {
  // Top row: the pipeline. Bottom: production behind a load balancer, four app copies.
  const PIPE = {
    dev: { type: 'laptop', pos: [-320, -105], label: 'Asha (dev)', top: 'git push' },
    ci: { type: 'box', pos: [-170, -105], size: [64, 64, 38], color: 'purple', icon: 'gear', label: 'CI pipeline', sub: 'lint · test · build' },
    reg: { type: 'box', pos: [-20, -105], size: [60, 60, 34], color: 'blue', icon: 'box', label: 'Registry', sub: 'shop-api:a1b2c3d' },
    stg: { type: 'server', pos: [130, -105], label: 'staging' },
  };
  const OLD = () => ({ type: 'server', size: [60, 60], color: 'blue', label: 'v1.4' });
  const PROD = {
    lb: { type: 'box', pos: [-110, 135], size: [60, 60, 34], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    p1: { ...OLD(), pos: [75, 60] }, p2: { ...OLD(), pos: [200, 60] },
    p3: { ...OLD(), pos: [75, 210] }, p4: { ...OLD(), pos: [200, 210] },
  };
  const NEW = { color: 'green', label: 'v1.5' };
  const LINKS = { a1: { from: 'dev', to: 'ci' }, a2: { from: 'ci', to: 'reg' }, a3: { from: 'reg', to: 'stg' }, a4: { from: 'reg', to: 'lb', dashed: true },
    b1: { from: 'lb', to: 'p1' }, b2: { from: 'lb', to: 'p2' }, b3: { from: 'lb', to: 'p3' }, b4: { from: 'lb', to: 'p4' } };

  BK.lesson({
    id: 'cicd-deployments',
    summary: 'Every push is built and tested automatically, the same image moves to production, and blue-green, canary or rolling releases keep users safe with a fast way back.',
    minutes: 10,
    pronounce: { kubectl: 'cube control', 'v1.4': 'version 1.4', 'v1.5': 'version 1.5', Alembic: 'alembic', GitLab: 'git lab' },
    goals: [
      { text: 'CI vs continuous delivery vs continuous deployment', step: 1 },
      { text: 'The stages of a pipeline', step: 2 },
      { text: 'Kubernetes basics and rolling updates', step: 3 },
      { text: 'Blue-green deployment', step: 4 },
      { text: 'Canary releases (and feature flags)', step: 5 },
      { text: 'Rollbacks and safe database migrations', step: 6 },
    ],
    steps: [
      {
        short: 'CI vs CD', kind: 'concept', title: 'CI, continuous delivery, continuous deployment',
        body: [
          '**Continuous integration** (CI): every push is built and tested automatically, so problems show up within minutes, not on release day.',
          '**Continuous delivery** keeps every passing build ready to release at any time; a person decides when it goes to production. **Continuous deployment** goes one step further: every change that passes the pipeline goes to production automatically. You need continuous delivery before you can do continuous deployment.',
        ],
        blocks: [{ type: 'table', head: ['Practice', 'What happens'], rows: [['CI', 'every push is built and tested'], ['Continuous delivery', 'always releasable; a person releases'], ['Continuous deployment', 'every passing change is released automatically']] }],
        scene: { ents: { ...PIPE, ...PROD,
            gate: { type: 'tag', of: 'lb', text: 'a human approves, or automatic?', tone: 'info', dx: 0, dy: -40 } },
          links: LINKS,
          flows: [{ path: ['dev', 'ci', 'reg', 'stg'], kind: 'req', label: 'git push', back: { kind: 'ok', label: 'tests pass' }, every: 8 },
            { path: ['reg', 'lb'], kind: 'event', label: 'release', delay: 4.4, every: 8 }] },
      },
      {
        short: 'Pipeline stages', kind: 'how', title: 'The pipeline, stage by stage',
        body: [
          'A typical pipeline runs on every push. Lint and unit tests first, because they are fast, then integration tests (lesson 29). Then it builds the Docker image (lesson 30) and pushes it to a **registry**, tagged with the commit id.',
          'The same image deploys to staging, gets a quick smoke test, then goes to production. A red stage stops everything after it. Common tools: GitHub Actions, GitLab CI, Jenkins.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['on: push', 'jobs:', '  test:', '    runs-on: ubuntu-latest', '    steps:', '    - uses: actions/checkout@v6', '    - run: pip install ".[test]"', '    - run: pytest'], caption: '.github/workflows/ci.yml. Later jobs build and push the image, then deploy.' }],
        scene: { ents: { gate: null, ci: { state: 'hl' }, reg: { state: 'hl' }, lb: { state: 'dim' }, p1: { state: 'dim' }, p2: { state: 'dim' }, p3: { state: 'dim' }, p4: { state: 'dim' },
            st: { type: 'card', pos: [295, -110], title: 'Stages', icon: 'list', color: 'purple', lines: ['1 lint + unit tests', '2 integration tests', '3 build image :a1b2c3d', '4 push to registry', '5 deploy to staging', '6 smoke test → prod'] } },
          flows: [{ path: ['dev', 'ci'], kind: 'req', label: 'git push', every: 7 },
            { path: ['ci', 'reg'], kind: 'job', label: 'image a1b2c3d', delay: 1.2, every: 7 },
            { path: ['reg', 'stg'], kind: 'event', label: 'deploy', back: { kind: 'ok', label: 'smoke ok' }, delay: 2.6, every: 7 },
            { path: ['dev', 'ci'], kind: 'fail', label: 'tests fail: stop', drop: true, delay: 5.4, every: 7 }] },
      },
      {
        short: 'Kubernetes', kind: 'how', title: 'Kubernetes and rolling updates',
        body: [
          '**Kubernetes** runs containers across many machines. A **pod** is one or more containers. A **deployment** says, for example: keep four pods of image v1.5 running, and it replaces any that fail. A **service** gives them one stable address.',
          'Changing the image starts a **rolling update**: new pods start and pass their readiness check before old ones stop, a few at a time, so users see no downtime. `kubectl rollout undo` goes back to the previous version.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['kubectl set image deployment/api \\', '  api=shop-api:1.5', 'kubectl rollout status deployment/api', 'kubectl rollout undo deployment/api'] }],
        scene: { ents: { st: null, lb: { label: 'Service', sub: 'stable address', state: 'hl' }, p1: NEW, p2: NEW,
            k8s: { type: 'card', pos: [295, -110], title: 'Rolling update', icon: 'refresh', color: 'green', lines: ['v1.5 pods: 2 of 4 ready', 'old v1.4 pods stop after', 'new ones pass readiness', 'traffic never stops'] } },
          flows: [{ path: ['reg', 'lb', 'p3'], kind: 'event', label: 'v1.5 next', delay: 3, every: 7 },
            { path: ['lb', 'p1'], kind: 'req', label: 'req', every: 3.5 },
            { path: ['lb', 'p2'], kind: 'req', label: 'req', delay: 1.1, every: 3.5 },
            { path: ['lb', 'p4'], kind: 'req', label: 'req', delay: 2.2, every: 3.5 }] },
      },
      {
        short: 'Blue-green', kind: 'compare', title: 'Blue-green: switch all at once',
        body: [
          'Keep two identical production environments. **Blue** runs v1.4 and serves users. **Green** gets v1.5 and is tested while idle. Then the load balancer switches all traffic to green in one move.',
          'If anything breaks, switch back: rollback takes seconds. The cost is running two full environments, and the database must work with both versions during the switch.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'Blue-green trades money (double capacity for a while) for the fastest possible rollback.' }],
        scene: { ents: { k8s: null, lb: { label: 'Load balancer', sub: null },
            p1: { ...OLD(), pos: [75, 60], label: 'blue v1.4', state: 'dim' }, p2: { ...OLD(), pos: [200, 60], label: 'blue v1.4', state: 'dim' },
            p3: { ...NEW, label: 'green v1.5', state: 'good' }, p4: { ...NEW, label: 'green v1.5', state: 'good' },
            sw: { type: 'tag', of: 'lb', text: 'switch: 100% → green', tone: 'good', dx: 0, dy: -40 } },
          flows: [{ path: ['lb', 'p3'], kind: 'req', label: 'all users', every: 3 },
            { path: ['lb', 'p4'], kind: 'req', label: 'all users', delay: 1.5, every: 3 }] },
      },
      {
        short: 'Canary', kind: 'how', title: 'Canary: try it on a few users first',
        body: [
          'A **canary release** sends a small share of traffic, say 5 percent, to the new version, while everyone else stays on the old one. Watch its error rate and p99 latency on the dashboards (lesson 28).',
          'If it looks healthy, raise the share step by step to 100 percent. If not, route everyone back: only a few users ever saw the problem. **Feature flags** do the same for one feature inside a single build.',
        ],
        blocks: [{ type: 'flow', items: ['5%', 'watch errors, p99', '25%', 'watch', '100%'], hl: [1, 3] }],
        scene: { ents: { sw: null, p1: { label: 'v1.4' }, p2: { label: 'v1.4' }, p3: { ...OLD(), pos: [75, 210] }, p4: { ...NEW, label: 'canary v1.5', state: 'hl' },
            watch: { type: 'tag', of: 'lb', text: '5% to canary: errors? p99?', tone: 'accent', dx: 0, dy: -40 } },
          flows: [{ path: ['lb', 'p1'], kind: 'req', label: '95%', every: 3 },
            { path: ['lb', 'p2'], kind: 'req', label: '95%', delay: 1, every: 3 },
            { path: ['lb', 'p3'], kind: 'req', label: '95%', delay: 2, every: 3 },
            { path: ['lb', 'p4'], kind: 'event', label: '5%', delay: 1.5, every: 6 }] },
      },
      {
        short: 'Rollback + migrations', kind: 'mistake', title: 'Rollbacks, and migrations that allow them',
        body: [
          'Always have a way back: redeploy the previous image tag, switch blue-green back, or run a rollout undo. Code rolls back easily; data does not.',
          'So keep schema changes backward compatible. Run migrations with a tool like Alembic in the pipeline, and expand first: add the new column, deploy code that works with both shapes, and drop the old column only in a later release. Never rename or drop in the same release.',
        ],
        blocks: [{ type: 'steps', items: ['Add `phone_e164` (nullable): old code ignores it', 'Deploy code that writes both columns', 'Backfill the old rows', 'Later release: drop the old `phone` column'] }],
        scene: { ents: { watch: null, p4: { ...NEW, label: 'v1.5', state: 'bad' },
            pg: { type: 'db', pos: [-290, 135], label: 'Postgres', sub: 'schema fits v1.4 and v1.5' },
            rb: { type: 'tag', of: 'lb', text: 'errors up → roll back', tone: 'bad', dx: 0, dy: -40 } },
          links: { d1: { from: 'lb', to: 'pg', dashed: true } },
          flows: [{ path: ['reg', 'lb'], kind: 'event', label: 'redeploy v1.4', every: 6 },
            { path: ['lb', 'p4'], kind: 'event', label: 'v1.4', delay: 1.6, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Describe your pipeline in order, then name a release strategy and how you roll back. Mention migrations to stand out.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'CI builds and tests every change automatically. Continuous delivery keeps every passing build ready to release; continuous deployment releases it automatically. Blue-green, canary and rolling updates release without downtime and allow a fast rollback.' },
          { type: 'say', title: '30-second answer', text: 'On every push the pipeline lints, runs unit and integration tests, builds a Docker image tagged with the commit, and pushes it to a registry. That image goes to staging, gets smoke-tested, then goes to production. In Kubernetes the default is a rolling update gated by readiness probes. For risky changes I use a canary, a few percent of traffic first while watching errors and latency, or blue-green for an instant switch back. Migrations are backward compatible, expand then contract, so rolling back the code is always safe.' },
          { type: 'qa', items: [
            { q: 'Blue-green vs canary?', a: 'Blue-green switches all traffic at once between two full environments; canary moves a small share first and grows it while you watch metrics.' },
            { q: 'A deploy breaks production. First step?', a: 'Roll back to the last good image, then investigate with logs and traces.' }] },
        ],
        scene: { ents: { rb: null, p1: NEW, p2: NEW, p3: NEW, p4: NEW, ci: { state: 'hl' } },
          flows: [{ path: ['dev', 'ci', 'reg', 'stg'], kind: 'req', label: 'git push', back: { kind: 'ok', label: 'tests pass' }, every: 8 },
            { path: ['reg', 'lb'], kind: 'event', label: 'v1.5', delay: 4.4, every: 8 },
            { path: ['lb', 'p2'], kind: 'req', label: 'req', every: 4 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Automate every step from push to production, release in small safe steps, and always keep a fast way back.'],
        blocks: [{ type: 'checklist', items: [
          'CI: build + test every push. Delivery: always releasable, a human clicks. Deployment: automatic.',
          'Pipeline: lint, unit, integration, build image (commit tag), push to registry, staging, prod.',
          'Kubernetes: pods, a deployment keeps N running, a service gives one address; rolling update by default.',
          'Blue-green = switch all at once; canary = small share first, watch metrics. Feature flags per feature.',
          'Rollback = previous image. Migrations: backward compatible, expand then contract.'] }],
        scene: { ents: { lb: { state: 'hl' } },
          flows: [{ path: ['dev', 'ci', 'reg', 'stg'], kind: 'req', label: 'git push', back: { kind: 'ok', label: 'tests pass' }, every: 8 },
            { path: ['reg', 'lb'], kind: 'event', label: 'v1.5', delay: 4.4, every: 8 },
            { path: ['lb', 'p1'], kind: 'req', label: 'req', every: 4 },
            { path: ['lb', 'p4'], kind: 'req', label: 'req', delay: 2, every: 4 }] },
      },
    ],
  });
})();
