# Lesson 41 `data-quality-schema-evolution`: Data Quality Checks and Schema Evolution (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L10 and rows #7 (how do you ensure or validate data quality: 8 of 12 lists: 1, 2, 3, 5, 9, 10, 11, 12), #17 (schema evolution and schema drift: 6 of 12: 3, 5, 7, 10, 11, 12 + 14, 17, 19), #45 (data lineage: 3 of 12: 3, 5, 10), plus missing data and nulls (1, 3, 7, 9 and Spark lists 14, 15, 16). Governance/PII: R4 skip list, one line.
Links: lesson 33 (medallion layers), lesson 35 (Avro and Parquet), lesson 38 (Kafka), lesson 39 (a quality-check task in the DAG), lesson 40 (dedup, idempotent loads), DBMS course (NOT NULL, UNIQUE, FOREIGN KEY constraints).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | Udacity: Data engineer interview questions (R4 #5) | https://www.udacity.com/blog/data-engineer-interview-questions/ | "How should data quality be validated in a pipeline?" (null checks, schema validation, freshness, referential integrity, uniqueness; dbt tests and Great Expectations; validate at ingestion and after transformation; decide what happens on failure); "monitoring vs observability"; "How should schema evolution be managed?" (validate at ingestion, Parquet/Delta, schema contracts); "How would you detect schema drift?" (compare to expected definitions, alert before bad data reaches consumers); "source system changed unexpectedly" (pause, alert, contracts); "What are data lineage and data contracts?"; failures: dead letter queues for poison records |
| Q2 | DataCamp: Top DE questions (R4 #1) | https://www.datacamp.com/blog/top-21-data-engineering-interview-questions-and-answers | #16 ensure data integrity and quality (validate formats, ranges, consistency at several stages; dedupe; tests; monitor and alert); #17/#23 missing data (drop, impute, indicator; COALESCE); #30 compliance (GDPR, encryption, access control) |
| Q3 | DataCamp: ETL interview questions (R4 #9) | https://www.datacamp.com/blog/top-etl-interview-questions-and-answers | "How do you ensure data quality in ETL?": profiling, cleansing, field-level, cross-field and referential rules, validation by row counts, checksums and aggregates, error handling and logging |
| Q4 | GUVI: DE interview questions (R4 #10) | https://www.guvi.in/blog/data-engineering-interview-questions-and-answers/ | Q17 schema evolution ("ability of a data system to handle schema changes" without breaking pipelines; Avro, Parquet, Delta, BigQuery); Q18 data quality (validation of nulls, types, ranges; profiling; volume alerts; Great Expectations or Deequ; quarantine invalid rows); Q23 lineage; Q26 dropping 10% of records (reconcile row counts per stage); Q29 15 sources with different schemas (schema registry, drift detection) |
| Q5 | Analytics Vidhya: DE questions (R4 #11) | https://www.analyticsvidhya.com/?p=250850 | Q6 schema evolution (add nullable fields, keep backward compatibility, version schemas, schema registry, Avro/Parquet better than raw JSON); Q12 data quality checks (nulls, uniqueness, range, data types, referential integrity, freshness) |
| Q6 | Turing: DE questions (R4 #3) | https://turing.com/interview-questions/data-engineer | Basic Q3 missing values; Q28 cleansing; Q30 governance; Q35 lineage; Q44 profiling; Intermediate Q6 schema evolution in a lake (Avro/Parquet, versioning, registry); Q11 data quality assurance |
| Q7 | Hirist: DE questions (R4 #12) | https://www.hirist.com/blog/top-25-data-engineer-interview-questions-and-answers/ | schema evolution (registry; add fields with defaults, do not delete existing; test in staging); validation tools (Great Expectations, Pandera, Deequ, Soda; row-count checks, null thresholds, schema drift alerts) |

Docs:

| # | Source | URL |
|---|---|---|
| D1 | dbt: Data tests | https://docs.getdbt.com/docs/build/data-tests |
| D2 | Great Expectations: Expectation (glossary) and GX Core overview | https://docs.greatexpectations.io/docs/reference/learn/terms/expectation , https://docs.greatexpectations.io/docs/core/introduction/gx_overview |
| D3 | Delta Lake: Table batch reads and writes (schema validation, mergeSchema, overwriteSchema) | https://docs.delta.io/latest/delta-batch.html |
| D4 | Apache Avro 1.12 specification: Schema Resolution | https://avro.apache.org/docs/1.12.0/specification/ |
| D5 | Confluent: Schema evolution and compatibility | https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html |

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check (Q1–Q7) | Tag |
|---|---|---|---|---|
| 1 | How do you ensure / validate data quality; which checks | #7: 8 of 12 | 7 of 7 | must |
| 2 | How do you handle schema evolution / schema changes | #17: 6 of 12 | 5 of 7 (Q1, Q4, Q5, Q6, Q7) | must |
| 3 | How do you handle missing data / nulls | R4 (1, 3, 7, 9) | 3 of 7 (Q2 #17/#23, Q6 B3, Q4 Q26) | imp |
| 4 | Schema drift: detect it | inside #17 | 3 of 7 (Q1, Q4 Q29, Q7) | imp |
| 5 | What is data lineage | #45: 3 of 12 | 3 of 7 (Q1, Q4 Q23, Q6 B35/A22) | imp (1 line + bank) |
| 6 | What do you do with bad rows (fail, quarantine, DLQ) | inside #7 | 2 of 7 (Q1 failures, Q4 Q18) | imp |
| 7 | Data contracts | — | 2 of 7 (Q1 ×2) | aware (1 line) |
| 8 | Data quality tools (dbt tests, Great Expectations, Deequ) | inside #7 | 3 of 7 (Q1, Q4, Q7) | imp (concept level) |
| 9 | Governance, GDPR, PII | R4 skip list | 2 of 7 (Q2 #30, Q6 governance) | aware (1 line) |

## 3. Facts (each with its source)

Checks
1. Core checks named by the lists: null checks, schema validation, freshness, referential integrity, uniqueness (Q1); nulls, uniqueness, range validation, data types, referential integrity, freshness (Q5); row counts, checksums, aggregates (Q3); volume drops or spikes (Q4); validate formats, ranges, consistency at multiple stages (Q2).
2. Validate at ingestion and after transformation, and define what happens when a check fails (Q1). Reconcile row counts at each stage to find dropped records (Q4 Q26).
3. dbt data tests are SQL `select` statements that "seek to grab failing records"; "If the data test returns zero failing rows, it passes"; four built-in generic tests: `unique`, `not_null`, `accepted_values`, `relationships` (referential integrity); singular tests are one-off SQL files; severity can be `warn` or `error`; `--store-failures` saves failing rows to a table (schema `dbt_test__audit` by default) (D1).
4. Great Expectations: an Expectation is "a verifiable assertion about data", e.g. `expect_column_values_to_not_be_null`, `expect_column_values_to_be_unique`; grouped into an Expectation Suite; a Checkpoint is the main way to validate in production (D2).
5. Bad rows: quarantine invalid rows to a separate location for review (Q4 Q18); dead letter queues for poison records, alerting (Q1).

Schema evolution
6. Schema evolution: "the ability of a data system to handle schema changes" such as adding or removing fields without breaking pipelines (Q4 Q17).
7. Safe practice: add nullable fields / fields with defaults, keep backward compatibility, do not delete existing fields, version schemas, use a schema registry (Q5 Q6, Q7). Detect drift by comparing incoming schemas with expected definitions and alerting (Q1).
8. Avro resolution: fields matched by name; a writer-only field is ignored; a reader-only field with a default uses the default; a reader-only field without a default is an error; int promotable to long, float, double (D4).
9. Schema Registry compatibility: default BACKWARD (consumers on the new schema can read data from the last schema; delete fields, add optional fields; upgrade consumers first); FORWARD (add fields, delete optional fields; upgrade producers first); FULL (add or delete optional fields only); _TRANSITIVE variants check all earlier versions; NONE disables checks (D5).
10. Delta Lake schema enforcement: all DataFrame columns must exist in the target table and types must match, else an exception; columns missing from the DataFrame are set to null; `mergeSchema` on a write automatically adds new columns; session-wide evolution "not recommended"; `overwriteSchema=true` replaces the schema (used to change a type, rename or drop a column by rewriting the table) (D3).
11. Data contracts define the expected schema, quality guarantees and SLAs between producers and consumers; lineage tracks where data comes from, how it is transformed and where it goes (Q1; Q6 B35).
12. Governance: encrypt sensitive data, access controls, GDPR-style compliance (Q2 #30). One line only.

## 4. Practical notes
- Food delivery orders pipeline: checks at bronze (schema matches, file arrived on time, row count near yesterday's), at silver (order_id unique and not null, amount between 0 and a sane max, status in an accepted list, every restaurant_id exists in restaurants), before gold is published (totals reconcile with silver, freshness). Run them as the quality-check task in the Airflow DAG (lesson 39).
- Hard failures (duplicate keys in gold, empty load) fail the run so the dashboard keeps yesterday's good data; soft issues (a few bad rows) go to a quarantine table with an alert.
- The app team renames `amount` to `total`: a reader expecting `amount` breaks; with a contract or registry the change is rejected before deploy; the safe way is to add `total`, keep `amount` for a while, then remove it later.

## 5. Skip, or one line only
- Data quality dimension frameworks (DAMA lists), observability products (Monte Carlo etc.): skip; names at most.
- Great Expectations API details (Data Context, Batch Definitions), Deequ, Soda: names only.
- Protobuf / JSON Schema compatibility rules, transitive modes in depth: one line.
- Iceberg/Hudi column ID mapping, Delta column mapping mode: skip.
- GDPR articles, PII masking techniques, RBAC: one line.
- Missing-value imputation for ML (KNN, model-based): skip (ML scope).
