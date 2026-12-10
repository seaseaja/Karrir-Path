# KarrirPath

A career platform that combines a job directory, mentorship and an AI career-roadmap generator.
Built to tackle the mismatch between graduates' skills and what Indonesian industry needs.

## Features

**Authentication & roles** — email/password (bcrypt) or Google OAuth via NextAuth; three roles
(job seeker, mentor, recruiter) with role-based dashboards; dashboards are protected server-side.

**Jobs** — browse full-time, part-time, freelance and internship listings with search and filters.

**Mentorship** — browse mentors by expertise and availability, book sessions, and chat 1-on-1 with an
AI mentor persona (Google Gemini, with offline fallback answers). Mentor dashboard with overview,
messages, schedule, reviews and earnings (80/20 revenue share).

**AI career roadmap** — enter your background and target role; Gemini generates a personalised
Markdown roadmap that is saved to your account.

**Companies & recruiters** — partner company profiles; recruiter pipeline (New → Reviewed →
Interview → Offered) with candidate match scores.

**Profile** — personal info, skills, experience, education, CV and certificates with a completeness indicator.

## Tech

Next.js 16 (App Router) · React 18 · TypeScript · NextAuth 4 · Prisma 5 · MySQL · Google Gemini API · CSS Modules

## Getting started

```bash
npm install
cp .env.local.example .env.local   # fill in DATABASE_URL, NEXTAUTH_SECRET, optional Google/Gemini keys
npx prisma db push                 # create tables
npm run dev
```

Open http://localhost:3000 and register. Without `GEMINI_API_KEY` the AI mentor answers with built-in
tips and roadmap generation is disabled.

## Team

Developed for an academic competition by Chelsea Arlyn ([@seaseaja](https://github.com/seaseaja)) and team.
