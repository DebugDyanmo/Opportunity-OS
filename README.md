# Opportunity OS

A prototype that helps students find scholarships, jobs and internships, filter them by eligibility, and track applications.

> **Sample data:** listings are hardcoded and their deadlines are made up. Amounts and eligibility rules are not verified. Check everything with the official provider.

## Features

- Profile with education, skills, experience and document status
- Eligibility filtering by category, education level, field of study, gender and state
- Match score based on eligibility criteria and skills
- Search, type filter and sorting by match or date
- Planner with priority order, timeline and Google Calendar links
- Application statuses, notes and an auto-filled draft summary
- Demo account, signup and a password reset that works in the same browser

## Limitations

- All data stays in your browser's local storage. There is no server.
- Login is for demonstration only and is not secure authentication.
- Document files are not uploaded or stored; only file names and statuses are.
- Age, income and other official criteria are not checked.
- If `VITE_AI_ENDPOINT` is set, your whole profile is sent to that address.

## Getting started

Requires Node.js 18 or later.

```bash
git clone https://github.com/DebugDyanmo/Opportunity-OS
cd Opportunity-OS/opportunity-os
npm install
npm run dev
```

Run the tests with `npm test`.

## Tech stack

React, Vite and Lucide icons.

## Roadmap

- Verified listings with source links
- Hosted authentication and a database
- A landing page and desktop layout

## License

[MIT](LICENSE)
