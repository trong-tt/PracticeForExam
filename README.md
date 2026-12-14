# Practice Grade 3 V4
Static web for GitHub Pages; no server for production, no SMS, no localStorage.

## Test locally
Run `python3 -m http.server 8080` (Windows: `py -m http.server 8080`) in this directory, then open http://localhost:8080. Do not open index.html with file://. VS Code Live Server also works.

Demo A: 0900000000 / Demo-A-2026
Demo B: 0900000001 / Demo-B-2026
These are fictional test credentials. Remove both demo entries from config/users.json before public deployment.

## Add a family
`python3 tools/generate-user.py STUDENT_001 09xxxxxxxx` (replace with actual number). Send the generated code privately via Zalo. Keep the phone/ID mapping privately outside the repository. Reusing the ID rotates the code while preserving local history. Remove an entry to revoke access on subsequent page loads, or use --disable. Never commit actual phone numbers or access codes.

## Publish
Copy the contents of this folder into the repository root, including index.html. GitHub Settings > Pages > Deploy from a branch > main > /(root). Push changes. All paths are relative, compatible with project pages. HTTPS or localhost is needed for Web Crypto.

## Storage
IndexedDB PracticeGrade3V4, profiles store, one record per student ID. Five most recent sessions per subject, including incomplete sessions. Statistics survive pruning, and manual review changes adjust the count. Saved after each answer. Remembered login is stored separately. Backup/restore through dashboard, restore replaces that profile only; V3 backups are not automatically migrated. No server synchronization. Browser data deletion loses history. Avoid using multiple tabs simultaneously for one student. Public source and client checks are not actual authentication; local data is not encrypted or access-controlled against someone with developer tools. Do not store sensitive information. Remove demos before sharing.

Question data and images preserved from V3, with prior answer limitations unchanged. Speech depends on browser voices. Review rights to school content before publishing.
