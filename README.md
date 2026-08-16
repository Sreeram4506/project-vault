# Project Vault

A private web app for founders/agencies who juggle many client sites and
demos: save each project's live URL, category, tags, client name, notes, and
login credentials in one searchable place — so you're never digging through
old emails or spreadsheets mid-call with a client.

Built with Next.js (App Router, TypeScript), MongoDB, and Auth.js (NextAuth).
Multiple team members can sign in with their own accounts; admins can invite
teammates and manage roles.

## Features

- Searchable/filterable dashboard of all your projects (by name, client, tag, category)
- Store each project's live link, category, client, tags, and free-text notes
- Store login username + password per project, encrypted at rest (AES-256-GCM),
  with a "Reveal" button so plaintext is only ever fetched when you ask for it
- One-click copy for links, usernames, and passwords
- Multi-user accounts with `admin` / `member` roles; admins manage the team from `/admin/users`
- MongoDB storage (works great with a free MongoDB Atlas cluster)

## 1. Set up MongoDB

The quickest option is a free MongoDB Atlas cluster:

1. Go to https://www.mongodb.com/cloud/atlas and create a free account.
2. Create a free (M0) cluster.
3. Under **Database Access**, create a database user with a username/password.
4. Under **Network Access**, allow access from your IP (or `0.0.0.0/0` for
   simplicity while testing — tighten this before going to production).
5. Click **Connect → Drivers**, copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority`

(Running MongoDB locally with `mongod` also works — just point `MONGODB_URI`
at it, e.g. `mongodb://localhost:27017`.)

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

- `MONGODB_URI` — your connection string from step 1
- `MONGODB_DB` — database name (default `project_vault` is fine)
- `AUTH_SECRET` — generate with `openssl rand -base64 32`
- `CREDENTIAL_ENCRYPTION_KEY` — generate with `openssl rand -hex 32`.
  This encrypts stored project passwords. **Back it up somewhere safe** — if
  you lose it and swap it out, previously stored passwords can no longer be
  decrypted.
- `AUTH_URL` — `http://localhost:3000` for local dev; your deployed URL in production

## 3. Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000 — since no users exist yet, you'll be sent to
`/setup` to create the first admin account. After that, everyone signs in at
`/login`.

## 4. Inviting teammates

Once signed in as an admin, go to **Team** in the top nav (`/admin/users`) to
invite teammates. Give them the email + temporary password you set; they can
sign in immediately (there's no self-serve signup — accounts are admin-created
only, which keeps this a closed, private tool).

## Security notes

- User account passwords are hashed with bcrypt (never stored in plaintext, never recoverable).
- Project login credentials are encrypted at rest with AES-256-GCM using
  `CREDENTIAL_ENCRYPTION_KEY` and only decrypted on-demand when a signed-in
  user clicks "Reveal" — the encrypted value is never sent to the browser
  otherwise.
- All routes except `/login`, `/setup`, and the two auth/bootstrap API routes
  require a signed-in session (enforced in `src/proxy.ts`).
- `/admin/*` and `/api/users/*` require the `admin` role.
- There's currently no self-serve signup and no password-reset flow — an
  admin creates every account and can remove access from the Team page. If
  you need self-serve signup or "forgot password" email flows, those aren't
  included yet.
- Treat `.env.local` (and especially `CREDENTIAL_ENCRYPTION_KEY`) as a secret;
  it's git-ignored by default. Don't commit it.

## Deploying

The easiest path is [Vercel](https://vercel.com):

1. Push this project to a GitHub repo.
2. Import it into Vercel.
3. Add the same environment variables from `.env.local` in the Vercel project
   settings (Production + Preview).
4. Set `AUTH_URL` to your production URL (e.g. `https://your-app.vercel.app`).
5. Deploy. Visit the URL — you'll land on `/setup` again to create the first
   admin account for production (this is a separate database from local dev
   unless you reuse the same `MONGODB_URI`).

Any other Node.js host (Render, Railway, a VPS, etc.) works too — just run
`npm run build && npm run start` with the same environment variables set.

## Project structure

```
src/
  app/
    setup/                 first-run admin creation
    login/                 sign-in page
    dashboard/             project list, add/edit project pages
    admin/users/           team management (admin only)
    api/
      bootstrap/           creates the first admin (only works once)
      auth/[...nextauth]/  Auth.js sign-in/sign-out routes
      projects/            CRUD for saved projects
      users/                admin: list/invite/remove team members
  components/               shared UI (Nav, ProjectForm, Providers)
  lib/
    mongodb.ts              MongoDB connection helper
    crypto.ts                AES-256-GCM encrypt/decrypt for stored credentials
    auth.ts                   Auth.js configuration
    types.ts                   shared TypeScript types
  proxy.ts                   route-level auth guard (Next.js "proxy"/middleware)
```

## Tech stack

- Next.js 16 (App Router, TypeScript, Turbopack)
- MongoDB (official `mongodb` driver)
- Auth.js / NextAuth v5 (credentials provider, JWT sessions)
- bcryptjs for account password hashing
- Node's built-in `crypto` (AES-256-GCM) for credential encryption
- Tailwind CSS
