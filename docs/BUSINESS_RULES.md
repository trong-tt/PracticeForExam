# Business rules

These describe current behavior, not a roadmap. Detailed operator procedures and caveats remain in `README.md`.

- App serves five subject banks: English, IT, technology, math, and Vietnamese. Modes include random 20, all, wrong-answer practice, subject-specific formats, English speaking and IT typing. Manual/self-check prompts are not machine-scored.
- No public registration. Admin-created family account uses a normalized phone number transformed into a synthetic email and an access code as Firebase password. This is password auth, **not** proof of phone ownership. One family can have multiple student profiles; each student profile must be active and allowlisted.
- Student identity/access mapping is Admin-SDK managed. Client cannot edit family/student authorization records. Switching student is UI flow, not a security boundary.
- Each answer is persisted locally first. Outbox keeps the latest snapshot for a session until cloud write succeeds; failures/offline retain pending data. Default sync cadence is every five answers, with additional sync attempts at session end, reconnect, and manual request.
- Session IDs are stable across retries. Cloud transactions apply answer deltas to cumulative question stats to avoid duplicate counting. Concurrent snapshots merge by question index/latest answer time and prefer completed state.
- Keep at most five recent sessions per subject; cumulative stats survive session pruning. Retention is client-side and simultaneous devices may temporarily exceed five.
- Import requires matching authenticated Student ID and V4/V5 JSON, then replaces local profile after confirmation; cloud merge/sync follows. V4 migration creates a local backup before upload and keeps source local data on failure.
- Scores/results are client-generated and editable by a determined user; they are not tamper-proof evidence. Phone-derived synthetic emails are guessable in principle; access codes must be handled privately.
- Spark/free-only operating constraint: do not enable billing/Blaze. On quota/network failure preserve local work and outbox; do not delete pending data to recover.

## Planned / not implied

No distinct future feature plan was found in source or project README. Treat enhancements as unplanned unless subsequently recorded.
