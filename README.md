# RESTORE companion app

## Run
Unzip and open index.html. No build step, server, accounts or network.

## Data
Kept in this browser's localStorage, with demo and real data stored separately. Clearing browser data loses it, so export backups.
Import replaces real data. A file opened in Physio is never saved. "Delete all" removes real and demo data.

## Real vs. self-reported
Every entry is typed in by the patient. There is no posture detection or device connection. Demo data is invented.

## Rules (confirm with a physiotherapist)
- Weeks start Monday. Default goal: 3 sessions.
- Adherence: sessions over goal in finished weeks, capped weekly, counted from the first logged week.
- Flags: missed goal, average discomfort up 1.5 or more, any discomfort of 7 or higher.
- XP: 10 per session, up to 2 sessions a day. Mood uses the last 14 days.

## Known limitations
One patient per browser. CSV carries sessions only (no goal history, so adherence uses 3); use JSON for full detail.
Storage on file:// varies by browser. Opening from a folder is awkward on phones.

## Live mode
A simulator only (demo data): cues and recovery times are random and say nothing about real performance.
To connect hardware later, feed device events into cue(region) and recover() in js/live.js.
CSV export omits cue events; use JSON.
