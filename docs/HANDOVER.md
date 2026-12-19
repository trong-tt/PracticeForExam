# Handover

## Snapshot

- Current branch: `upgrade/authen`
- HEAD: `c718f37282b573ca0e11eb5dd6ffd2f2255f1a03` — “Upgrade to version authen and view result at multiple device”
- Working tree was already dirty before this handover: `.gitignore` modified with credential/secret and dependency exclusions. Preserve and review it; it is not part of the recorded HEAD.
- No application source changes made for this handover.

## Progress

Implemented in source: five-subject practice app; IndexedDB persistence; Firebase Email/Password auth and family/student selection; Firestore sync with outbox, offline status, retry-safe transactions and cross-device dashboard; V4 migration/JSON backup-import-export; five-session retention; Admin SDK account CLI; Firestore Rules and Emulator tests.

Planned: no explicit roadmap items discovered. Do not confuse detailed manual QA/release guidance in README with completed validation.

## Validation / known issues

- No tests were run during this handover. README reports the Rules suite had not previously been run in the original workspace due to Node.js unavailability; verify on this machine.
- The Firebase browser config is currently a null placeholder in `js/firebase/firebase-config.js`; cloud login/sync requires local setup. Template is `js/firebase/firebase-config.example.js`.
- No root build/test command. Browser runs as a static site over localhost HTTP; Emulator Suite tests require Node dependencies and Firebase CLI.
- Important limitations: client-side scores/retention are not tamper-proof/server-enforced; cross-device concurrent retention may temporarily exceed five; changing family phone/UID requires manual admin migration. Full operational instructions and quota caveats are in README.

## Key files and next steps

- Start with `README.md` for Firebase Spark setup, admin CLI, backup/migration, release checks and troubleshooting.
- Review `js/storage.js`, `js/sync-service.js`, `js/cloud-storage.js`, `js/firebase/firebase-auth.js`, `firestore.rules` before modifying persistence/auth.
- To develop, serve the root with `py -m http.server 8080`; use HTTPS/localhost for Web Crypto.
- Install `tests/` dependencies and run the documented Emulator Rules suite when Firebase CLI is available; then do the manual multi-device/offline checks in README.
- Before sharing/moving the project, inspect the pre-existing `.gitignore` diff and keep any Firebase config, admin credentials, access codes, and student/phone data out of Git.
