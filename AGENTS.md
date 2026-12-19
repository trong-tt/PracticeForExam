# Agent guide

## Project

Static, Vietnamese Grade 3 practice app. Five subject banks are in `subjects/`; the browser serves the app directly (GitHub Pages). IndexedDB is the durable local store; Firebase Authentication and Firestore optionally synchronize authenticated family/student results. No custom server.

## Working rules

- Preserve existing question IDs/content, images, explanations, and exercise modes unless explicitly asked otherwise.
- Keep the app static and compatible with direct browser loading; scripts are classic ordered `<script>` tags, not modules or a bundler.
- Save locally before attempting cloud sync. Never discard pending outbox data on network/quota errors.
- Never add secrets, phone numbers, access codes, or Admin SDK credentials. Firebase web config is public; Admin credentials belong outside the repo.
- Do not deploy Firebase/production or enable paid Firebase billing as part of development.
- Keep UI copy in Vietnamese and escape user/data strings before HTML insertion.
- Read the existing README before changing Firebase, account admin, migration, backup, or release behavior; avoid duplicating its setup guide.

## Development and checks

- Serve repository root over HTTP, e.g. `py -m http.server 8080`, then open `http://localhost:8080` (Web Crypto requires HTTPS or localhost).
- Browser app has no build step or package manifest.
- Firestore Rules tests: install dependencies from `tests/`, then from root run `firebase emulators:exec --only firestore --project practiceforexam-rules-test "cd tests && npm run test:rules"`. Requires Node.js and Firebase CLI; see README.
- Admin CLI dependencies are in `tools/package.json`; Node.js >=18 and Google Cloud ADC are required.
- Update docs when changing data schema, auth, sync, or business constraints. Do not claim checks ran unless they did.

## Documentation map

- `README.md`: detailed Firebase setup, quota/cost guidance, account administration, backup/migration, manual release checks and troubleshooting.
- `docs/ARCHITECTURE.md`, `docs/BUSINESS_RULES.md`, `docs/DECISIONS.md`, `docs/HANDOVER.md`: concise agent-oriented reference.
