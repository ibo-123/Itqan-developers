# ITQAN DEVELOPERS — Community Recruitment Platform

**إتقان** — Code with Purpose. Build with Mastery.

First-selection recruitment platform for **ITQAN DEVELOPERS**, an Islamic-inspired development community at Adama Science and Technology University (ASTU), organized by ASTU_MSJ.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- MongoDB + Mongoose
- React Hook Form + Zod
- Jose JWT admin sessions + bcryptjs
- Public contact via email and Telegram

## Getting started

```bash
npm install
cp .env.local.example .env.local
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin access is available at `/admin/login`.

## Key env vars

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | Database connection |
| `AUTH_SECRET` | Admin JWT secret |
| `CONTACT_EMAIL` / `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact email |
| `NEXT_PUBLIC_TELEGRAM_URL` | Official Telegram bot URL. Defaults to `https://t.me/itqan_dvelopers_bot` |
| `SEED_ADMIN_EMAIL` | Seeded admin email |
| `SEED_ADMIN_PASSWORD` | Seeded admin password |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run seed` | Seed admin and recruitment settings |
| `npm run test:unit` | Schema unit checks |

## License

Private community project — all rights reserved.
