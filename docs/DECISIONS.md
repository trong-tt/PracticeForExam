# Technical decisions

| Decision | Rationale | Rejected / avoided alternative |
|---|---|---|
| Static site, GitHub Pages, vanilla JS | Low operational cost; existing content and UI remain directly served. | Dedicated application server, bundler/runtime infrastructure. |
| IndexedDB remains primary; Firestore is cross-device sync | Offline use and immediate save; cloud availability does not gate practice. | Cloud-only persistence or dropping local history on failures. |
| Firebase Email/Password with synthetic email derived from normalized phone | Reuses Firebase Auth while presenting a phone + access-code login; no SMS cost. | Phone/SMS auth and public self-registration. This does not verify phone ownership. |
| Admin SDK manages family/student allowlist; strict Firestore Rules | Prevents arbitrary account creation from granting access and scopes users to their data. | Client-writable authorization or relying on UI-only checks. |
| Durable outbox with stable session ID and transactional delta stats | Retry-safe sync without duplicate attempts; keeps unsent snapshots through offline periods. | Ephemeral queue or one cloud document/write per answer. |
| Client-managed five-session retention; cumulative stats are separate | Bounded recent history while preserving progress aggregates; avoids server functions/TTL. | Cloud Functions/TTL or deleting aggregates with old sessions. Concurrent devices can temporarily exceed retention. |
| No Firebase paid services; no Hosting deployment config | Project requirement is Spark/free-tier use and static hosting. | Blaze/billing, SMS, Cloud Functions, Cloud Storage, Firebase Hosting. |

These are inferred from implemented code and `README.md`/`CHANGELOG.md`, not a complete historical decision log. Revisit with care because auth, migration, and persistence constraints are operationally significant.
