# CronWatch: Cron Job Heartbeat Monitor

Scheduled jobs (backups, reports, syncs) often fail silently. **CronWatch** gives every job a unique ping URL. The job calls that URL when it finishes. If a check-in does not arrive on time, CronWatch marks the job **Late** and then **Missed**, so you find out before your users do.

- **Live app:** https://cronwatch-theta.vercel.app
- **Live API:** https://cronwatch-api.onrender.com/api/health
- **Note:** the API runs on a free Render plan that sleeps after about 15 minutes without traffic. The first request can take 30 to 60 seconds, and the status checker is paused while it sleeps.

## 1. Features

- **Job management:** create, list, view, edit and delete jobs, with validation (required name, positive whole numbers for interval, grace of 0 or more).
- **Unique ping URLs:** each job gets a random 32-character token. `GET` or `POST /api/ping/:token` records success. `/api/ping/:token/fail` records a failure.
- **Automatic status checking:** a scheduler runs every minute and applies these rules:
  - Past the expected interval: **Late**.
  - Past interval + grace period: **Missed**.
  - A new ping returns the job to **Healthy** (recovery).
  - A failure ping sets **Failed**, and it stays Failed until a success ping arrives.
- **Status timeline:** every status change is stored and shown per job.
- **Ping history:** latest pings per job, auto-deleted after 14 days (MongoDB TTL index).
- **Dashboard:** counts per status, "last seen X min ago", auto-refresh every 30 seconds.
- **Copy buttons** for the success URL, the fail URL and a ready-made `curl` snippet.
- **Security basics:** rate-limited public routes, `helmet` headers, CORS restricted to the frontend, field whitelisting (no mass assignment), invalid tokens return 404.
- **Seed script** with one demo job in each status.

## 2. Technologies

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Scheduling | node-cron |
| Security | helmet, cors, express-rate-limit |
| Testing | Jest, Supertest |
| Hosting | Vercel (frontend), Render (API), Atlas (database) |
| AI tool | Code0 VS Code extension |

## 3. Architecture

```
Browser (React + Vite)
        |  fetch /api/...
        v
Express API  ---------------------------+
  routes -> controllers -> services      |
        |                                | node-cron (every minute)
        v                                v
   Mongoose models <------------- checker.runCheck(now)
        |                          uses statusService.computeStatus(job, now)
        v
MongoDB Atlas: jobs, pings (TTL 14 days), statusevents

Cron job / script --curl--> GET /api/ping/:token
```

### Folder structure

```
cronwatch/
  server/
    src/
      app.js                 Express setup (no listen, so tests can import it)
      server.js              connects DB, starts server and checker
      config/db.js
      models/                Job, Ping, StatusEvent
      controllers/           job, ping, stats
      routes/                jobRoutes, pingRoutes, statsRoutes
      middleware/            errorHandler, rateLimiter, validate
      services/
        statusService.js     computeStatus(job, now): pure function
        checker.js           runCheck(now) and startChecker()
      utils/                 ApiError, asyncHandler, generateToken
      seed/seed.js
    tests/                   jobs, ping, status, checker tests
  client/
    src/
      api/                   all fetch calls
      components/            StatusBadge, JobForm, CopyButton, Timeline, Loading, ErrorMessage
      pages/                 Dashboard, JobDetail, NewJob, NotFound
      hooks/useFetch.js
      utils/time.js
```

### Key design decisions

- **`computeStatus(job, now)` is pure.** It takes the time as a parameter and never reads the clock, so tests can pass any time without fake timers.
- **`runCheck(now)` is separate from `startChecker()`**, so the checking logic can be tested directly.
- **Conditional database writes** in the checker (the update only applies if the status is still what was read) reduce races between a ping and the checker.
- **Status events are written only on change**, so the timeline is not filled with duplicates.
- **`app.js` and `server.js` are separate**, so Supertest can import the app without opening a port.
- **Central error handler** returns one JSON shape: `{ "error": "...", "details": [...] }`.

### API summary

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET, POST | `/api/jobs` | List, create |
| GET, PUT, DELETE | `/api/jobs/:id` | Read, update, delete (cascades to pings and events) |
| GET | `/api/jobs/:id/pings` | Ping history (`?limit=`, max 200) |
| GET | `/api/jobs/:id/events` | Status timeline |
| GET | `/api/stats` | Counts per status |
| GET, POST | `/api/ping/:token` | Success ping (public, rate-limited) |
| GET, POST | `/api/ping/:token/fail` | Failure ping (public, rate-limited) |

## 4. Setup and installation

**Requirements:** Node.js 18 or newer, Git, and a free MongoDB Atlas cluster.

```bash
git clone https://github.com/YOUR_USERNAME/cronwatch.git
cd cronwatch

# backend
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and fill in your values

# frontend
cd ../client
npm install
```

### Environment variables (`server/.env`)

| Variable | Example | Meaning |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb+srv://USER:PASS@cluster.mongodb.net/cronwatch?...` | Main database |
| `MONGO_URI_TEST` | `...mongodb.net/cronwatch_test?...` | Separate database for tests (name must contain "test") |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin (CORS) |
| `NODE_ENV` | `development` | Environment |
| `PING_RATE_LIMIT` | `120` | Max pings per IP per minute |

