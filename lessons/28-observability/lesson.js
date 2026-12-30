/* Lesson 28: Observability: Logs, Metrics, Traces and Health Checks (research: notes/research/lessons/28-observability.md; R2 lesson L9) */
(() => {
  const BASE = {
    asha: { type: 'laptop', pos: [-320, 40], label: 'Asha', top: 'shop.in' },
    gw: { type: 'box', pos: [-175, 40], size: [60, 60, 36], color: 'purple', icon: 'arrow', label: 'Gateway' },
    ord: { type: 'box', pos: [-35, 40], size: [64, 64, 40], color: 'accent', icon: 'code', label: 'Orders' },
    pay: { type: 'box', pos: [105, 40], size: [64, 64, 40], color: 'teal', icon: 'coin', label: 'Payments' },
    db: { type: 'db', pos: [245, 40], label: 'Database' },
  };
  const LINKS = { p1: { from: 'asha', to: 'gw' }, p2: { from: 'gw', to: 'ord' }, p3: { from: 'ord', to: 'pay' }, p4: { from: 'pay', to: 'db' } };
  const PATH = ['asha', 'gw', 'ord', 'pay', 'db'];
  const LOGS = { logs: { type: 'stack', pos: [-35, 200], n: 3, size: [70, 50], color: 'pink', top: 'JSON', label: 'Log store', sub: 'e.g. ELK' } };
  const LOG_LINKS = { l1: { from: 'gw', to: 'logs', dashed: true }, l2: { from: 'ord', to: 'logs', dashed: true }, l3: { from: 'pay', to: 'logs', dashed: true } };
  const SPANS = {
    s1: { type: 'meter', pos: [190, -185], w: 240, value: 1, color: 'purple', top: 'gateway  2.4 s' },
    s2: { type: 'meter', pos: [191, -145], w: 226, value: 1, color: 'accent', top: 'orders  2.3 s' },
    s3: { type: 'meter', pos: [194, -105], w: 214, value: 1, color: 'teal', top: 'payments  2.2 s' },
    s4: { type: 'meter', pos: [200, -65], w: 196, value: 1, color: 'red', top: 'DB query  2.0 s' },
  };

  BK.lesson({
    id: 'observability',
    summary: 'You cannot fix what you cannot see. Structured logs, metrics, traces and health checks tell you what broke, how badly, and where the time went.',
    minutes: 10,
    pronounce: { structlog: 'struct log', OpenTelemetry: 'open telemetry', traceparent: 'trace parent', ELK: 'E L K', Grafana: 'grafana', Jaeger: 'yay ger' },
    goals: [
      { text: 'What observability is: logs, metrics, traces', step: 1 },
      { text: 'Structured logs with a request id', step: 2 },
      { text: 'Metrics: types, golden signals, p95 / p99', step: 3 },
      { text: 'Alerts on symptoms; SLI, SLO, SLA', step: 4 },
      { text: 'Distributed traces and the trace id', step: 5 },
      { text: 'Health checks: liveness vs readiness', step: 6 },
    ],
    steps: [
      {
        short: 'Why observe', kind: 'why', title: 'Production is failing. Where do you look?',
        body: [
          'Asha\'s orders fail with 500. In production there is no debugger to attach, and one request passes through a gateway, two services and a database.',
          '**Observability** means you can tell what is wrong from what the system outputs. Three signals do most of the work: **logs** say what happened, **metrics** say how much and how fast, **traces** show where the time went. **Health checks** tell the platform which copies are alive.',
        ],
        blocks: [{ type: 'layers', items: [{ title: 'Logs', sub: 'what happened (events)' }, { title: 'Metrics', sub: 'how much, how fast (numbers over time)' }, { title: 'Traces', sub: 'where the time went (one request, every hop)' }] }],
        scene: { ents: { ...BASE,
            q1: { type: 'tag', of: 'ord', text: '?', tone: 'bad', dy: -36 },
            q2: { type: 'tag', of: 'pay', text: '?', tone: 'bad', dy: -36 } },
          links: LINKS,
          flows: [{ path: PATH.slice(0, 4), kind: 'req', label: 'POST /orders', back: { kind: 'fail', label: '500' }, every: 6 }] },
      },
      {
        short: 'Logs', kind: 'how', title: 'Logs: structured, with a request id',
        body: [
          'Write **structured logs**: one JSON object per event, with the time, level, service, an event name and the **request id**. Then you can search and filter them, instead of grepping text.',
          'Ship every service\'s logs to one central store, such as the ELK stack, so all lines for one request are found together. Log errors with context, and never log passwords, tokens or card numbers.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['@app.middleware("http")', 'async def request_id(req, call_next):', '    h = req.headers', '    rid = h.get("X-Request-ID")', '    rid = rid or str(uuid4())', '    clear_contextvars()', '    bind_contextvars(request_id=rid)', '    return await call_next(req)'], caption: 'structlog adds request_id to every log line after this.' }],
        scene: { ents: { ...LOGS, q1: null, q2: null, logs: { ...LOGS.logs, state: 'hl' },
            line: { type: 'card', pos: [215, -95], title: 'One log line', icon: 'file', color: 'pink', lines: ['{"level": "error",', ' "service": "payments",', ' "event": "charge_failed",', ' "request_id": "r-7f3a",', ' "ms": 2003}'] } },
          links: LOG_LINKS,
          flows: [{ path: PATH.slice(0, 4), kind: 'req', label: 'r-7f3a', every: 6 },
            { path: ['gw', 'logs'], kind: 'msg', label: 'r-7f3a', delay: 0.8, every: 6 },
            { path: ['ord', 'logs'], kind: 'msg', label: 'r-7f3a', delay: 1.5, every: 6 },
            { path: ['pay', 'logs'], kind: 'msg', label: 'r-7f3a error', delay: 2.2, every: 6 }] },
      },
      {
        short: 'Metrics', kind: 'how', title: 'Metrics: the four golden signals',
        body: [
          '**Metrics** are numbers over time. A **counter** only goes up, like requests served. A **gauge** goes up and down, like memory in use. A **histogram** puts values such as request durations into buckets.',
          'Watch the four **golden signals**: latency, traffic, errors and saturation. Measure latency as percentiles, p95 and p99, because an average hides the slow tail. Prometheus scrapes each service\'s metrics, and Grafana draws the dashboards.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'For LLM calls, also track latency, errors and tokens used per request (lesson 44).' }],
        scene: { ents: { line: null, logs: { state: 'dim' },
            prom: { type: 'box', pos: [-60, -115], size: [60, 60, 34], color: 'blue', icon: 'chart', label: 'Prometheus', sub: 'scrapes /metrics' },
            dash: { type: 'card', pos: [215, -95], title: 'Dashboard (Grafana)', icon: 'chart', color: 'blue', lines: ['traffic     850 req/s', 'errors      4.2 %', 'latency p50 120 ms', 'latency p99 2.1 s', 'saturation  CPU 91 %'] } },
          links: { m1: { from: 'prom', to: 'gw', dashed: true }, m2: { from: 'prom', to: 'ord', dashed: true }, m3: { from: 'prom', to: 'pay', dashed: true } },
          flows: [{ path: ['prom', 'gw'], kind: 'event', label: 'scrape', back: { kind: 'data', label: 'counters' }, every: 6 },
            { path: ['prom', 'ord'], kind: 'event', label: 'scrape', back: { kind: 'data', label: 'histogram' }, delay: 0.6, every: 6 },
            { path: ['prom', 'pay'], kind: 'event', label: 'scrape', back: { kind: 'data', label: 'gauges' }, delay: 1.2, every: 6 }] },
      },
      {
        short: 'Alerts & SLOs', kind: 'how', title: 'Alert on what users feel',
        body: [
          'Alert on **symptoms** users feel, such as a high error rate or a slow p99, not on every cause, like one busy CPU. Every page to the on-call engineer should be urgent and actionable.',
          'Teams write the target down. An **SLI** is a measurement, like the share of requests that succeed. An **SLO** is the target, like 99.9 percent over 30 days. An **SLA** is a contract with customers, with penalties if it is missed.',
        ],
        blocks: [{ type: 'table', head: ['', 'Example'], rows: [['SLI (measure)', 'successful requests / all requests'], ['SLO (target)', '99.9% over 30 days'], ['SLA (contract)', '99.5%, or the customer gets credits']] }],
        scene: { ents: { dash: { lines: ['errors      4.2 %  (SLO 0.1 %)', 'latency p99 2.1 s  (SLO 1 s)'], title: 'Symptoms vs SLO', icon: 'warn', color: 'red' },
            alert: { type: 'box', pos: [-215, -115], size: [52, 52, 32], color: 'red', icon: 'bell', label: 'Alert', sub: 'error rate > SLO' },
            rahul: { type: 'user', pos: [-325, -95], label: 'Rahul', sub: 'on-call' } },
          links: { a1: { from: 'prom', to: 'alert' }, a2: { from: 'alert', to: 'rahul' } },
          flows: [{ path: ['prom', 'pay'], kind: 'event', label: 'scrape', back: { kind: 'fail', label: 'errors 4.2 %' }, every: 6 },
            { path: ['prom', 'alert', 'rahul'], kind: 'fail', label: 'page!', delay: 2.4, every: 6 }] },
      },
      {
        short: 'Traces', kind: 'how', title: 'Traces: follow one request',
        body: [
          'A **trace** follows one request through every service. Each step is a **span** with a start, an end and a parent, so the waterfall shows where the time went: here, a database query inside payments took two seconds.',
          'The trace id travels between services in a header, `traceparent`, and goes into every log line, so logs and traces connect. **OpenTelemetry** can instrument common frameworks, HTTP clients and database drivers automatically.',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: ['pip install opentelemetry-distro \\', '  opentelemetry-exporter-otlp', 'opentelemetry-bootstrap -a install', 'OTEL_SERVICE_NAME=orders \\', '  opentelemetry-instrument \\', '  python main.py'], caption: 'Spans go to a tracing backend such as Jaeger.' }],
        scene: { ents: { ...SPANS, dash: null, alert: null, rahul: null, prom: null, db: { state: 'bad' },
            tp: { type: 'card', pos: [-205, -100], title: 'Header on every hop', icon: 'tag', color: 'purple', lines: ['traceparent:', '00-a0892f35…-f03067aa…-01', '   trace id     span id'] } },
          flows: [{ path: PATH, kind: 'req', label: 'traceparent', back: { kind: 'data', label: '2.4 s' }, every: 7 }] },
      },
      {
        short: 'Health checks', kind: 'how', title: 'Health checks: alive, and ready?',
        body: [
          'Platforms like Kubernetes check every copy of a service. **Liveness**, often `/health`, asks: is the process alive and not stuck? If it fails, the container is restarted. Keep it simple, so a slow database does not cause restarts.',
          '**Readiness**, often `/ready`, asks: can it serve now, with its database reachable? If not, traffic stops going to it, but nothing restarts. A startup probe gives slow starters time first.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['@app.get("/health")', 'def health():', '    return {"status": "ok"}', '', '@app.get("/ready")', 'def ready():', '    db.execute("SELECT 1")  # or 5xx', '    return {"status": "ready"}'] }],
        scene: { ents: { s1: null, s2: null, s3: null, s4: null, tp: null, db: { state: 'bad' }, pay: { state: 'off' },
            k8s: { type: 'box', pos: [-60, -115], size: [60, 60, 34], color: 'slate', icon: 'gear', label: 'Kubernetes', sub: 'probes every few s' },
            nr: { type: 'tag', of: 'pay', text: 'not ready: no traffic', tone: 'bad', dx: 0, dy: -40 } },
          links: { h1: { from: 'k8s', to: 'ord', dashed: true }, h2: { from: 'k8s', to: 'pay', dashed: true } },
          flows: [{ path: ['k8s', 'ord'], kind: 'event', label: 'GET /health', back: { kind: 'ok', label: '200' }, every: 6 },
            { path: ['k8s', 'pay'], kind: 'event', label: 'GET /ready', back: { kind: 'fail', label: '503' }, delay: 2, every: 6 },
            { path: ['asha', 'gw', 'ord'], kind: 'req', label: 'GET /menu', back: { kind: 'ok', label: '200' }, delay: 3.4, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['This is the most asked question in this module. Name the three signals, give a tool for each, then walk through debugging one incident.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Observability is being able to understand what a running system is doing from its outputs: structured logs, metrics and traces, plus health checks.' },
          { type: 'say', title: '30-second answer', text: 'Every service writes structured JSON logs with a request or trace id to a central store, and never logs secrets. It exposes metrics for the golden signals, latency as p95 and p99, traffic, errors and saturation, scraped by Prometheus and shown in Grafana. Alerts fire on symptoms against SLOs, such as error rate or p99 latency. OpenTelemetry traces follow each request across services. Liveness and readiness endpoints let Kubernetes restart stuck pods and send traffic only to ready ones. To debug: alert, dashboard, trace, then that trace\'s logs.' },
          { type: 'qa', items: [
            { q: 'Production starts returning 500s. What do you do?', a: 'Check the dashboard: since when, which endpoint, was there a deploy? Open a failing trace to find the hop, read its logs by trace id, and roll back if a deploy caused it.' },
            { q: 'Liveness vs readiness?', a: 'Liveness fails: restart the container. Readiness fails: stop sending it traffic, no restart.' },
            { q: 'What is a correlation id?', a: 'A unique id per request, passed between services and written in every log line, so one request\'s logs can be found together.' }] },
        ],
        scene: { ents: { k8s: null, nr: null, logs: { state: null }, db: { state: null }, pay: { state: null },
            prom: { type: 'box', pos: [-60, -115], size: [60, 60, 34], color: 'blue', icon: 'chart', label: 'Prometheus', sub: 'metrics' } },
          links: { h1: null, h2: null, m2: { from: 'prom', to: 'ord', dashed: true } },
          flows: [{ path: PATH, kind: 'req', label: 'trace r-7f3a', back: { kind: 'ok', label: '201' }, every: 7 },
            { path: ['ord', 'logs'], kind: 'msg', label: 'log', delay: 1.2, every: 7 },
            { path: ['prom', 'ord'], kind: 'event', label: 'scrape', delay: 2.5, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Logs say what happened, metrics say how bad, traces say where. Health checks keep only working copies in service.'],
        blocks: [{ type: 'checklist', items: [
          'Structured JSON logs with a request / trace id, in one central store. No secrets in logs.',
          'Metrics: counter, gauge, histogram. Golden signals: latency (p95, p99), traffic, errors, saturation.',
          'Alert on symptoms against an SLO. SLI = measure, SLO = target, SLA = contract.',
          'Traces: spans per hop, trace id in the traceparent header and in logs; OpenTelemetry.',
          'Liveness fails → restart. Readiness fails → no traffic. Debug: alert → dashboard → trace → logs.'] }],
        scene: { ents: { prom: { state: 'hl' }, logs: { state: 'hl' } },
          flows: [{ path: PATH, kind: 'req', label: 'trace r-7f3a', back: { kind: 'ok', label: '201' }, every: 7 },
            { path: ['ord', 'logs'], kind: 'msg', label: 'log', delay: 1.2, every: 7 },
            { path: ['prom', 'ord'], kind: 'event', label: 'scrape', delay: 2.5, every: 7 }] },
      },
    ],
  });
})();
