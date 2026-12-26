# Betterment Protein Edition

A simple protein tracker for Shivani's 2027 goals, starting with Q1 (January 1 to March 31). Based on Betterment Shredded, in soft blue.

## Put it on a phone

1. Open the app's link in Safari (iPhone) or Chrome (Android).
2. Share > Add to Home Screen (iPhone), or menu > Add to Home screen (Android).
3. Open it from the new icon **before** setting a goal. On iPhone, the Home Screen app and the Safari tab keep separate data.

## How it works

- **Today** opens on the current day. She enters grams of protein for breakfast, lunch, snack, dinner and drinks, or one total for the day.
- **Week** compares goal days with her weekly target. Days that aren't logged are never counted as zero.
- **Q1** shows every day of the quarter. Short weeks at each end have a smaller target.
- **Settings** has the protein goal, goal days, water, weight check-in, calories (hidden by default) and backups.

There are no accounts and no server. Everything she logs stays in her phone's browser storage.

## Change things

- Weekly read, reminders and Q1 dates: `lib/logic.ts`
- Defaults: `lib/store.ts`
- Colors: `app/globals.css`
- Jokes: `lib/quips.ts`

```bash
npm install
npm run dev
npm test
```

A push to `main` updates the live app once the repo is connected to Vercel. Updates don't touch what she has logged.
