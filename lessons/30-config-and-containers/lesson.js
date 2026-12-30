/* Lesson 30: Config, Secrets and Docker Containers (research: notes/research/lessons/30-config-and-containers.md; R2 lesson L11, first half) */
(() => {
  const ENVS = {
    repo: { type: 'stack', pos: [-295, -70], n: 3, size: [70, 52], color: 'white', top: 'main', label: 'Git repo', sub: 'code, no secrets' },
    dev: { type: 'laptop', pos: [-140, 200], label: 'dev', sub: 'your laptop', top: 'localhost' },
    stg: { type: 'server', pos: [50, 200], label: 'staging' },
    prod: { type: 'server', pos: [240, 200], label: 'production' },
  };
  const ENV_TAGS = {
    t1: { type: 'tag', of: 'dev', text: 'DB=localhost', tone: 'info', dy: -40 },
    t2: { type: 'tag', of: 'stg', text: 'DB=stg-db', tone: 'info', dy: -40 },
    t3: { type: 'tag', of: 'prod', text: 'DB=prod-db', tone: 'info', dy: -40 },
  };
  const CODE_LINKS = { c1: { from: 'repo', to: 'dev' }, c2: { from: 'repo', to: 'stg' }, c3: { from: 'repo', to: 'prod' } };
  const IMG = {
    l1: { type: 'box', pos: [-95, 0], size: [90, 90, 18], color: 'slate', label: 'Docker image', sub: 'read-only layers' },
    l2: { type: 'box', pos: [-95, 0], z: 18, size: [90, 90, 18], color: 'blue' },
    l3: { type: 'box', pos: [-95, 0], z: 36, size: [90, 90, 18], color: 'accent', icon: 'code' },
  };
  const IMG_LINKS = { c1: null, c2: null, c3: null, b1: { from: 'repo', to: 'l1' }, r1: { from: 'l1', to: 'dev' }, r2: { from: 'l1', to: 'stg' }, r3: { from: 'l1', to: 'prod' } };
  const VAULT = { vault: { type: 'box', pos: [250, -20], size: [56, 56, 34], color: 'yellow', icon: 'lock', label: 'Secrets Manager', sub: 'e.g. AWS, Vault' } };

  BK.lesson({
    id: 'config-and-containers',
    summary: 'Keep settings and secrets out of the code, in the environment. Package the app once as a Docker image and run that same image everywhere.',
    minutes: 9,
    pronounce: { Dockerfile: 'docker file', dockerignore: 'docker ignore', Vault: 'vault', pydantic: 'pie dantic' },
    goals: [
      { text: 'Config in environment variables (twelve-factor)', step: 1 },
      { text: 'Typed settings that fail fast', step: 2 },
      { text: 'Secrets: never in git, a secret manager in production', step: 3 },
      { text: 'Image vs container, container vs VM', step: 4 },
      { text: 'A Dockerfile, layers and the build cache', step: 5 },
      { text: 'Build once, run everywhere; Compose', step: 6 },
    ],
    steps: [
      {
        short: 'Config in env', kind: 'concept', title: 'Same code, different settings',
        body: [
          'The same app runs on a laptop, in staging and in production. What changes between them is **config**: the database address, API keys, feature flags. The twelve-factor rule: keep config out of the code, in **environment variables**.',
          'A quick test: could you make the repo public right now without leaking a single credential? If yes, config is in the right place. Settings that never change between deploys, like routes, stay in code.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['# production', 'DATABASE_URL=postgresql://prod-db/shop', 'PAYMENT_API_KEY=…   # from secrets', 'DEBUG=false'] }],
        scene: { ents: { ...ENVS, ...ENV_TAGS }, links: CODE_LINKS,
          flows: [{ path: ['repo', 'dev'], kind: 'data', label: 'same code', every: 6 },
            { path: ['repo', 'stg'], kind: 'data', label: 'same code', delay: 0.4, every: 6 },
            { path: ['repo', 'prod'], kind: 'data', label: 'same code', delay: 0.8, every: 6 }] },
      },
      {
        short: 'Typed settings', kind: 'how', title: 'Read config once, with types',
        body: [
          'Read all settings in one place at startup. With **pydantic-settings**, a class lists each setting and its type. Values come from environment variables, and locally from a `.env` file. Real environment variables win over the file.',
          'If a required setting is missing or has the wrong type, the app refuses to start with a clear error, instead of failing at 2 a.m. on the first request that needs it.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['from pydantic_settings import (', '    BaseSettings, SettingsConfigDict)', 'class Settings(BaseSettings):', '    model_config = SettingsConfigDict(', '        env_file=".env")', '    database_url: str', '    debug: bool = False', 'settings = Settings()  # fails fast'] }],
        scene: { ents: { t1: null, t2: null, t3: null, dev: { badge: '.env file' }, stg: { badge: 'env vars' }, prod: { badge: 'env vars', state: 'bad' },
            set: { type: 'card', pos: [215, -110], title: 'Settings() at startup', icon: 'gear', color: 'purple', lines: ['database_url  env       ✓', 'debug         default   ✓', 'api_key       missing   ✗', '→ refuses to start'] } },
          flows: [{ path: ['repo', 'prod'], kind: 'data', label: 'deploy', every: 6 },
            { path: ['repo', 'dev'], kind: 'data', label: 'run', delay: 0.6, every: 6 }] },
      },
      {
        short: 'Secrets', kind: 'mistake', title: 'Secrets never go in git',
        body: [
          'Passwords and API keys are config too, but riskier. Never commit them: list `.env` in `.gitignore`. Never bake them into a Docker image either, because build arguments and ENV values stay inside it.',
          'In production, keep them in a **secret manager** such as AWS Secrets Manager or HashiCorp Vault. The app fetches them at runtime, access is controlled and logged, and keys can be rotated without a redeploy. If a key ever leaks, rotate it at once.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'Commit a `.env.example` with the variable names and no values, so new developers know what to set.' }],
        scene: { ents: { ...VAULT, set: null, repo: { state: 'bad' }, vault: { ...VAULT.vault, state: 'hl' },
            leak: { type: 'card', pos: [215, -110], title: 'Pushed by mistake', icon: 'warn', color: 'red', lines: ['.env', 'PAYMENT_API_KEY=sk_live_…', '→ in git history forever', '→ rotate the key now'] } },
          links: { v1: { from: 'vault', to: 'prod' } },
          flows: [{ path: ['vault', 'prod'], kind: 'token', label: 'DB password', every: 6 },
            { path: ['vault', 'prod'], kind: 'token', label: 'API key', delay: 2, every: 6 }] },
      },
      {
        short: 'Image vs container', kind: 'concept', title: 'Images and containers',
        body: [
          'It works on my machine but fails on the server: a different Python version or a missing library. Docker packages everything the app needs, runtime, libraries, code and start command, into an **image**, which never changes once built.',
          'A **container** is a running instance of an image: an isolated process with its own files. Many containers can start from one image. A container has no guest operating system; it shares the host\'s kernel, so it starts in about a second. The OS course has the details.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Virtual machine', items: ['Own guest OS and kernel', 'Heavier, boots in minutes', 'Stronger isolation'] }, right: { title: 'Container', items: ['Shares the host kernel', 'Light, starts in about a second', 'Runs one app and its libraries'] } }],
        scene: { ents: { ...IMG, leak: null, repo: { state: 'dim' }, vault: { state: 'dim' }, l3: { ...IMG.l3, state: 'hl' } },
          links: IMG_LINKS,
          flows: [{ path: ['l1', 'dev'], kind: 'event', label: 'docker run', every: 6 },
            { path: ['l1', 'stg'], kind: 'event', label: 'docker run', delay: 0.6, every: 6 },
            { path: ['l1', 'prod'], kind: 'event', label: 'docker run', delay: 1.2, every: 6 }] },
      },
      {
        short: 'Dockerfile', kind: 'how', title: 'A Dockerfile for a FastAPI app',
        body: [
          'A **Dockerfile** lists the steps that build the image. Each instruction adds a read-only **layer**, and Docker reuses layers it has built before.',
          'So order matters: copy `requirements.txt` and install packages first, because they rarely change, then copy the app code, which changes on every commit. A code edit then rebuilds only the last layer. Use the exec form of CMD, with brackets, so the app shuts down cleanly.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['FROM python:3.12-slim', 'WORKDIR /code', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'COPY ./app ./app', 'RUN useradd --create-home app', 'USER app', 'CMD ["fastapi", "run", "app/main.py"]'] }],
        scene: { ents: { l1: { state: 'hl' }, l2: { state: 'hl' }, l3: { state: 'hl' }, repo: { state: 'hl' }, vault: { state: 'dim' },
            lay: { type: 'card', pos: [215, -110], title: 'Image layers', icon: 'layers', color: 'blue', lines: ['3  COPY ./app        rebuilt', '2  RUN pip install   cached', '1  FROM python:3.12  cached'] },
            rb: { type: 'tag', of: 'l3', text: 'only this layer rebuilds', tone: 'accent', dx: 0, dy: -36 } },
          flows: [{ path: ['repo', 'l1'], kind: 'job', label: 'docker build', every: 5 }] },
      },
      {
        short: 'Build once', kind: 'how', title: 'Build once, run everywhere',
        body: [
          'Build the image once, then run the same image in dev, staging and production. Only the environment variables differ, so what you tested is exactly what ships.',
          'A few habits. A `.dockerignore` keeps `.env` and `.git` out of the image. A `USER` line runs the app as a non-root user. A **multi-stage build** leaves build tools behind for a smaller image. Locally, **Docker Compose** starts the API and Postgres together with `docker compose up`.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['docker build -t shop-api:1.4 .', 'docker run -p 8000:8000 \\', '  -e DATABASE_URL="$DB_URL" \\', '  shop-api:1.4'] }],
        scene: { ents: { ...ENV_TAGS, lay: null, rb: null, vault: { state: 'dim' },
            same: { type: 'card', pos: [215, -110], title: 'One image, three places', icon: 'box', color: 'green', lines: ['shop-api:1.4  dev  ✓', 'shop-api:1.4  stg  ✓', 'shop-api:1.4  prod ✓', 'only the env vars differ'] } },
          flows: [{ path: ['l1', 'dev'], kind: 'ok', label: 'shop-api:1.4', every: 6 },
            { path: ['l1', 'stg'], kind: 'ok', label: 'shop-api:1.4', delay: 0.5, every: 6 },
            { path: ['l1', 'prod'], kind: 'ok', label: 'shop-api:1.4', delay: 1, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Docker and config questions come together often. Show the flow: settings from the environment, secrets from a manager, one image everywhere.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Config is everything that changes between deploys; it lives in environment variables, and secrets come from a secret manager. A Docker image is an immutable package of the app and its dependencies; a container is a running instance of it.' },
          { type: 'say', title: '30-second answer', text: 'The app reads typed settings from environment variables with pydantic-settings, uses a .env file only locally, and fails fast if something is missing. Secrets never go in git or in the image; in production they come from a secret manager and get rotated. I package the service with a Dockerfile: slim base, dependencies before code for caching, a non-root user and a .dockerignore. CI builds the image once, and the same image runs in staging and production with different environment variables.' },
          { type: 'qa', items: [
            { q: 'Container vs VM?', a: 'A VM runs its own guest OS and kernel; a container shares the host kernel, so it is lighter and starts in about a second, with weaker isolation.' },
            { q: 'Image vs container?', a: 'An image is the read-only package; a container is a running instance of it with a thin writable layer.' },
            { q: 'How do you manage secrets?', a: 'Never in git or images. Locally a git-ignored .env; in production a secret manager with access control, audit logs and rotation.' }] },
        ],
        scene: { ents: { ...VAULT, same: null, vault: { ...VAULT.vault, state: 'hl' }, l1: { state: 'hl' }, l2: { state: 'hl' }, l3: { state: 'hl' } },
          flows: [{ path: ['l1', 'prod'], kind: 'ok', label: 'shop-api:1.4', every: 6 },
            { path: ['vault', 'prod'], kind: 'token', label: 'secrets', delay: 1.4, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Code in git, config in the environment, secrets in a vault, and one immutable image for every environment. Next: the pipeline that builds and ships it.'],
        blocks: [{ type: 'checklist', items: [
          'Config = what varies between deploys. Keep it in environment variables, not code.',
          'Typed settings (pydantic-settings), .env only locally, fail fast at startup.',
          'Secrets: never in git or images; a secret manager in production; rotate on leaks.',
          'Image = immutable layers; container = running instance; containers share the host kernel.',
          'Dockerfile: dependencies first, code last, non-root user, .dockerignore. Build once, run everywhere.'] }],
        scene: { ents: { l1: { state: 'hl' }, l2: { state: 'hl' }, l3: { state: 'hl' } },
          flows: [{ path: ['l1', 'dev'], kind: 'ok', label: 'shop-api:1.4', every: 6 },
            { path: ['l1', 'stg'], kind: 'ok', label: 'shop-api:1.4', delay: 0.5, every: 6 },
            { path: ['l1', 'prod'], kind: 'ok', label: 'shop-api:1.4', delay: 1, every: 6 },
            { path: ['vault', 'prod'], kind: 'token', label: 'secrets', delay: 1.6, every: 6 }] },
      },
    ],
  });
})();
