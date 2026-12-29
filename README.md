# RESTORE Companion App

A between-sessions companion web app for **RESTORE**, a wearable exoskeleton for adolescent idiopathic scoliosis (AIS) rehabilitation using Schroth exercises.

RESTORE's hardware delivers localized tactile cues *during* a home exercise session. This app covers the other half of the problem: helping patients stay adherent *between* sessions, and giving their physiotherapist visibility into adherence and self-reported difficulty.

> **This app does not perform posture detection, connect to the device, or provide medical advice.** All entries are self-reported by the patient.

---

## Why this exists

Home-based Schroth exercises are only effective when performed accurately and consistently. Without a therapist present, patients can't tell whether they're doing an exercise correctly, and nobody is watching between clinic visits.

RESTORE's exoskeleton addresses in-session form correction. This app addresses the adherence and supervision gap around it:

- Patients log sessions and how they felt.
- A dashboard shows adherence, streaks, difficulty and discomfort trends, and which back regions were cued most often.
- A physiotherapist can review a read-only summary without needing an account.

It is a lightweight, offline companion but it should be noted that it is not a replacement for clinical care.

---

## Features

- **Fast session logging** — date, exercise, duration, cued back regions (tap a back diagram), perceived difficulty (1–5), discomfort (0–10), optional note. Designed to be entered in under 30 seconds on a phone.
- **Diary / history** — chronological log with edit, delete, and date-range filtering.
- **Stats dashboard** — sessions per week vs. a weekly goal, current and longest streak, difficulty/discomfort trends, and a per-region cue heatmap.
- **Physio view** — read-only summary with adherence %, trends, flagged weeks, and the raw log. Accessed by importing an exported file; no login or server.
- **Gamified Tracking** — XP, streak badges, and a companion whose mood reflects recent adherence, making physiotherapy more encouraging and enjoyable
- **Data ownership** — everything is stored locally. One-tap JSON export, import, and delete-all. No accounts, no analytics, no network requests.

---

## Tech stack

- Static HTML / CSS / JavaScript
- **No backend, no build step, no external dependencies**
- Data stored in `localStorage`, with demo and real data kept separate
- Runs fully offline from a local folder

---

## Getting started

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

No install, server, or network connection is required.

---

## What is real vs. simulated

This matters for anyone evaluating the project:

- **All session entries are typed in by the patient.** There is no posture detection, computer vision, or device connection.
- **Demo data is invented** and is clearly separated from real data.
- **The app is a self-report and adherence tool**, not a diagnostic or therapeutic device.
- Clinical thresholds and rules below are working assumptions and should be confirmed with a physiotherapist before real use.

---

## Clinical rules and assumptions

These are the defaults currently implemented. Confirm with a physiotherapist before relying on them.

- Weeks start on Monday. Default weekly goal: 3 sessions.
- **Adherence:** sessions over goal in finished weeks, capped weekly, counted from the first logged week.
- **Flags:** missed goal; average discomfort rising by 1.5 or more; any discomfort of 7 or higher.
- **XP:** 10 per session, up to 2 sessions per day.
- **Companion mood:** based on the last 14 days.

---

## Data and privacy

- All data stays in the browser's `localStorage`.
- **Clearing browser data deletes it.** Export regular backups.
- Importing a file replaces the current real data.
- A file opened in the Physio view is never saved to storage.
- **Delete all** removes both real and demo data.

No data is transmitted anywhere.

---

## Project context

This app is a companion to the RESTORE wearable exoskeleton, developed as part of a research project on scoliosis rehabilitation and presented at science and invention competitions including the International Exhibition of Inventions Geneva and ISEF Hong Kong Finals.

RESTORE's device work covers posture assessment, back-region mapping, and localized tactile cueing. This repository covers the between-sessions layer only.

---

## Disclaimer

This software is a research and educational prototype. It is **not** a medical device and does not diagnose, treat, or cure any condition. Do not use it as a substitute for professional medical advice. If you are a patient, please follow the guidance of your clinician.

---

## License
All rights reserved.