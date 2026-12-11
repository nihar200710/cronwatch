# Code0 Usage Log

Tool: Code0 VS Code extension (https://marketplace.visualstudio.com/items?itemName=frigga.code0)

Rules I followed:
1. I wrote the core logic (`computeStatus`, the checker) myself first.
2. I never kept a suggestion without checking it (tests, curl, reading the code).
3. I record what I declined and why, not only what I accepted.

---

## Entry 1: Security and edge-case review of `pingController.js`

- **Task:** Audit the public heartbeat handler (`recordPing` in `server/src/controllers/pingController.js`) for concurrency bugs, data consistency and HTTP edge cases.
- **Prompt I gave Code0:** `review pingController.js for bugs and security problems.`
- **What Code0 suggested:**
  1. **Partial writes:** separate `Ping.create`, `job.save` and `StatusEvent.create` calls can leave the job status and the timeline out of sync if one fails. Suggested MongoDB transactions.
  2. **Concurrent pings:** two overlapping pings can read the same `oldStatus` before saving, giving a wrong or duplicated `StatusEvent` history.
  3. **Retries and replays:** repeated requests create duplicate ping logs. Suggested idempotency keys.
  4. **`GET` side effects:** supporting `GET` lets link previews or URL prefetchers trigger pings or failures.
- **What I independently verified and changed:**
  - **Accepted (#2):** replaced `Job.findOne` + `job.save()` with an atomic `Job.findOneAndUpdate(..., { new: false })`. The update and the read of the old status now happen in one database operation, so the `oldStatus` used for the `StatusEvent` cannot be stale.
  - **Declined (#1):** multi-document transactions add overhead and complexity on a free-tier Atlas cluster. Trade-off documented under Known Limitations.
  - **Declined (#3):** a heartbeat monitor should show every check-in, so I keep every ping and do not de-duplicate.
  - **Declined (#4):** `GET` is kept so a crontab line can be a simple `curl URL`. Documented as a limitation.
  - Manual checks with `curl`: `200` for success, fail and recovery pings; `404` for invalid and unknown tokens.
  - `[FILL IN: confirm you re-ran npm test and the result, e.g. "32 of 32 passed"]`
- **Final outcome:** the ping handler no longer relies on a read-then-save sequence, and the remaining trade-offs are written down.

## Entry 2: Concurrency test for the change in Entry 1

- **Task:** Prove the atomic update from Entry 1 really prevents duplicate events.
- **Prompt I gave Code0:** `Suggest a Jest + Supertest test that fires many simultaneous pings at one job and checks that StatusEvent history is correct.`
- **What Code0 suggested:** `[FILL IN]`
- **What I independently verified:** `[FILL IN. Idea: send 10 pings with Promise.all to one New job; expect exactly 10 Ping documents and exactly 1 StatusEvent (New to Healthy). Then temporarily restore the old findOne + save code and see whether the test fails, which proves the test can catch the bug.]`
- **Final outcome:** `[FILL IN]`

## Entry 3: Review of the checker

- **Task:** Review `server/src/services/checker.js` for race conditions and error handling.
- **Prompt I gave Code0:** `Review this cron checker for race conditions and error handling.`
- **What Code0 suggested:** `[FILL IN]`
- **What I independently verified:** `[FILL IN. Check: conditional updateOne with the old status, matchedCount check, try/catch inside the loop, Failed jobs skipped.]`
- **Final outcome:** `[FILL IN]`

## Entry 4: Missing test cases

- **Task:** Find edge cases the ping and status tests miss.
- **Prompt I gave Code0:** `What edge cases am I missing in tests for a heartbeat ping endpoint?`
- **What Code0 suggested:** `[FILL IN]`
- **What I independently verified:** `[FILL IN: which suggested tests I wrote, which passed, which exposed a bug]`
- **Final outcome:** `[FILL IN: e.g. added N tests, total now M]`

## Entry 5: Form validation review

- **Task:** Review `client/src/components/JobForm.jsx` validation.
- **Prompt I gave Code0:** `Review this form validation for missing edge cases.`
- **What Code0 suggested:** `[FILL IN]`
- **What I independently verified:** `[FILL IN: spaces-only name, very large numbers, 1e3 in the number field]`
- **Final outcome:** `[FILL IN]`

---

## Reflection

`[FILL IN, 3 to 5 sentences: where Code0 saved time, where it was too generic or wrong, and what you learned about checking AI output.]`
