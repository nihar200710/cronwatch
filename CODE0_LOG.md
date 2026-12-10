### Entry 1 — Security & Edge-Case Review of `pingController.js`
* **Task:** Audit the public heartbeat handler (`recordPing` in `server/src/controllers/pingController.js`) for concurrency bugs, data consistency, and HTTP edge cases.
* **Exact Prompt:** `"review pingController.js for bugs and security problems."`
* **What Code0 Suggested:**
  1. **Partial writes:** Separate `Ping.create`, `job.save`, and `StatusEvent.create` calls could leave status and timeline out of sync on partial failure; suggested MongoDB transactions.
  2. **Concurrent pings:** Overlapping success/fail pings can read the same `oldStatus` before saving, producing out-of-order `StatusEvent` history.
  3. **Retries/replays:** Repeated requests create duplicate ping logs; suggested idempotency keys.
  4. **`GET` side effects:** Supporting `GET` allows link previews or URL prefetchers to trigger unintended pings/failures.
* **What I Verified & Changed:**
  * **Accepted (#2):** Replaced `Job.findOne` + `job.save()` with atomic `Job.findOneAndUpdate(..., { new: false })` so status transitions and `StatusEvent` creation cannot race under concurrent pings.
  * **Declined with rationale (#1, #3, #4):** Kept `GET` support for simple `crontab` `curl` one-liners, kept every heartbeat logged without idempotency keys so rapid check-ins are visible, and avoided multi-document transaction overhead on free-tier Atlas (documented under Known Limitations).
* **Outcome:** Hardened `pingController.js` against concurrent race conditions while preserving `crontab` ergonomics; verified with `curl` tests (`200` on valid success/fail/recovery pings, `404` on invalid/missing tokens).