# Xplorers LMS (v3: signed-in school server)

Three ways to run it. The pill in the bottom-left corner shows which one is active.

| Mode | How | Who can use it | Security |
|---|---|---|---|
| This device only | Open `lms/index.html` directly | One browser. Backup export/import on the login screen. | Demo only |
| **School server** (recommended) | Double-click `Start-LMS-Server.cmd` on the teacher laptop | Every device on the same Wi-Fi opens the address the server prints, e.g. `http://192.168.1.20:8080/lms/` | **Real sign-in, hashed PINs/passwords, per-person data** |
| Supabase cloud (pilot) | Run `server/supabase_schema.sql`, then pick "Supabase cloud" in the pill | Anywhere on the internet | **No per-person sign-in yet.** Anyone with the anon key sees the whole school. Demo data only. |

## Signing in (school server)
- **Teacher:** email + password. The first teacher account is the school **admin** (sees every class); other teachers see only their own classes.
- **Student:** class join code, tap your name, PIN. "Not on the list?" lets a student join with their own PIN.
- **Parent:** the child's family code + parent PIN. "New parent?" creates an account. Extra children are linked from the parent screen.
- 🔑 next to your name changes your own password or PIN. Teachers use **🔑 Reset PIN** in a class roster when a student or parent forgets theirs.
- Accounts moved over from v2 must choose a new password on first sign-in (teachers: 8+ characters).
- Too many wrong tries lock that account (5) or that device (15) for a while, with longer waits each time.

### First run
- Brand-new server with no teachers: the login screen shows a "New school server" card to create the first (admin) teacher.
- Adding more teachers requires the school admin to approve the account with their email and password. The setup key is only used to create the very first admin on a brand-new school.

### Server commands (run in the `lms` folder; **close the server window first** for reset/import, then start it again)
| Command | What it does |
|---|---|
| `node server\server.js 8080` | Start the server on port 8080 |
| `node server\server.js --setup-key` | Show the setup key |
| `node server\server.js --reset-password teacher@email` | Give a teacher a temporary password (they must change it at next sign-in) |
| `node server\server.js --import backup.json` | **Replace** the school database with a backup export (the old one is saved as `before-import-*.json`; PINs are hashed on import) |

## Demo data (only in "This device only" mode, or before migration)
| Role | Name | PIN |
|---|---|---|
| Teacher | Ms. Anwar | 1234 |
| Students (Gr 3) | Aiden 1111, Maya 2222, Zoe 3333 (Zoe has extra time + reduced choices) | |
| Students (Gr 6) | Omar 4444, Lily 5555, Noah 6666 | |
| Parents | Mr. Lopez 7777 (Aiden), Mrs. Hassan 8888 (Omar + Maya) | |

## What's inside (Wayground-style)
- **Teacher:** overview with needs-attention list; classes with join codes, family codes and accommodations; library of 88 TEKS quizzes, 88 worksheets and 10 games; assignments (homework, self-paced, game, locked test, paper); per-question analysis; live game with leaderboard; gradebook and TEKS mastery heatmap (CSV/print); student drill-down; quiz generator and question editor; announcements and parent messages.
- **Student:** XP, levels, streaks, badges, avatars; to-do / late / completed; recommended practice from weakest TEKS; quizzes in standard or game mode; online worksheets with auto-checked answers; live games; progress and messages.
- **Parent:** child switcher; summary and "this week"; TEKS mastery (provisional until 2+ attempts); activity log; teacher messaging; printable weekly report.
- **Quiz engine:** multiple choice, true/false, typed answer (fractions, decimals, alternates), ordering, matching; partial credit; power-ups and streak multipliers in game mode; redemption round (XP only); read-aloud, 1.5x time, reduced choices.

## Rules
- Mastery = points earned / points possible, per TEKS, across all attempts: below 60 Needs help, 60-79 Developing, 80+ Mastered.
- XP levels: 0, 100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000, then +1500 per level.

## Sync and security (how it works)
- Every save becomes small record-level changes (`js/sync-core.js`), queued on the device and pushed; devices pull every 3 s. Merges are per field; roster lists merge additions, so a whole class can join at once.
- Offline changes wait in a queue ("Offline · N waiting") and go up when the connection returns. Queued changes are never sent under a different person's sign-in.
- The server only sends each person the data their role allows, and refuses changes they are not allowed to make (e.g. students cannot edit classes or other students).
- PINs and passwords are stored only as scrypt hashes in `server/data/auth.json`; sign-in tokens are stored hashed. Sign-in lasts for the browser tab; signing out (or an expired sign-in) wipes the school data from that device.
- Live games sync their lobby and scoreboard through the server.
- Data: `server/data/school.json` + `auth.json`, plus a daily `backup-YYYY-MM-DD.json`. The server never serves this folder. Keep it private and back it up.
- Windows may ask to allow Node.js through the firewall: tick **Private networks** only.

## Known limits
- One school per server. The server must stay running on the teacher laptop, on the same Wi-Fi.
- The server uses plain HTTP on the local network; fine for a classroom Wi-Fi, not for the open internet.
- Student XP/streaks are still calculated on the student's device (a determined kid could inflate their own XP, not their grades on others).
- If a tab is closed without signing out, its cached copy stays in that browser until the LMS is opened again (it is wiped on the next load).
- Supabase mode has no per-person sign-in yet (needs a Supabase Auth project).

## Files
- `index.html`, `styles.css`
- `js/store.js`: data, seed, analytics. `js/sync-core.js` + `js/sync.js`: multi-device sync and sign-in session. `js/auth-ui.js`: sign-in screens, password/PIN changes, Reset PIN.
- `server/server.js`: zero-dependency Node school server. `server/auth.js`: hashing, sessions, lockouts, per-role data rules. `server/supabase_schema.sql`: cloud tables.
- `js/player.js`, `js/app.js`, `js/teacher.js`, `js/student.js`
- `data/content.js`: generated by `_hub/build_lms_content.js`. Re-run it after editing any quest or worksheet JSON.
- Tests:
  - `tests/selftest.html`: app checks (offline).
  - `node tests/sync_test.js`: sync, server, sign-in, permissions and Supabase checks.
  - `tests/sync_e2e.html`: two-device browser test. Run it against a **test copy** of the data, in two browser profiles: `?step=a&em=EMAIL&pw=PASSWORD`, then `?step=b&em=EMAIL&pw=PASSWORD`.
- `LMS_BUILD_PROMPT.md`: the full build spec.
