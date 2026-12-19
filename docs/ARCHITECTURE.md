# Architecture

## Runtime and technologies

Static HTML/CSS/vanilla JavaScript; Firebase JS compat SDK 10.14.1 from CDN; Firebase Authentication Email/Password; Cloud Firestore; browser IndexedDB. No bundler, backend, Cloud Functions, Cloud Storage, or Firebase Hosting configuration. GitHub Pages is the intended web host.

## Runtime flow

`index.html` loads the five question banks, local store, Firebase config/SDK, auth, cloud store, sync service, then UI/auth boot code. Preserve this order when adding scripts.

- `subjects/{en,it,tech,math,vi}/data.js`: question/image data and subject metadata.
- `js/app.js`: exercise selection/rendering/scoring, dashboard, JSON import/export.
- `js/auth.js`, `js/firebase/firebase-auth.js`: login, family/student selection, profile access, Firebase Auth and migration entry point.
- `js/storage.js`: IndexedDB (`PracticeGrade3V4`, schema version 2): profiles, outbox, metadata.
- `js/sync-service.js`: durable queue processing, retry/status, dashboard refresh/cache.
- `js/cloud-storage.js`: Firestore session/stat transactions, retention, summary and V4 migration.
- `firestore.rules`, `firestore.indexes.json`, `firebase.json`: Firestore authorization/schema constraints and Firebase CLI config (no Hosting).
- `tools/account-admin.mjs`: privileged account provisioning/disable/reset/list using Firebase Admin SDK and ADC.
- `tests/firestore-rules.test.mjs`: Emulator Suite security-rule tests.

## Cloud data shape

`users/{uid}` family allowlist; `students/{studentId}` student profile; per-student `subjects/{subjectId}/sessions/{sessionId}` and `statistics/{questionId}` plus `statistics/summary`; `metadata/v4-migration`. Rules deny by default. See source Rules and README for field-level contracts and setup.

## Dependency notes

There is no root npm project. `tests/package.json` pins Firebase client 10.14.1 and rules-unit-testing 4.x; `tools/package.json` uses `firebase-admin` 13.x. Browser Firebase SDK is loaded via Google CDN, so local development needs network access for cloud functionality.
