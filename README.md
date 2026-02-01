# Social Calendar App

AI-powered relationship management **web app** built with Next.js, Supabase, and OpenAI. Deploy to **Vercel** with Supabase as database and auth.

## Features

- **Categorized Relationship Management**: Group contacts into categories (family, friends, colleagues, etc.)
- **AI-Driven Reminders & Insights**: Track last interaction and suggest check-in intervals
- **Conversation Summaries**: Log interaction notes; AI extracts summaries and topics (Supabase Edge Functions)
- **AI Coach**: Built-in chatbot for relationship advice
- **Integrated Calendar**: View scheduled check-ins and reminders
- **Auth**: Email/password via Supabase Auth; session persists in the browser

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **State**: Zustand, TanStack Query (React Query)
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **Hosting**: Vercel
- **AI**: OpenAI (via Supabase Edge Functions)

## Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key (for Edge Functions)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Supabase setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run migrations: In Supabase Dashboard > SQL Editor, run the contents of `supabase/migrations/20250201000001_initial_schema.sql`.
3. Enable Email auth in Authentication > Providers.
4. Deploy Edge Functions (Supabase CLI):

   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   npm run supabase:deploy
   ```

5. Set secrets for Edge Functions in Supabase Dashboard (Edge Functions > Secrets) or:

   ```bash
   supabase secrets set OPENAI_API_KEY=sk-your-openai-key
   ```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up or sign in; session is stored in `localStorage`.

### 5. Deploy to Vercel

1. Push the repo to GitHub (or connect another Git provider).
2. In [Vercel](https://vercel.com), import the project.
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Vercel will detect Next.js and use the default build/start commands.

Optional: Configure a custom domain in Vercel and, if needed, add the redirect URL in Supabase Auth (Authentication > URL Configuration) so email confirmations and magic links work from your production URL.

## Project structure

```
├── app/
│   ├── (auth)/          # Login, signup pages
│   ├── (dashboard)/     # Main app: contacts, calendar, coach, categories, settings
│   │   └── contact/     # Add, [id], edit/[id]
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Home (redirects by auth)
│   └── globals.css
├── components/          # Shared UI and providers
├── lib/                 # Supabase browser client
├── store/               # Zustand (auth store)
├── types/               # Database types
├── supabase/
│   ├── migrations/     # SQL schema
│   └── functions/      # Edge Functions
├── next.config.ts
├── tailwind.config.ts
└── vercel.json         # Vercel config (optional; Next.js is auto-detected)
```

## License

Private.
# social-calendar-app
