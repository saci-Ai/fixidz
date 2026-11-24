# fixidz
Repair shop management web app – ENSIA Team 03

Multi-shop: every repair shop signs up, creates its shop, and sees only its own data.

- `client/` – React + Vite + Tailwind (the pages)
- `server/` – Express + Prisma + Firebase Admin (the REST API)
- `docs/` – SRS PDFs, `design/screens/` – HTML prototype (visual reference)
- Project rules for everyone (and for Claude Code): `CLAUDE.md`

## Setup for teammates (first time only)

You need **Node.js 20+** and **Git**.

### 1. Get the code
```
git clone https://github.com/saci-Ai/fixidz.git
cd fixidz
```

### 2. Create your own `.env` files
The real keys are **never** in Git. Copy the examples, then fill in the values
(ask the team for the shared Neon + Firebase values, or use your own):
```
cp server/.env.example server/.env
cp client/.env.example client/.env
```
- `server/.env`: `DATABASE_URL` (Neon **pooled** URL), `DIRECT_URL` (Neon **direct** URL),
  `FIREBASE_PROJECT_ID`, `PORT=5000`, `CLIENT_URL=http://localhost:5173`
- `client/.env`: the Firebase web config (`VITE_FIREBASE_...`) and `VITE_API_URL=http://localhost:5000`

On Windows PowerShell use `copy` instead of `cp`.

### 3. Install the packages
```
cd server
npm install
cd ../client
npm install
```

### 4. Prepare the database
In `server/`:
```
npx prisma migrate deploy   # creates the missing tables (safe on the shared database)
npx prisma generate         # creates the Prisma client used by the code
```
Only when **you change** `prisma/schema.prisma`, run `npx prisma migrate dev --name <what-changed>`
and commit the new folder in `prisma/migrations/`.

## Run the app (two terminals)

```
cd server
npm run dev      # API on http://localhost:5000
```
```
cd client
npm run dev      # app on http://localhost:5173
```

Open http://localhost:5173, sign up a test shop, and create a repair.

Useful: `cd server` then `npx prisma studio` opens a browser view of the database tables.

## Never commit
`.env` files, `node_modules/`, `dist/`, log files, Firebase key files (already in `.gitignore`).
Work on a branch `feature/<short-name>` and open a pull request to `main`.
