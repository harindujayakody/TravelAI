# Sri Lanka Group Trip App: Roadmap

A free app for friends, families and offices to plan a group trip in Sri Lanka: where to go, who is coming, what it costs, who paid, and what to bring.

## Decisions

| Topic | Decision |
|---|---|
| Platform | React Native with Expo. Android first, iOS later from the same code |
| Price | Free. No online payments: the app only records money |
| Sign-in | Google. Sign in with Apple is added for iOS |
| Members without an account | Organiser adds them by name; they can link an account later |
| Map | OpenStreetMap data, plus an "Open in Google Maps" button |
| Room prices | Typical range with a "checked on" date and a link. No live prices in version 1 |
| Location data | App owner adds the first 30 to 50 places |
| Language | English first, with text kept in translation files for Sinhala and Tamil |
| Theme | See DESIGN.md: the Cobalt design, with a cobalt header, white cards and 3D travel objects. Plain, readable money and attendance screens |

## Technology

- **Backend: Supabase, free hosted plan first.** We move to self-hosted Supabase on our own Coolify server when usage grows (see Scaling plan). Its Postgres database suits linked data such as members, payments and expenses. It includes sign-in, photo storage and per-trip access rules.
- **Server for the later move:** our own small server, checked and big enough on 31 December 2026.
- **Map: MapLibre** with a free-tier OpenStreetMap tile provider. OpenStreetMap's own public tile servers are not meant for heavy app traffic. The map must show "© OpenStreetMap contributors".
- **Google Maps button:** a normal link that opens the place or route. It needs no API key or billing account.

## Scaling plan

**Stage 1: free hosted Supabase.** Used for building, testing and the first real users. A daily job on our server exports the database and photos, which gives us backups. It may also stop the project pausing, but Supabase does not say how much activity is enough.

**Stage 2: self-hosted Supabase.** Start the move when any of these happens:
- Database, file storage or monthly data transfer reaches 70% of the free limit
- The project pauses while real groups are using it
- Supabase changes the free plan in a way that affects us

**Stage 3: a bigger or dedicated server.** Move when CPU or memory stays above 70% at busy times.

Build rules that keep the move easy and the app fast:
1. Every database change is a migration file in the repository, so the database can be rebuilt anywhere.
2. The Supabase address and public key live in one config file. Secret keys never go in the app.
3. The app can receive over-the-air updates and can ask users to update, so the address can change after launch.
4. Lists load in pages, and columns used for lookups, such as the trip ID, are indexed.
5. Photos are shrunk before upload.
6. Use standard Supabase features that also work when self-hosted.

## Version 1 features

### 1. Groups
- Create a trip with name, dates and cover photo
- Invite by link, shareable on WhatsApp
- Roles: organiser and member

### 2. Locations catalogue
- Browse, search and filter by area and type
- Photos, description, best months, ticket price, room price range
- Map view and "Open in Google Maps"

### 3. Custom tours
- Build a tour by selecting places from the catalogue
- Add your own stop, such as a meeting point or a friend's house
- Arrange stops by day, with time and notes
- View the stops on the map, or open the route in Google Maps

### 4. Attendance
- Going, maybe or not going
- Headcount checklist for the organiser when boarding

### 5. Budget and money
- **Plan:** estimated cost by category, and cost per person
- **Collection:** amount due per person, and paid, part-paid or pending
- **Expenses:** what was bought, who paid, and who shares it
- **Settle up:** who owes whom

### 6. Fuel calculator
Inputs: distance (km), consumption (km per litre), fuel type (petrol or diesel), price per litre, and one way or return.

```
litres = total km / km per litre
cost   = litres x price per litre
```

Example with a made-up price: 300 km at 12 km per litre is 25 litres. At LKR 300 per litre, the cost is LKR 7,500.

- The user enters the distance in version 1. The Google Maps button helps them find it.
- The fuel price is pre-filled with the latest one the app owner entered, with its date. The user can change it.
- "Add to budget" saves the result as a transport cost.

### 7. Items to bring
- Shared list, with a person assigned to each item
- Personal list, visible only to its owner

### 8. Notices and emergency details
- Organiser posts notices, pins important ones, and shares them to WhatsApp
- One emergency contact, plus optional food notes visible only to that member and the organiser. Medical details are not stored

## Money rules

1. Collection (money into the trip fund) and expenses (money spent) are recorded separately.
2. An expense is paid from the trip fund or from a member's own pocket.
3. If someone drops out, shares change only after the organiser confirms.
4. Amounts are in LKR, and split shares must always add up to the exact total.
5. Edits and deletions of money records stay visible in a history.

## Phases

