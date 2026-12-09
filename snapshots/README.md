# Snapshots

View-only copies of earlier versions of Skypiedia, so they can be compared with the live app.

- `monday-morning/` is the app as of commit 65e22fa (Mon Dec 7, 2026, ~12:50 am Eastern), before Monday's card window, deck page and buy list changes.
- `monday-evening/` is the app as of commit e51c863 (Mon Dec 7, 2026, ~6:30 pm Eastern), the end of Monday.

Each copy saves under its own browser storage name (`skyp-monam.*` and `skyp-monpm.*`). On first open it copies your decks from the live app (read only). Sign-in and sync are turned off, so nothing in a copy can change the real app or the database. The source for each is on the branches `snapshot-monday-morning` and `snapshot-monday-evening`.
