# Student Achievement and Portfolio System

A web-based platform designed to manage, document, verify, and showcase student achievements, academic accomplishments, and personal portfolios in a centralized environment.

## Overview

**Student Achievement and Portfolio System** is a web application that gives students a structured place to record, manage, and present their achievements.

Every achievement must be backed by evidence (a certificate file and a clear credential link). Submissions are screened automatically, reviewed by a verifier, and only verified achievements appear in a student's public portfolio. This keeps the portfolio trustworthy and easy to browse.

## Objectives

- Centralize student achievement records in a single platform.
- Provide a structured way to document academic and non-academic accomplishments.
- Require verifiable evidence for every achievement.
- Reduce admin workload by rejecting junk and duplicate submissions automatically.
- Build a digital portfolio to showcase students' competencies and experiences.
- Support the development and recognition of student potential.

## Key Features

- **Student profile:** name, NIM, study program, faculty, photo, headline, and an "About me" section.
- **Achievement management:** competition level, organizer, date, category, and rank.
- **Mandatory evidence:** a certificate file (PDF/JPG/PNG/WebP) plus a credential link and an authenticity declaration.
- **Automatic screening:** invalid input, gibberish text, shortened or non-specific links, and duplicate links or files are rejected before they reach a verifier. Lower-confidence cases are flagged for review instead of blocked.
- **Role-based verification:** verifiers decide submissions; admins can view the queue but cannot approve or reject.
- **Account administration:** admins invite staff, manage staff roles and account status, and review the read-only activity history.
- **Categories:** academic, non-academic, research, organization, competition, and community service.
- **Search and filter:** by keyword, category, level, status, and year, with pagination.
- **Digital portfolio:** profile, verified achievements (with the student's own story), organizations, trainings, and other activities.
- **Guest and member views:** guests can browse public profiles; signed-in students can build their portfolio and submit achievements.

## Access Model

| Capability                         | Guest | Student  | Verifier |   Admin   |
| ---------------------------------- | :---: | :------: | :------: | :-------: |
| Browse public portfolios           |  ✅   |    ✅    |    ✅    |    ✅     |
| View a non-public portfolio        |  ❌   | Own only |    ❌    |    ✅     |
| Edit profile and portfolio content |  ❌   |    ✅    |    ❌    |    ❌     |
| Submit achievements with evidence  |  ❌   |    ✅    |    ❌    |    ❌     |
| Download certificate documents     |  ❌   | Own only |    ✅    |    ✅     |
| Review pending achievements        |  ❌   |    ❌    |    ✅    | View only |
| Decide achievement verification    |  ❌   |    ❌    |    ✅    |    ❌     |
| Manage accounts and roles          |  ❌   |    ❌    |    ❌    |    ✅     |
| Delete own account                 |  ❌   |    ✅    |    ❌    |    ❌     |

Public pages never expose email addresses, phone numbers, or certificate documents.

## Tech Stack

| Technology                | Purpose                         |
| ------------------------- | ------------------------------- |
| SvelteKit (Svelte 5)      | Full-stack web framework        |
| TypeScript                | Type-safe development           |
| Tailwind CSS v4           | Styling and responsive UI       |
| SQLite (`better-sqlite3`) | Database                        |
| Drizzle ORM               | Schema, queries, and migrations |
| Zod                       | Input validation                |
| `@node-rs/argon2`         | Password hashing                |
| Node.js 22 LTS + npm      | Runtime and package manager     |
| Vitest, ESLint, Prettier  | Testing and code quality        |

## Project Structure

```text
web-student-achievement-and-portfolio-system/
├── src/
│   ├── hooks.server.ts          # session handling and route guards
│   ├── lib/
│   │   ├── components/          # layout/, ui/, portfolio/, achievements/
│   │   ├── server/              # db/, auth, files, screening, queries/
│   │   ├── constants.ts         # enums and UI labels
│   │   └── validators.ts        # Zod schemas
│   └── routes/                  # route groups do not change URLs
│       ├── (public)/            # guests: landing, login, register, portfolio
│       ├── (app)/               # signed-in users
│       │   ├── dashboard/
│       │   ├── (student)/       # profile, achievements, experiences
│       │   └── admin/           # verification, students, users, activity
│       ├── files/               # authorized file download endpoints
│       └── logout/
├── scripts/seed.ts              # categories and admin account
├── drizzle/                     # generated migrations
├── static/
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- [Node.js 22 LTS](https://nodejs.org/) (check with `node -v`)
- npm (bundled with Node.js)
- [Git](https://git-scm.com/)
- A code editor (e.g. Visual Studio Code)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/USERNAME/web-student-achievement-and-portfolio-system.git
```

2. Navigate to the project directory:

```bash
cd web-student-achievement-and-portfolio-system
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root:

```env
ORIGIN=http://localhost:3000
BODY_SIZE_LIMIT=10M
ADMIN_EMAIL=admin@kampus.ac.id
ADMIN_PASSWORD=
MAIL_TRANSPORT=console
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=no-reply@localhost
```

Set `ADMIN_PASSWORD` to a unique password with at least 8 characters before the first seed run.
`DATABASE_URL` (default `local.db`) and `UPLOAD_DIR` (default `./uploads`) are optional.
Set `MAIL_TRANSPORT=smtp` and provide the SMTP variables to deliver reset-password emails. The default `console` transport prints email content to the server log.

5. Create the database and seed initial data:

```bash
npm run db:migrate
npm run seed
```

The seed script creates the six achievement categories and the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It is safe to run more than once.

### Development

Start the development server:

```bash
npm run dev
```

To automatically open the application in your browser:

```bash
npm run dev -- --open
```

### Production Build

Build the application:

```bash
npm run build
```

Run the production build (loads `.env` automatically):

```bash
npm start
```

Notes for production:

- Set `ORIGIN` to the exact URL users open in the browser, otherwise form submissions are rejected.
- Keep `BODY_SIZE_LIMIT` at `10M` or higher, otherwise file uploads fail.
- `local.db` and the `uploads/` folder hold all data. Back them up and keep them outside version control.
- Use a unique admin password and keep it out of source control.

## Available Scripts

| Script                | Description                                    |
| --------------------- | ---------------------------------------------- |
| `npm run dev`         | Start the development server                   |
| `npm run build`       | Create a production build                      |
| `npm start`           | Run the production build                       |
| `npm run check`       | Type-check with `svelte-check`                 |
| `npm run lint`        | Run Prettier and ESLint checks                 |
| `npm run test`        | Run unit tests (Vitest)                        |
| `npm run verify`      | Run `check`, `lint`, and `test` together       |
| `npm run db:generate` | Generate a migration after changing the schema |
| `npm run db:migrate`  | Apply migrations to the database               |
| `npm run seed`        | Seed categories and the admin account          |

After changing `src/lib/server/db/schema.ts`, run `npm run db:generate` followed by `npm run db:migrate`.

## Documentation

Detailed specifications live in the project documentation:

- `PANDUAN_STUDENT_ACHIEVEMENT_PORTFOLIO.md` — full build specification: database, submission and screening rules, upload handling, verification, and testing checklist.
- `PROMPT_REFACTOR_STRUKTUR_ROUTE.md` — route structure (guest vs signed-in areas) and access rules.

## Development Status

This project is currently under development. Features, architecture, and documentation may evolve as development progresses.

## Contribution

Contributions, suggestions, and improvements are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes and make sure `npm run verify` passes.
4. Commit your changes.
5. Push your branch.
6. Open a Pull Request.

---

**Student Achievement and Portfolio System**

_Recognize Potential. Document Achievements. Inspire Others._
