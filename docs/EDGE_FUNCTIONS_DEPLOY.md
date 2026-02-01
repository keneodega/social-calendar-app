# Deploy Supabase Edge Functions

Step-by-step guide to deploy the AI Edge Functions and set your OpenAI API key.

## Prerequisites

- A [Supabase](https://supabase.com) project (same one you use for the app).
- An [OpenAI API key](https://platform.openai.com/api-keys) (for relationship-coach and summarize-conversation).

---

## 1. Supabase CLI (no global install)

The project includes Supabase CLI as a dev dependency, so you don't need `sudo` or a global install.

From the project root, run Supabase commands via **npx**:

```bash
npx supabase --version
```

Or use the npm script:

```bash
npm run supabase -- --version
```

(Use `npx supabase` in the steps below, or `npm run supabase --` before any Supabase command.)

---

## 2. Log in to Supabase

```bash
supabase login
```

A browser window opens; sign in with your Supabase account. After that, the CLI is linked to your account.

---

## 3. Link this project to your Supabase project

1. In [Supabase Dashboard](https://supabase.com/dashboard), open your project.
2. Go to **Project Settings** (gear icon) → **General**.
3. Copy the **Reference ID** (e.g. `abcdefghijklmnop`).

From your app repo root (where `supabase/` lives), run:

```bash
cd /path/to/Social_Calendar_App
npx supabase link --project-ref YOUR_PROJECT_REF
```

Replace `YOUR_PROJECT_REF` with the Reference ID (e.g. `supabase link --project-ref abcdefghijklmnop`).

When prompted for the database password, use the password you set when creating the project (or reset it in **Project Settings → Database** if needed).

---

## 4. Set the OpenAI API key (secret)

Your Edge Functions need `OPENAI_API_KEY` to call OpenAI. Set it as a secret:

```bash
npx supabase secrets set OPENAI_API_KEY=sk-your-actual-openai-key-here
```

- Get a key from [OpenAI API keys](https://platform.openai.com/api-keys).
- Use your real key; don’t paste it into docs or commit it.
- To update the key later, run the same command with the new value.

Verify (names only, not values):

```bash
npx supabase secrets list
```

You should see `OPENAI_API_KEY` listed.

---

## 5. Deploy the Edge Functions

From the same project root, deploy each function.  
`--no-verify-jwt` allows your app to call the function with the anon key (the app still sends the user’s session in the request).

**Relationship Coach (AI chatbot)**

```bash
npx supabase functions deploy relationship-coach --no-verify-jwt
```

**Summarize Conversation (AI summaries from notes)**

```bash
npx supabase functions deploy summarize-conversation --no-verify-jwt
```

**Generate Reminders (cron-style check-in reminders)**

```bash
npx supabase functions deploy generate-reminders --no-verify-jwt
```

Deploy all three in one go:

```bash
npm run supabase:deploy
```

Or run each command with `npx supabase functions deploy ...` as above.

You should see a URL for each function after a successful deploy.

---

## 6. Optional: Schedule the reminders function

To run `generate-reminders` daily (e.g. 9:00):

1. In Supabase Dashboard go to **Database** → **Extensions** and enable `pg_cron` if needed.
2. Use **Database** → **Cron jobs** (or SQL) to schedule a request to your function’s URL (e.g. with `pg_net` or an external cron hitting the function URL with your service role key).

If you skip this, reminders can still be created when you call the function manually or from another trigger.

---

## Troubleshooting

| Issue | What to do |
|-------|------------|
| `supabase: command not found` | Install the CLI (step 1) and ensure it’s on your PATH. |
| `Project not linked` | Run `npx supabase link --project-ref YOUR_PROJECT_REF` from the app root. |
| `OPENAI_API_KEY not configured` | Run `npx supabase secrets set OPENAI_API_KEY=sk-...` (step 4). |
| 401/403 when app calls function | Ensure you deployed with `--no-verify-jwt` and the app sends the Supabase anon key in the request. |
| Function deploy fails | Check that you’re in the repo root (where `supabase/functions/` exists) and that `npx supabase link` succeeded. |

---

## Summary

1. CLI is in the project: run `npm install` then use `npx supabase` (no global install).
2. Log in: `npx supabase login`
3. Link project: `npx supabase link --project-ref YOUR_PROJECT_REF`
4. Set secret: `npx supabase secrets set OPENAI_API_KEY=sk-your-key`
5. Deploy: `npm run supabase:deploy` (or deploy each function with `npx supabase functions deploy ... --no-verify-jwt`)

After this, your app can use the AI coach and conversation summarization; the reminders function is ready for cron or manual calls.
