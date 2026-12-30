/* Lesson 38: Kafka: Topics, Partitions, Offsets and Consumer Groups (research: notes/research/R4-data-eng.md L7 + notes/research/lessons/38-kafka-basics.md) */
(() => {
  // --- the logical view: producer (left), topic with 3 partition logs (middle), consumers (bottom row) ---
  const OFFS = n => Array.from({ length: 5 }, (_, i) => String(n + 4 - i));   // newest at the down-right end
  const LANE = (pos, color, from = 0) => ({ type: 'queue', on: 'kpad', pos, items: OFFS(from), cell: 20, itemColor: color });
  const TOPIC = {
    prod: { type: 'server', pos: [-320, -50], size: [62, 62], units: 2, label: 'Payment service', sub: 'producer' },
    kpad: { type: 'pad', pos: [0, -50], size: [170, 170, 10] },
    p0: LANE([52, -80], 'blue'), p1: LANE([0, -50], 'green'), p2: LANE([-52, -20], 'purple'),
    tn: { type: 'note', pos: [-40, -182], text: 'topic "payments":  P0 blue · P1 green · P2 purple', size: 'small', tone: 'muted' },
  };
  const C = (x, label, extra) => ({ type: 'box', pos: [x, 130], size: [50, 50, 34], color: 'red', icon: 'shield', label, ...extra });
  const A1 = { type: 'box', pos: [250, 130], size: [56, 56, 36], color: 'teal', icon: 'chart', label: 'analytics-1', sub: '' };
  const GROUPS = {
    f1: C(-210, 'fraud-1'), f2: C(-105, 'fraud-2'), f3: C(0, 'fraud-3'), a1: A1,
    gf: { type: 'note', pos: [-105, 198], text: 'consumer group "fraud"', size: 'small', tone: 'bad' },
    ga: { type: 'note', pos: [250, 198], text: 'group "analytics"', size: 'small', tone: 'info' },
  };
  const READ = (d = 0) => [
    { path: ['p0', 'f1'], kind: 'req', label: 'P0', delay: d, every: 6 },
    { path: ['p1', 'f2'], kind: 'ok', label: 'P1', delay: d + 0.3, every: 6 },
    { path: ['p2', 'f3'], kind: 'event', label: 'P2', delay: d + 0.6, every: 6 },
    { path: ['p0', 'a1'], kind: 'req', delay: d + 1.6, every: 6 },
    { path: ['p1', 'a1'], kind: 'ok', delay: d + 1.9, every: 6 },
    { path: ['p2', 'a1'], kind: 'event', label: 'all 3', delay: d + 2.2, every: 6 }];
  const WRITE = (d = 0) => [
    { path: ['prod', 'p1'], kind: 'ok', label: 'key=asha', delay: d, every: 6 },
    { path: ['prod', 'p0'], kind: 'req', label: 'key=rahul', delay: d + 1.2, every: 6 },
    { path: ['prod', 'p2'], kind: 'event', label: 'key=priya', delay: d + 2.4, every: 6 }];
  // --- the physical view: three brokers, each partition has a leader and two followers ---
  const R = (b, n, pos, leader) => ({ type: 'stack', on: `br${b}`, pos, size: [34, 26], n: 2, color: leader ? 'accent' : 'slate', top: `P${n}` });
  const BROKERS = {
    prod: { type: 'server', pos: [-320, -60], size: [62, 62], units: 2, label: 'Payment service', sub: 'producer' },
    br1: { type: 'pad', pos: [-150, 55], size: [120, 120, 10], label: 'Broker 1' },
    br2: { type: 'pad', pos: [55, 55], size: [120, 120, 10], label: 'Broker 2' },
    br3: { type: 'pad', pos: [260, 55], size: [120, 120, 10], label: 'Broker 3' },
    r10: R(1, 0, [-150, 28], true), r11: R(1, 1, [-190, 66]), r12: R(1, 2, [-110, 66]),
    r20: R(2, 0, [55, 28]), r21: R(2, 1, [15, 66], true), r22: R(2, 2, [95, 66]),
    r30: R(3, 0, [260, 28]), r31: R(3, 1, [220, 66]), r32: R(3, 2, [300, 66], true),
  };

  BK.lesson({
    id: 'kafka-basics',
    summary: 'Kafka as a durable event log: topics split into partitions, keys that keep order, offsets that let consumer groups read at their own pace, replication, retention and replay.',
    minutes: 9,
    pronounce: { UPI: 'U P I', KRaft: 'K raft', ZooKeeper: 'Zoo keeper', RabbitMQ: 'Rabbit M Q', ISR: 'I S R', __consumer_offsets: 'consumer offsets', 'auto.offset.reset': 'auto offset reset', 'group.id': 'group I D', Flink: 'Flink' },
    goals: [
      { text: 'Why Kafka: a shared, durable event log', step: 1 },
      { text: 'Topics, partitions, keys and ordering', step: 2 },
      { text: 'Offsets and commits', step: 3 },
      { text: 'Consumer groups and idle consumers', step: 4 },
      { text: 'Replication: leaders, followers, ISR', step: 5 },
      { text: 'Retention, replay, Kafka vs RabbitMQ', step: 6 },
    ],
    steps: [
      {
        short: 'Why Kafka', kind: 'why', title: 'Why Kafka: one event log, many readers',
        body: [
          'A UPI app produces a stream of payment events. The fraud check, the notification service and the analytics job all need every one of them, each at its own speed.',
          '**Apache Kafka** is a distributed, durable **event log**. Producers append events to it, and any number of consumers read them later. They never talk to each other, events are kept for days instead of being deleted when read, and a slow or crashed reader just catches up. Lesson 22 covers queues in general.',
        ],
        blocks: [
          { type: 'flow', items: ['Producers', 'Kafka topic (log)', 'Consumers'], hl: [1] },
          { type: 'callout', tone: 'real', text: 'Typical events: payments, orders, app clickstream, sensor readings. Typical readers: alert services and Spark or Flink jobs that write to the lake.' },
        ],
        scene: { ents: { ...TOPIC,
            f1: C(-210, 'Fraud check'), nt: C(20, 'Notifications', { color: 'yellow', icon: 'bell' }), a1: { ...A1, label: 'Analytics', sub: 'Spark → lake' },
            tn: { ...TOPIC.tn, text: 'topic "payments": kept 7 days, not deleted on read', tone: 'accent' } },
          flows: [
            ...WRITE(0),
            { path: ['p1', 'f1'], kind: 'ok', label: 'every event', delay: 2.6, every: 6 },
            { path: ['p1', 'nt'], kind: 'ok', delay: 2.9, every: 6 },
            { path: ['p1', 'a1'], kind: 'ok', delay: 3.2, every: 6 }] },
      },
      {
        short: 'Partitions & keys', kind: 'concept', title: 'Topics, partitions and keys',
        body: [
          'Events go to a **topic**, like `payments`. A topic is split into **partitions**: separate append-only logs spread over the Kafka servers, called **brokers**. Each event in a partition gets the next number, its **offset**.',
          'The producer picks the partition from a hash of the event **key**. Every payment with key `asha` lands in the same partition, so Asha\'s payments stay in order. Kafka guarantees order only inside one partition, never across the whole topic.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'p = Producer({"bootstrap.servers":',
          '              "kafka:9092"})',
          'evt = {"payer": "asha", "amt": 450}',
          'p.produce("payments", key="asha",',
          '          value=json.dumps(evt))',
          'p.flush()'] }],
        scene: { ents: { tn: TOPIC.tn, f1: { state: 'dim' }, nt: { state: 'dim' }, a1: { state: 'dim' }, p1: { state: 'hl' },
            ko: { type: 'tag', of: 'p1', text: 'asha: always P1, in order', dx: 150, dy: 70, tone: 'good' } },
          flows: [
            { path: ['prod', 'p1'], kind: 'ok', count: 3, gap: 0.5, labels: ['asha #1', 'asha #2', 'asha #3'], every: 6 },
            { path: ['prod', 'p0'], kind: 'req', label: 'key=rahul', delay: 2.6, every: 6 },
            { path: ['prod', 'p2'], kind: 'event', label: 'key=priya', delay: 3.6, every: 6 }] },
      },
      {
        short: 'Offsets', kind: 'how', title: 'Offsets: each group\'s bookmark',
        body: [
          'Consumers **pull** events and remember how far they got: one number per partition, the **offset** of the next event to read. They **commit** it to Kafka, in an internal topic called `__consumer_offsets`, separately for each consumer group.',
          'A restarted consumer continues from its last committed offset. By default offsets are auto-committed every 5 seconds, so after a crash some events are read again: at-least-once delivery (lesson 23). A new group starts at the latest events unless `auto.offset.reset` is `earliest`.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'c = Consumer({',
          '  "bootstrap.servers": "kafka:9092",',
          '  "group.id": "fraud"})',
          'c.subscribe(["payments"])',
          'while True:',
          '    msg = c.poll(1.0)',
          '    if msg and not msg.error():',
          '        check(msg.value())'] }],
        scene: { ents: { ko: null, nt: null, p1: { state: null },
            f1: { label: 'fraud-1', state: null }, f2: C(-105, 'fraud-2'), a1: { label: 'analytics-1', sub: 'Spark job', state: null },
            offs: { type: 'card', pos: [250, -108], title: 'Committed offsets', icon: 'tag', color: 'yellow', lines: ['fraud:      P0=4  P1=3  P2=5', 'analytics:  P0=2  P1=2  P2=1'] } },
          flows: [
            { path: ['p0', 'f1'], kind: 'req', label: 'read 4', every: 6 },
            { path: ['p1', 'f1'], kind: 'ok', delay: 0.3, every: 6 },
            { path: ['p2', 'f2'], kind: 'event', delay: 0.6, every: 6 },
            { path: ['f1', 'kpad'], kind: 'token', label: 'commit 5', delay: 2.2, every: 6 },
            { path: ['p0', 'a1'], kind: 'req', label: 'read 2', delay: 1.2, every: 6 }] },
      },
      {
        short: 'Consumer groups', kind: 'how', title: 'Consumer groups: share the partitions',
        body: [
          'Consumers with the same `group.id` form a **consumer group** and split the partitions: each partition is read by exactly one consumer in the group. Three partitions, three fraud consumers: one each. A fourth consumer sits **idle**, so the partition count caps a group\'s parallelism.',
          'Different groups do not compete. The fraud group and the analytics group each read every event, with their own offsets. When a consumer joins or dies, Kafka **rebalances** the partitions.',
        ],
        blocks: [{ type: 'table', head: ['Setup (3 partitions)', 'Result'], rows: [['1 consumer in the group', 'it reads all 3'], ['3 consumers', 'one partition each'], ['4 consumers', 'one sits idle'], ['2 groups', 'each gets every event']] }],
        scene: { ents: { offs: null, ...GROUPS,
            f1: { ...GROUPS.f1, badge: 'P0' }, f2: { ...GROUPS.f2, badge: 'P1' }, f3: { ...GROUPS.f3, badge: 'P2' },
            f4: C(105, 'fraud-4', { state: 'off', badge: 'idle' }), a1: { ...A1, badge: 'P0 P1 P2' } },
          flows: READ(0) },
      },
      {
        short: 'Replication', kind: 'how', title: 'Brokers and replication',
        body: [
          'Each partition is copied to several brokers, usually three. One copy is the **leader**: producers write to it and consumers read from it. The others are **followers** that copy the leader; the ones fully caught up are the **in-sync replicas** (ISR).',
          'If a broker dies, a follower of each partition it led becomes the new leader, and clients carry on. With `acks=all`, the default, a write is confirmed only after all in-sync replicas have it.',
          'Since Kafka 4.0, brokers manage cluster metadata themselves (**KRaft**); older versions needed ZooKeeper.',
        ],
        blocks: [{ type: 'table', head: ['acks', 'The producer waits for'], rows: [['0', 'nothing: fastest, can lose data'], ['1', 'the leader only'], ['all (default)', 'every in-sync replica']] }],
        scene: { reset: true, ents: { ...BROKERS,
            nt: { type: 'note', pos: [-372, -190], text: 'Replication factor 3: orange = leader, grey = follower', size: 'small', tone: 'muted', align: 'start' },
            br1: { ...BROKERS.br1, state: 'off' }, r10: { ...BROKERS.r10, state: 'off' }, r11: { ...BROKERS.r11, state: 'off' }, r12: { ...BROKERS.r12, state: 'off' },
            r20: { ...BROKERS.r20, color: 'accent', state: 'good' },
            down: { type: 'tag', of: 'r10', text: 'broker 1 down', dy: -34, tone: 'bad' },
            lead: { type: 'tag', of: 'r20', text: 'new leader of P0', dy: -34, tone: 'good' } },
          flows: [
            { path: ['prod', 'r10'], kind: 'fail', label: 'write P0', drop: true, every: 7 },
            { path: ['prod', 'r20'], kind: 'ok', label: 'write P0', delay: 2.2, every: 7 },
            { path: ['r20', 'r30'], kind: 'data', label: 'copy', delay: 3.6, every: 7 },
            { path: ['r30', 'r20'], kind: 'ok', label: 'in sync', delay: 4.6, every: 7 }] },
      },
      {
        short: 'Retention & replay', kind: 'compare', title: 'Retention and replay: why Kafka is not a queue',
        body: [
          'Kafka does not delete an event when it is read. It deletes old events by time or size: seven days by default. **Log compaction** is the other option: keep only the latest event for each key.',
          'So you can **replay**. If a bug wrote wrong totals yesterday, fix the job, reset its group\'s offsets to an earlier point and read again. A queue like RabbitMQ removes a message once it is acknowledged, so there is nothing to replay.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Kafka', items: ['Log kept for days', 'Consumers pull, track offsets', 'Many groups, replay any time'] }, right: { title: 'RabbitMQ', items: ['Message removed after ack', 'Broker pushes to consumers', 'Task queues, flexible routing'] } },
        ],
        scene: { reset: true, ents: { ...TOPIC, ...GROUPS,
            p0: LANE([52, -80], 'blue', 2), p1: LANE([0, -50], 'green', 2), p2: LANE([-52, -20], 'purple', 2),
            a1: { ...A1, state: 'hl' },
            rp: { type: 'card', pos: [250, -108], title: 'Replay after a bug', icon: 'refresh', color: 'teal', lines: ['1 fix the analytics job', '2 reset offsets to yesterday', '3 re-read, write idempotently'] },
            tn: { ...TOPIC.tn, text: 'retention: older than 7 days is deleted', tone: 'accent' } },
          flows: [
            { path: ['p0', 'a1'], kind: 'req', count: 3, gap: 0.35, labels: ['replay', 'replay', 'replay'], every: 6 },
            { path: ['p1', 'a1'], kind: 'ok', count: 3, gap: 0.35, delay: 0.5, every: 6 },
            { path: ['p2', 'a1'], kind: 'event', count: 3, gap: 0.35, delay: 1, every: 6 },
            { path: ['p1', 'f2'], kind: 'ok', label: 'live', delay: 2.5, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['What is Kafka and why use it is the most asked data engineering question. Explain the log first, then the parts.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Kafka is a distributed, replicated, append-only event log. Producers write events to topics split into partitions; consumer groups read them at their own pace by tracking offsets, and events stay for a retention period, so they can be replayed.' },
          { type: 'say', title: '30-second answer', text: 'Producers send keyed events to a topic; the key\'s hash picks the partition, so events for one key stay in order. Each partition is replicated across brokers with a leader and in-sync followers, so a broker can fail without losing data. Consumers in a group split the partitions, one consumer per partition, and commit offsets to resume after a restart; every group reads every event. Events are kept for days, not deleted on read, so I can replay after a bug.' },
          { type: 'qa', items: [
            { q: 'Why use Kafka instead of calling services directly?', a: 'It decouples producers from consumers, absorbs spikes, lets many systems read the same events, and keeps them for replay.' },
            { q: 'More consumers than partitions?', a: 'The extra consumers in that group sit idle. Parallelism per group is capped by the partition count.' },
            { q: 'How does Kafka keep order?', a: 'Only within a partition. Give related events the same key so they land in the same partition.' },
            { q: 'Kafka vs RabbitMQ?', a: 'Kafka is a log kept for a retention period that consumers pull from and replay. RabbitMQ is a queue that removes messages once acknowledged.' }] },
        ],
        scene: { reset: true, ents: { ...TOPIC, ...GROUPS }, flows: [...WRITE(0), ...READ(3)] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You know the pieces of Kafka. Next: how Airflow schedules the batch side of a pipeline.'],
        blocks: [{ type: 'checklist', items: [
          'Kafka is a durable, replicated event log: producers append, consumers pull.',
          'A topic has partitions; the key\'s hash picks the partition; order holds only within a partition.',
          'Consumers commit offsets per group and resume from them; default auto-commit gives at-least-once.',
          'One consumer per partition in a group (extras idle); every group reads every event.',
          'Each partition has a leader and followers (ISR); events stay 7 days by default, so you can replay.'] }],
        scene: { ents: { kpad: { state: 'hl' } }, flows: [...WRITE(0), ...READ(3)] },
      },
    ],
  });
})();
