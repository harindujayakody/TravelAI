# Setup

Sections 1, 2 and 4 are on hold until the app has accounts. Section 5 is the AI planner.

## 1. Supabase project

1. Create a free project at supabase.com. Pick the region closest to Sri Lanka (Mumbai or Singapore) and keep the database password in your password manager.
2. Copy `.env.example` to `.env` if you do not have one. In **Project Settings > API Keys**, copy the project URL and the **publishable** key into `.env`. Never use the secret or `service_role` key there: everything in `.env` ships inside the app.
3. Create the tables. Each command runs in this folder:

   ```powershell
   npx supabase login
   ```

   ```powershell
   npx supabase link --project-ref YOUR-PROJECT-REF
   ```

   ```powershell
   npx supabase db push
   ```

## 2. Google sign-in

1. In Google Cloud Console, set up the consent screen, then create an OAuth client of type **Web application**.
2. Add `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback` under **Authorized redirect URIs**.
3. In Supabase, open **Authentication > Providers > Google** and paste the client ID and secret there, and nowhere else.
4. In **Authentication > URL Configuration**, add `travelai://auth` to the redirect URLs. While developing, also add `http://localhost:8081/**`, and remove it before launch.

Sign-in on a phone needs a development build, because Expo Go does not use the `travelai://` address.

## 3. Invite page

Put `web/invite/index.html` on any web host with HTTPS and set its address as `EXPO_PUBLIC_INVITE_URL` in `.env`.

## 4. Daily backup (on the server)

1. In Supabase, click **Connect** and copy the **Session pooler** address.
2. On the server, create `/root/trip-planner-backup.env` with `DATABASE_URL='that address with the password'`. Add `ALERT_URL='...'` to get a message when a backup fails. Then run `chmod 600` on it.
3. Copy `server/backup.sh` to `/root/`, run it once with `sh /root/backup.sh`, then add this line with `crontab -e`:

   ```
   30 21 * * * sh /root/backup.sh
   ```

   That is 03:00 in Sri Lanka if the server clock is UTC.

Restore one copy into a spare project before real groups use the app. The backup holds names and email addresses, so keep it private.

Supabase pauses free projects with little database activity over 7 days and does not say how much is enough. One backup a day may not count, so watch for its warning email.

## 5. AI planner

Until this is done, "Plan with AI" stays hidden. These steps have not been tried on a real account yet.

1. At platform.claude.com, create an account, buy a small amount of credit, and check that automatic top-up is **off**. The credit is then the most the AI can ever cost. Create an API key.
2. Create a free account at cloudflare.com.
3. In the `ai-server` folder, make a file named `.env.deploy` with one line, `ANTHROPIC_API_KEY=your-key`. Git ignores this file. Never put the key in the main `.env`, because everything there ships inside the app.
4. Sign in and put the server online:

   ```powershell
   cd ai-server; npm install; npx cf auth login
   ```

   ```powershell
   npx cf deploy --secrets-file .env.deploy
   ```

5. Delete `.env.deploy`. Cloudflare now keeps the key.
6. Put the `https://` address it prints in the main `.env` as `EXPO_PUBLIC_AI_URL`, without a slash at the end, then build the app again. On this computer, first delete the folder `android/app/build/generated/assets`. The build does not notice a change in `.env` and would quietly reuse the old address.

**Limits** are in `ai-server/cloudflare.config.ts`: 3 plans a day for each phone, 60 for each internet address and 300 for the whole app. Deploy again after changing them.

**Reports:** in the Cloudflare dashboard, open **Durable Objects**, the `Limits` class, then **Data Studio**, and enter the name `app`. Run `SELECT * FROM reports ORDER BY id DESC`. Look at them regularly, because Google expects reports to be acted on.

**Trying it on this computer** costs nothing and needs no key: the server gives sample answers. Put `EXPO_PUBLIC_AI_URL=http://localhost:8787` in `.env.development.local`, then run:

   ```powershell
   npm --prefix ai-server run dev -- --port 8787
   ```
