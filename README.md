# Systematic Testing of a Room Booking REST API

Group 14 · 劉靜 · 315560007 · Category 3: TDD / Testing Your Own Project

A local Express API used to study whether boundary, negative, ownership and state-transition tests detect faults missed by an initial test suite. The baseline already includes negative authentication, authorization and cancellation tests; it is not a purely happy-path suite.

## Scope

Two fixed rooms, two simulated users, UTC timestamps, 30–120-minute booking durations, half-open booking intervals and owner-only booking access. Data is held in memory and reset when a new application instance starts. No UI, persistence, production authentication or concurrency guarantee is included.

The behavior contract is [API_CONTRACT_v1.md](API_CONTRACT_v1.md). `X-User-Id` is a local testing identity, not a secure authentication mechanism.

## Installation

Use Node.js 24 and npm. The recorded Windows experiments used Node v24.21.0 and npm 12.2.0. Dependencies are locked by `package-lock.json`.

From the repository directory:

```powershell
npm ci --ignore-scripts --no-audit --no-fund
```

The test/server paths do not require the optional native watcher install script. This installation command succeeded in the Linux preflight and in GitHub Actions on Ubuntu and Windows.

## Run automated tests

```powershell
npm test -- --no-color
```

The measured follow-up suite contains 135 tests in 15 suites. Most tests exercise HTTP integration through Supertest; two follow-up cases directly test exported helpers. Tests create fresh application instances, so the local server does not need to be running.

## Run the local server

```powershell
node .\server.js
```

The server listens at `http://127.0.0.1:3000`. Keep the terminal open; press Ctrl+C to stop it. Restarting clears all bookings and resets the next successful ID to `b1`.

| Method | Endpoint | Identity | Purpose |
|---|---|---|---|
| GET | /rooms | Public | List room1 and room2 |
| POST | /bookings | user1 or user2 | Create a booking from JSON |
| GET | /bookings | user1 or user2 | List the current user's active and cancelled bookings |
| GET | /bookings/:id | Owner | Retrieve a booking |
| POST | /bookings/:id/cancel | Owner | Cancel a booking, preserving its history |

A create request body:

```json
{
  "roomId": "room1",
  "startTime": "2026-12-01T09:00:00Z",
  "endTime": "2026-12-01T10:00:00Z"
}
```

The contract permits past dates. A successful response normalizes timestamps to three millisecond digits.

## Postman workflow

Import `Group14-workflow-v1.postman_collection.json`. Its collection variable `baseUrl` is `http://127.0.0.1:3000`.

1. Start a fresh server instance.
2. Run requests 01–08 in order, with one iteration. Do not individually create bookings before running the collection.
3. The workflow lists rooms, creates `b1`, retrieves it as owner, rejects foreign access, cancels it, lists history, rebooks as `b2`, and rejects an overlapping booking.
4. The saved Windows run passed 24 assertions. Screenshots are `postman-workflow-v1-results-01.png` through `03.png`.

Collection JSON stores request/test definitions; screenshots are separate run evidence. Postman assertions are reported separately from Jest test counts and mutation scores. The initial rooms-only collection remains preserved.

## Coverage

```powershell
npm test -- --coverage --collectCoverageFrom=app.js --collectCoverageFrom=timestamp.js --collectCoverageFrom=http-errors.js --coverageDirectory=coverage --coverageReporters=text --coverageReporters=html --coverageReporters=json-summary --no-color
```

Open `coverage/index.html`. The denominator includes the three listed implementation files, not server startup, tests, dependencies or generated report assets. All four coverage metrics were 100% for the recorded 135-test run; this does not prove the absence of faults.

## Mutation experiments

`stryker.config.cjs` requires two environment variables. In PowerShell, create a unique output directory, then run Stryker:

```powershell
$env:MUTATION_SUITE = 'baseline'
$env:MUTATION_OUTPUT = 'evidence/mutation-baseline-new-run'
New-Item -ItemType Directory -Path $env:MUTATION_OUTPUT -ErrorAction Stop
node_modules\.bin\stryker.cmd run stryker.config.cjs
```

