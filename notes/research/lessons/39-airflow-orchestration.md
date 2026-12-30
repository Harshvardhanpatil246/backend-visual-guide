# Lesson 39 `airflow-orchestration`: Orchestration with Airflow: DAGs, Retries and Backfills (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L8 and rows #4 (what is orchestration/Airflow, why not cron: 5 of 7 Airflow-pool lists: 21, 22, 1, 10, 11), #5 (catchup and backfill: 5 of 7: 21, 22, 23, 5, 11), #14 (DAG, why acyclic: 4 of 7: 21, 22, 23, 5), #15 (failures, retries: 4 of 7: 21, 23, 5, 11), #28 (operator vs task vs sensor: 3 of 7: 21, 22, 23), #29 (architecture: 3 of 7), #30 (XCom: 3 of 7), #50 (data interval: 2 of 7: 21, 22), #49 (idempotent pipelines). R4 key fact 6 (run after its interval; catchup off by default in current docs).
Links: lesson 32 (pipelines, batch), lesson 40 (idempotent loads, safe backfills), lesson 36 (Spark jobs Airflow triggers), OS course (scheduling, as an analogy only), DBMS (metadata DB).
Fresh sources opened on 2026-12-30. Docs version shown: Apache Airflow 3.4.1 (stable).

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Top Airflow interview questions (R4 #21) | https://www.datacamp.com/blog/top-airflow-interview-questions | 21 questions: Q1 what is Airflow; Q2/Q3 DAG and its parameters; Q4 tasks; Q5 architecture (scheduler, executor, metadata DB, webserver); Q6 PythonOperator; Q7 dependencies; Q10 when a run executes given its data interval (a daily run for 17 March runs at 18 March 00:00); Q11 catchup (states default True: Airflow 2 behaviour); Q12 XCom (small data); Q13 TaskFlow; Q14 idempotency (delete-insert or upsert); Q16 failures (retries, retry_delay, on_failure_callback); Q20 design an API → warehouse DAG |
| Q2 | ProjectPro: 50 Airflow interview questions (R4 #22) | https://www.projectpro.io/article/airflow-interview-questions-and-answers/685 | Q1/Q2 what is Airflow, is it an ETL tool; Q3 workflows as DAGs; Q4 architecture; Q5–7 executors (Local, Celery, Kubernetes); Q9/Q10/Q31/Q49 XCom and large data; Q11 task states; Q12 operators; Q16 control execution; Q17 ExternalTaskSensor; Q19/Q26 TaskFlow; Q28 trigger rules; Q34 schedule with start_date; Q42 backfill 10 days; Q43 catchup=False |
| Q3 | dev.to (G. Potureddi): Airflow interview questions (R4 #23) | https://dev.to/gowthampotureddi/apache-airflow-interview-questions-dags-operators-sensors-xcoms-schedulers-401f | Q1 DAG and why acyclic; Q2 operator vs task; Q3 sensor; Q4 passing data (XCom); Q5/Q14 executors; Q6 design a daily ETL DAG; Q8 TaskFlow; Q13 200 MB DataFrame via XCom; Q16 idempotent load (MERGE or overwrite a partition); Q24 retries and backfills safe only if idempotent. Uses the Airflow 2 `airflow dags backfill -s -e` syntax. |

Docs (Airflow 3.4.1) and practical guide:

| # | Source | URL |
|---|---|---|
| D1 | Airflow docs index (what Airflow is, backfill/rerun) | https://airflow.apache.org/docs/apache-airflow/stable/index.html |
| D2 | Architecture overview | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html |
| D3 | Dags | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html |
| D4 | Tasks (kinds, states, retries, timeouts) | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html |
| D5 | Dag Runs (data interval, logical date, catchup, backfill, clear) | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html |
| D6 | XComs | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/xcoms.html |
| D7 | Sensors | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/sensors.html |
| D8 | Executors | https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/executor/index.html |
| D9 | Configuration reference | https://airflow.apache.org/docs/apache-airflow/stable/configurations-ref.html |
| D10 | Upgrading to Airflow 3 | https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html |
| D11 | TaskFlow tutorial | https://airflow.apache.org/docs/apache-airflow/stable/tutorial/taskflow.html |
| P1 | Astronomer: DAG writing best practices | https://www.astronomer.io/docs/learn/dag-best-practices |

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check (Q1–Q3) | Tag |
|---|---|---|---|---|
| 1 | What is Airflow / orchestration; why not cron | #4: 5 of 7 | 2 of 3 (Q1 1, Q2 1/2) | must |
| 2 | Catchup and backfill | #5: 5 of 7 | 3 of 3 (Q1 11, Q2 42/43, Q3 24) | must |
| 3 | What is a DAG; why acyclic | #14: 4 of 7 | 3 of 3 (Q1 2/3, Q2 3, Q3 1) | must |
| 4 | Handling failures, retries | #15: 4 of 7 | 3 of 3 (Q1 16, Q2 16/28, Q3 6/24) | must |
| 5 | Operator vs task vs sensor | #28: 3 of 7 | 3 of 3 (Q1 4/6, Q2 12/17, Q3 2/3) | must |
| 6 | Architecture (scheduler, executor, metadata DB, UI) | #29: 3 of 7 | 3 of 3 (Q1 5, Q2 4, Q3 5) | must (1 step) |
| 7 | XCom | #30: 3 of 7 | 3 of 3 (Q1 12, Q2 9/10/31/49, Q3 4/13) | must (1 line) |
| 8 | TaskFlow API | not ranked | 3 of 3 (Q1 13, Q2 19/26, Q3 8) | imp (in DAG step) |
| 9 | When does a run execute (data interval) | #50: 2 of 7 | 2 of 3 (Q1 10, Q2 34) | imp |
| 10 | Idempotent tasks | #49 | 2 of 3 (Q1 14, Q3 16/24) | imp (link lesson 40) |
| 11 | Executors | inside #29 | 2 of 3 (Q2 5–7, Q3 5/14) | imp (1 line) |
| 12 | Design a daily ETL DAG | inside #25 | 2 of 3 (Q1 20, Q3 6) | imp (the lesson's example) |
| 13 | Task states | not ranked | 1 of 3 (Q2 11) | aware |
| 14 | Trigger rules, branching, dynamic DAGs, SLAs, Jinja macros | R4 skip list | Q2, Q3 | skip |

## 3. Facts (each with its source; Airflow 3.4.1 unless noted)

What and why
1. "open-source platform for developing, scheduling, and monitoring workflows"; workflows defined in Python; "You can also backfill Dag runs to process historical data, or rerun only failed tasks" (D1).
2. "A Dag is a model that encapsulates everything needed to execute a workflow": schedule, tasks, dependencies, callbacks (D3). DAG = directed acyclic graph (D3); cycles are not allowed (D3 TaskGroup note; Q3 Q1).
3. Declare with `with DAG(...)`, the constructor, or the `@dag` decorator; `schedule` takes cron strings ("0 0 * * *"), presets ("@daily", "@once", "@continuous"), a timedelta, or None; dependencies with `>>` / `<<` (D3). `default_args={"retries": 2}` applies to every operator in the DAG (D3).
4. TaskFlow: `from airflow.sdk import dag, task` (D11, D10: imports moved to `airflow.sdk`); calling `@task` functions wires them (`order_data = extract()`); "TaskFlow return values are stored as XComs automatically" (D11).

Tasks
5. "A Task is the basic unit of execution"; three kinds: Operators ("predefined task templates"), Sensors ("entirely about waiting for an external event"), TaskFlow `@task` functions (D4).
6. Task instance states: none, scheduled, queued, running, success, restarting, failed, skipped, upstream_failed, up_for_retry, up_for_reschedule, deferred, removed (and awaiting_input) (D4).
7. Retries: failed task retried a fixed number of times with a fixed delay (D4). Defaults: `default_task_retries` = 0, `default_task_retry_delay` = 300 s (D9). `execution_timeout` raises `AirflowTaskTimeout` (D4). Failure callbacks (`on_failure_callback`) send alerts (Q1 Q16). Astronomer suggests retries = 2 (P1).
8. Sensors: `poke` (default) holds a worker slot the whole time; `reschedule` holds it only while checking; `timeout` measured from the first attempt; example waits for `/data/input.csv` (D7).

Architecture
9. Scheduler: "handles both triggering scheduled workflows, and submitting Tasks to the executor to run"; executor: "a configuration property of the scheduler, not a separate component"; DAG processor parses Dag files into the metadata database; API server serves the REST API and the UI; metadata database "stores the state of tasks, Dags and variables"; workers (optional) execute tasks; triggerer (optional) runs deferred tasks (D2). In Airflow 3 the webserver became the API server and the DAG processor runs separately (D10).
10. Executors: LocalExecutor (default), CeleryExecutor, KubernetesExecutor, and others; local executors run tasks inside the scheduler process, remote ones on separate workers (D8, D9).
11. Concurrency defaults: `parallelism` 32, `max_active_runs_per_dag` 16, `max_active_tasks_per_dag` 16 (D9). (Not taught.)

Runs, intervals, catchup, backfill
12. "A Dag Run is an object representing an instantiation of the Dag in time"; the logical date is `data_interval_start`; "a Dag run is usually scheduled after its associated data interval has ended", so the run for 2020-01-01 starts after 2020-01-02 00:00 (D5; Q1 Q10 same).
13. Catchup: by default "missed scheduled run times between start_date and now are not backfilled when a Dag is activated" (`scheduler.catchup_by_default=False`); with `catchup=True` the scheduler creates a run for every missed interval (D5). "The catchup_by_default Dag parameter is now False by default" in Airflow 3 (D10). Older lists say True (Q1 Q11): that was Airflow 2.
14. Backfill (Airflow 3): UI Trigger → Backfill, or `airflow backfill create --dag-id DAG_ID --from-date ... --to-date ...` with options `--reprocess-behavior`, `--max-active-runs`, `--run-backwards` (D5). The Airflow 2 command `airflow dags backfill -s -e` appears on older lists (Q3).
15. Clearing a task instance resets it so it runs again; clear options include Upstream, Downstream, Failed (D5).
16. `execution_date` is no longer in the task context in Airflow 3; use `logical_date`; for manual runs do not assume the data interval equals the supplied logical date (D10, D5).

XCom and data
17. XComs let tasks "talk to each other"; "only designed for small amounts of data"; do not "pass around large values, like dataframes"; return values are pushed under the key `return_value`; default backend is the Airflow database; object storage for larger data (D6).
18. Push heavy processing to Spark or the warehouse and use Airflow to orchestrate (P1). Keep tasks atomic: separate extract, transform, load (P1).

Idempotency
19. Idempotent DAG: "rerunning the same DAG Run with the same inputs multiple times has the same effect as running it only once"; avoid `datetime.today()` in task logic, use the run's templated dates (P1). Loads: delete-insert or upsert (Q1 Q14), MERGE on a key or overwrite a partition (Q3 Q16). Backfills and retries are safe only if tasks are idempotent (Q3 Q24).

## 4. Practical notes
- The nightly orders DAG: wait for the export file (sensor) → extract the interval's orders → transform → load (overwrite that day's partition) → quality check (row count, nulls). Retries = 2 for flaky network steps, a failure callback to Slack.
- Each task reads only its data interval and writes only its own partition, so retries, catchup and backfill never duplicate rows (lesson 40).
- Airflow tells Spark or the warehouse what to do; it does not carry the data. Pass file paths or table names between tasks.

## 5. Skip, or one line only
- Trigger rules, branching, dynamic task mapping, TaskGroups, SLAs, Jinja macros, Datasets/Assets scheduling, pools, priority weights: skip (R4 skip list: too deep for a fresher).
- Deferrable operators and the triggerer: one clause at most.
- Executor internals (Celery broker, Kubernetes pod per task): one line.
- Concurrency settings (parallelism, max_active_runs): skip.
- Other orchestrators (Prefect, Dagster, Luigi): names only.