| Phase | Build | Done when |
|---|---|---|
| **0. Design and setup** | Main screens, theme, database design, Expo project, Play Console account | Screens are agreed and an empty app runs on an Android phone |
| **1. Groups and attendance** | Free Supabase project, daily backup job, Google sign-in, trips, invite links and their web page, name-only members, attendance, account deletion | Two phones can join one trip, and outsiders cannot see it |
| **2. Money** | Budget, collection, expenses, settle up, fuel calculator | Tests pass for splits, part-payments, dropouts, rounding and fuel cost |
| **3. Locations and tours** | Catalogue, map, custom tours, Google Maps button, first 30 to 50 places | A user can build a two-day tour from the catalogue |
| **4. Items and notices** | Both lists, notices, emergency details, WhatsApp sharing | Private notes are hidden from other members |
| **5. Android launch** | Offline viewing, privacy policy, store listing, closed test, fixes | A real group completes a trip with it, and it is live on Google Play |
| **6. iOS launch** | Sign in with Apple, iPhone testing, App Store listing | Live on the App Store |

**Status, 31 December 2026:** Google sign-in and Supabase are on hold by choice. Until `.env` has a Supabase address, the app needs no account and saves everything on the phone, so a trip is seen by one person only. The Phase 1 code is written and waits for that address. Phases 2 and 4 work on the phone. Phase 3 has 37 places and a zoomable OpenStreetMap map from OpenFreeMap, which is free with no key but gives no uptime promise; it still needs checked room and ticket prices, and more photos. Trips made on the phone do not move into accounts by themselves, so decide on that before turning accounts on.

**Design update, 31 December 2026:** every page now follows the Cobalt prototype (DESIGN.md). A trip has five tabs: Tour, People, Money, Packing and More. Long forms have their own pages. The five store screenshots show an old design and must be retaken before listing.

**Phase 5 so far:** the app is tested on an Android 13 emulator, including offline: trips open and save without internet, and the map shows areas already viewed. The privacy policy (`web/privacy.html`), listing text, icon, banner and five screenshots (`store/`) are drafted. Still needed: the owner's details in the brackets, a web address for the policy, a test on a real phone, a signed release build with the owner's upload key, and the closed test.

Collecting location data can start in Phase 0, because it does not depend on the code.

## AI tour planner (built, not online yet)

Steps 2 to 4 are done and tested with sample answers. Step 1 and the rest of step 5 need the owner's AI and Cloudflare accounts (see `SETUP.md`, section 5).

**What it does:** on the Tour tab, "Plan with AI" asks for the number of days, starting town, interests, pace and an optional note. It returns a day-by-day tour with a short reason for each stop. The organiser checks it, then adds it to the tour or discards it. Nothing changes until they press Add.

**How it stays correct:** the AI may only choose from our catalogue, by place id. The app rejects unknown ids, and works out rough distances itself from the map positions. The AI never gives prices, opening hours or travel times.

**How it works:** the app calls a small server of ours, and the server calls Claude. The AI key stays on the server, because anyone can take a key out of an app. A Cloudflare Worker fits: its free plan allows 100,000 requests a day, and it does not need Supabase.

**Cost control:** 3 plans per phone per day, a limit per internet address, a daily total for the whole app, and prepaid AI credit with automatic top-up off. When a limit is reached, the app says so and everything else keeps working.

**Privacy:** only the answers above are sent. Names, money, notices, food notes and the emergency contact never are. The privacy policy, the listing and Google's Data safety form must be updated.

**Google's rules:** apps that generate content with AI need a way to report bad answers inside the app. Each plan is labelled as made by AI and has a Report button.

| Step | Done when |
|---|---|
| 1. Compare AI models on 20 sample trips | The cheapest model that gives sensible tours is chosen |
| 2. Server with limits | It refuses bad requests, and stops at each limit in tests |
| 3. "Plan with AI" on the Tour tab | A plan can be made, checked, added, discarded and reported |
| 4. Policy, listing and form | They match what is sent |
| 5. Test on a phone | It works online, and explains itself when offline or over the limit |

## Version 2 ideas

- Affiliate links for rooms, clearly labelled
- Live room prices, if a partner approves access
- Automatic route distance for the fuel calculator
- Push notifications
- Sinhala and Tamil
- Ready-made tours to copy
- Season and Poya day warnings

## Not planned

Online payments, in-app chat, and taking hotel or driver bookings ourselves.

## Risks

| Risk | What we do |
|---|---|
| Wrong balances cause arguments | Test the money rules before building more on them |
| Outdated room or fuel prices | Show the date checked, and let users change the fuel price |
| Private data leaks between groups | Enforce access in the database, not only in the app |
| Photo copyright | Use our own or properly licensed photos, and record the source |
| Lost data (the free plan has no automatic backups) | Daily export kept outside Supabase, and a test restore before real groups use it |
| Free project pauses | Daily job, an alert if it fails, and the move to Stage 2 |
| Server overload or attack, after the move | Memory limits, HTTPS, closed database port, regular security updates |
| Disk fills with photos | Shrink photos before upload, and set a disk usage alert |
| Store rejection | Check current rules in Phase 0 and again before each launch |

## Check before Phase 1

These are from memory and must be confirmed on the official pages:

- Google Play fee (about $25 once) and the closed test rule (about 12 testers for 14 days)
- Apple fee (about $99 per year) and its sign-in rules
- Supabase's free-plan limits and pausing rules
- Before Stage 2: Supabase's self-hosting requirements, including support for this server's processor type
- Before Stage 2: the hosting plan's limits, and whether an idle server can be reclaimed
- Free-tier limits for the map tile provider and Expo builds
