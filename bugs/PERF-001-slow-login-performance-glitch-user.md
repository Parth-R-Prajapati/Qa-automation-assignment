# PERF-001 (observation): Login is very slow for `performance_glitch_user`

| Field | Value |
|---|---|
| **Severity** | Low / needs triage |
| **Environment** | https://www.saucedemo.com — Chrome (Playwright), 2026-12-08 |

## Observation
Logging in as `performance_glitch_user` takes several seconds before the
inventory page appears (measured by the evidence script; see console output of
`npx playwright test scripts/capture-evidence.spec.ts`).

## Note / honesty disclaimer
This demo application intentionally includes `performance_glitch_user` as a
persona that simulates a slow back end, so this behaviour is most likely
**by design** rather than a defect. I am reporting it as a performance
observation with measurement, not as a confirmed bug. On a real system, a
5s+ login would warrant investigation (back-end latency, missing indexes,
unbounded queries) — hence Low severity pending triage.

## Evidence
- Screenshot: `bugs/evidence/PERF-001-slow-login.png`
- Console timing from the evidence script (elapsed ms printed per run)