Frontend (production only): `VITE_API_URL` is the backend URL, with no trailing slash. In development the Vite proxy forwards `/api` to port 5000.

## 5. Running the application

```bash
# terminal 1: API
cd server
npm run seed      # optional: loads demo jobs (wipes the database named in MONGO_URI)
npm run dev

# terminal 2: frontend
cd client
npm run dev
```

Open http://localhost:5173.

**Try a heartbeat:** create a job, copy its ping URL, then run `curl <that url>`. To see it go Late and Missed quickly, create a job with interval 1 and grace 1, ping it once, and wait about 3 minutes.

**Run the tests:**

```bash
cd server
npm test
```

Tests run against `MONGO_URI_TEST` only. The test setup refuses to run if the database name does not contain "test".

## 6. Testing and debugging

32 automated tests (Jest + Supertest) cover:

- Job creation, validation failures (missing name, zero, negative and fractional intervals), duplicate names (409), mass-assignment protection, CRUD, invalid ids and cascade delete.
- Ping routes: success, POST, invalid and unknown tokens (404, nothing saved), the fail endpoint, recovery, and no duplicate events.
- `computeStatus` at the boundaries (exactly on time, exactly at the deadline, grace of 0, New, sticky Failed).
- `runCheck(now)` with an injected clock: Late, Missed, no duplicate events, recovery on a new ping, Failed jobs skipped.

Bugs found and fixed during development:

- `[FILL IN: list real bugs you hit and fixed, e.g. the missing ErrorMessage component import error, MONGO_URI missing from .env, CORS blocking the Vercel site]`

## 7. Screenshots

| | |
|---|---|
| Dashboard | ![Dashboard](<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/846efebc-9112-411a-8bab-2b2a760d9e1b" />
) |
| Job detail | ![Job detail](<img width="1897" height="901" alt="image" src="https://github.com/user-attachments/assets/d8490a0e-9b31-416b-b429-1542c84df95a" />
) |
| Validation error | ![Form error](<img width="1477" height="691" alt="image" src="https://github.com/user-attachments/assets/a80c7790-57aa-48d2-988c-d1283742f63e" />
)
 |
| Mobile | ![Mobile](<img width="501" height="800" alt="image" src="https://github.com/user-attachments/assets/d660ea57-10bf-46bb-96a8-cdc0885a3c9f" />
) |
| Tests passing | ![Tests](<img width="835" height="732" alt="Screenshot 2026-12-10 190504" src="https://github.com/user-attachments/assets/e4391eed-e8c2-4553-8042-3611ce4b4485" />
) |

## 8. AI development experience (Code0)

I used the Code0 VS Code extension as a coding assistant. I treated its output as a suggestion to check, never as finished code.

`[FILL IN after real use: 3 to 5 sentences. Say what Code0 was good at, where it was wrong or too generic, and how you checked its output (tests, manual curl checks, reading the docs).]`

How I worked with it:
- I wrote the core logic myself (`computeStatus` and the checker) and used Code0 to review it and suggest edge cases.
- Every suggestion was tested or checked before I kept it.
- Full log: [docs/CODE0_USAGE.md](docs/CODE0_USAGE.md)

## 9. Specific Code0 tasks

`[FILL IN: copy 3 to 5 short entries from docs/CODE0_USAGE.md. Use this format.]`

1. **Task:** Security and edge-case review of `pingController.js`.
   **Code0 suggested:** transactions, protection against concurrent pings, idempotency keys, and a warning about `GET` side effects.
   **Verified by me:** accepted the concurrency fix (atomic `findOneAndUpdate` instead of read-then-save); declined transactions, idempotency keys and removing `GET`, with reasons recorded; tested with `curl` and `npm test`.
   **Outcome:** the ping handler no longer relies on a read-then-save sequence; trade-offs are listed under Known Limitations.
2. **Task:** `[FILL IN from docs/CODE0_USAGE.md, Entry 2]`
   **Verified by me:** `[FILL IN]`
   **Outcome:** `[FILL IN]`
3. **Task:** `[FILL IN from docs/CODE0_USAGE.md, Entry 3]`
   **Verified by me:** `[FILL IN]`
   **Outcome:** `[FILL IN]`

## Known limitations

- No email, Slack or other alerts. Status is shown only on the dashboard.
- Single user, no login. Anyone with the dashboard URL can edit or delete jobs.
- 1-minute resolution: a status change can lag by up to one minute.
- A job that has never been pinged stays **New** and is never marked Missed.
- The free Render plan sleeps when idle, which pauses the checker until the next request.
- Rate limiting is per IP and held in memory, so it resets when the server restarts.
- Ping tokens work like passwords: anyone who has a job's URL can send heartbeats for it.
- No database transactions: a crash between writing the ping, the status and the event could leave the timeline missing one entry.
- `GET` pings can be triggered by link previews or URL prefetchers. `GET` is kept so a crontab line can be a simple `curl URL`.
- Atlas network access is open to all IPs (`0.0.0.0/0`) for easy deployment. A production setup would restrict it.

## License

MIT