For the complete current suite, use `MUTATION_SUITE='enhanced'` and a different output directory. This selector means all root `*.test.js` files: it ran 128 tests in the preserved enhanced experiment, and 135 after the follow-up file was added. To reproduce the frozen 128-test snapshot, use an isolated checkout of the recorded experiment revision; do not delete the follow-up file from the current project.

For fixed cohort reproduction on the unchanged measured implementation, use the additional `stryker.reproduce.cjs` file. It explicitly selects the original seven, fourteen or fifteen test files, so there is no need to remove later tests. In PowerShell:

```powershell
$env:MUTATION_COHORT = 'enhanced128'
$env:MUTATION_OUTPUT = 'evidence/reproduce-enhanced128-new-run'
New-Item -ItemType Directory -Path $env:MUTATION_OUTPUT -ErrorAction Stop
node_modules\.bin\stryker.cmd run stryker.reproduce.cjs
```

Supported cohorts: `baseline28`, `enhanced128`, `followup135`. This reproduction helper was added after the original measurements; it preserves their mutation settings and explicitly freezes the tested files. Its test discovery was locally verified, but no new full Stryker run or exact runtime reproduction is claimed. The history audit verifies that all fourteen original tests remained unchanged through `e952ce0`. If implementation source changes later, use the measured implementation revision with this helper rather than claiming later source is the original experiment.

Original experiments used 270 identical mutants from the same three source files, Stryker 10.1.1, concurrency 1, per-test coverage and identical timeout settings.

| Measurement | Baseline | Enhanced | Follow-up |
|---|---:|---:|---:|
| Jest tests | 28 | 128 | 135 |
| Branch coverage | 65.57% | 98.36% | 100% |
| Killed | 147 | 243 | 249 |
| Timeout | 12 | 14 | 14 |
| Survived | 49 | 12 | 7 |
| NoCoverage | 62 | 1 | 0 |
| Errors | 0 | 0 | 0 |
| Mutation score including Timeout | 58.89% | 95.19% | 97.41% |

Do not describe all detected mutants as assertion kills. `Killed / 270` for the follow-up is 92.22%; Stryker's 97.41% also includes the 14 timeouts. No equivalent-mutant adjustment was applied.

See `evidence/` for Windows raw results, `evidence-analysis/MUTATION_ANALYSIS_v1.md` for the initial comparison and candidate analysis, and `docs/HISTORY_AND_RESULTS_AUDIT_v1.md` for the later history/follow-up audit. The initial analysis document intentionally describes its original checkpoint; later results do not overwrite it.

## TDD and verification evidence

`baseline-suite-v1` points to `8ba0ace`. The seven original baseline test files are unchanged through `e952ce0`. Actual Red/Green logs and commits are retained. Rebooking was a passing verification addition; mutation-guided follow-up tests were added after the original experiment. Neither is represented as an invented historical Red cycle.

`docs/tdd-history.csv` and `docs/figures/tdd-history.png` were derived from the repository through `e952ce0`. Test counts come from preserved logs; physical nonblank source line counts are a size proxy, not a measure of complexity or proof that tests were always written first.

## CI and project management status

`.github/workflows/ci.yml` configures Jest/coverage on Ubuntu and Windows for pushes, pull requests and manual dispatch. GitHub Actions passed on Ubuntu and Windows for commit beb75d7, with both push and pull_request triggers. The pull_request run https://github.com/L-Lina/Group14-room-booking-api/actions/runs/47762672731 produced coverage-ubuntu-latest and coverage-windows-latest artifacts.

The GitHub repository is https://github.com/L-Lina/Group14-room-booking-api and current documentation/CI work is tracked in Issue #1. PR review and merge, a documented safe-refactoring example, final report, slides and backup demo video remain to be completed. Future Issues/PRs should document current work; do not reconstruct or backdate earlier online activity.

## AI use

ChatGPT assisted with contract/test design, code suggestions, tool configuration and analysis. Adopted outputs were checked against the behavior contract, executed tests and preserved logs. Linux assistant-side checks are labeled separately from the student's Windows experiments. A complete AI Process Statement with prompt examples and verification cases is part of the pending final report.
