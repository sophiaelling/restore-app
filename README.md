# RESTORE COMPANION APP

A web app that goes with RESTORE, a wearable exoskeleton I built for scoliosis rehabilitation that will be presented at the International Exhibition of Inventions in Geneva. The device handles posture detection, back-region mapping, and provides tactile cues to patients during Schroth therapy. This companion app supports patients by handling everything between sessions: logging, adherence, and a summary a physiotherapist can review.

Live demo: https://restore-companion.vercel.app/

The app does not do posture detection and does not connect to the device. Everything in it is typed in by the patient.

## Overview

Home Schroth exercises only work if you actually do them and do them correctly. The device helps with "correctly" during a session. This app is for the rest of the week: a patient logs each session and how it went, and their physio gets a view of adherence and reported difficulty between appointments, without needing an account.

## Features

- Log a session in under 30 seconds: date, exercise, duration, which back regions were cued, difficulty 1-5, discomfort 0-10, optional note.
- Diary with edit, delete, and date filtering.
- Dashboard with sessions per week against a goal, current and longest streak, difficulty and discomfort trends, and a heatmap of which back regions come up most.
- Physio view: a read-only summary with adherence, trends, flagged weeks, and the raw log. Opened by importing an exported file, no login or server.
- XP, streak badges, and a small companion whose mood depends on recent adherence.
- JSON export and import, plus a delete-all button. No accounts, no analytics, no network requests.

## Screenshots

| | |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Session log](screenshots/session-log.png) |
| ![Physio summary](screenshots/physio-summary.png) | ![Heatmap](screenshots/heatmap.png) |

## Tech

- Static HTML, CSS, and JavaScript
- No backend, no build step, no dependencies
- Data lives in localStorage, with demo and real data kept separate
- Runs offline from a local folder, also deployed on Vercel

## Data and privacy

- Everything stays in localStorage. Clearing browser data deletes it, so export backups.
- Importing a file replaces the current real data.
- A file opened in the physio view is never saved.
- Delete-all removes both real and demo data.
- Nothing is sent anywhere.

Local-only is on purpose. This is health-adjacent data from minors, and with no server there is no breach surface, no third-party processor, and no hosting cost.

Demo data is made up and stored separately from real data - it is meant to show users how the app would function with real data. 

DISCLAIMER: This is a self-report tool, not a diagnostic or therapeutic device.

## Rules

These defaults are assumptions I made and should be checked with a physiotherapist before real use.

- Weeks start Monday. Default goal is 3 sessions per week.
- Adherence counts sessions over goal in finished weeks, capped weekly, starting from the first logged week.
- Flags: missed goal, average discomfort up 1.5 or more, or any discomfort of 7 or higher.
- XP: 10 per session, up to 2 per day.
- Companion mood uses the last 14 days.

## Known limitations

- One patient per browser profile.
- CSV export carries sessions only. No goal history, so adherence falls back to the default of 3. Use JSON for full detail.
- localStorage is per origin, so the hosted site and a local copy do not share data.
- No cross-device sync. Use export and import to move data.

## Running it

1. Clone or download the repo.
2. Open index.html in a browser.

No install, server, or network connection needed.

## Acknowledgements

Special thanks to [Bro Code's Java playlist](https://www.youtube.com/playlist?list=PLZPZq0r_RZOOj_NOZYq_R2PECIMglLemc) on YouTube where I self-learnt core Java fundamentals to build this web app

## License

RESTORE's Companion App is licensed under the MIT License. See [LICENSE](LICENSE).
