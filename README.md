# ByteQuest

Learn Python, HTML, CSS, JavaScript, Next.js, C and C++ with 1,260 beginner exercises, visual projects, a 3D companion, quests and achievements. Code Arena offers live two-player JavaScript rounds and weekly or all-time rankings.

## Deploy from this repository

1. Create a dedicated, empty [Neon Free](https://neon.com/pricing) PostgreSQL project. Choose Singapore if available. Use the connection string for its database, preferably the direct endpoint. Keep this credential private.
2. Open [Render Blueprints](https://dashboard.render.com/blueprints) and choose **New Blueprint**. Grant the Render GitHub App access to **AshenKnight-cyber/ByteQuest** only. Select the `main` branch and `render.yaml`.
3. Confirm the **Free** web service and set `DATABASE_URL` in the Render secret field. Keep billing disabled and check the estimate before deploying. The app creates its tables at startup and reads the Render HTTPS URL automatically.
4. Check `/healthz`, then open the service URL in two independent browsers. Sign up, save progress, play a private match and verify the global board. The deployment uses a new database and contains no local accounts.

The [Render free web service](https://render.com/docs/free) may sleep after inactivity. The first visit may take a minute. Database storage, compute and network quotas apply. Keep one web instance for live events. Secrets, player data, runner dependencies and the Windows runtime are excluded from Git.

## Local development

Use Node.js 22.24.0 and npm.

```sh
npm ci --ignore-scripts
npm test
```

For a temporary local database, set `BYTEQUEST_TEST_DB=1` in the shell and run `npm start`. Visit http://127.0.0.1:3141. Closing the process deletes this test database. For persistent storage set `DATABASE_URL` to a dedicated TLS PostgreSQL database and unset the test flag. Production requires `NODE_ENV=production` and `RENDER_EXTERNAL_URL` or `BYTEQUEST_ORIGIN` set to the canonical HTTPS origin behind the hosting proxy. A custom domain requires updating the origin.

## Operations

- Sessions use HTTP-only cookies. Account names are public on the board. Passwords use salted scrypt. Progress is private and revision-checked. Use a unique password and save it securely. There is no email recovery.
- Ranked scores come from matches graded on the server. Submissions run in QuickJS WebAssembly in restricted child processes, with time and memory limits. The server stores match outcomes and scores, not submitted programs. This small deployment is intended for learning games, with two concurrent grading slots. Monitor abuse, quotas and backups before scaling.
- HTTP endpoints serve the UI, API and live event stream from one origin. The deployment relies on HTTPS termination at the proxy. Never put database URLs in the repository or frontend.
- Source is organized by `site/`, `backend/` and `tests/`. Third-party notices are in `site/vendor/`.
