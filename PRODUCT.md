# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Stack
React Native with Expo SDK 58, from one codebase. Android first, iOS later. The browser version is for development only.

## Users
Friends, families and offices planning a group trip in Sri Lanka, mostly on phones. One organiser runs the trip. Members want to know what they owe and what happens next.

## Product Purpose
A free app covering where the group is going, who is coming, what it costs, who paid, and what to bring.

## Positioning
One place for a Sri Lankan group trip: local places, collection money, shared expenses and fuel cost together.

## What the app does today

| Area | What a person can do |
|---|---|
| Home | See a greeting, the next trip, three quick tools, and places to swipe through |
| Trips | Create, edit and delete trips, with a picture and calendar dates |
| Explore | Search and filter 37 places by type and area, as cards or on a map |
| Place | See a description, the best months, a sample room price range and the location, and start a trip there |
| People | Add people by name, mark them going, maybe or not going, and count heads when boarding |
| Money | See what you owe first, then plan a budget, record money collected and expenses, and see who pays whom |
| Tour | Build a day-by-day tour, with one day for each trip date, from the places or your own stops. Reorder it, preview the route, and open it in Google Maps |
| Tools | Work out fuel cost, split a bill, and estimate the distance between two places, with or without a trip |
| Group extras | Shared and personal packing lists, pinned notices, one emergency contact, and a trip plan to check and share as a message |
| Settings | Set your name and the usual fuel prices |

## Built but switched off
- **Accounts and shared trips.** Google sign-in, invites and the Supabase database are written but not connected. Until then each trip is saved on one phone, and removing the app deletes it.
- **Plan with AI.** The planner and its server are written but not online. The button stays hidden until the server address is set.

## Capabilities and Constraints
- Name: TravelAI, from the brand kit in `assets/TravelAI-Brand-Kit`.
- Records money but never moves it. No online payments.
- Collection and expenses are always recorded separately.
- Split shares always add up to the exact total, and changes to money stay visible in a history.
- Members can exist by name only, without an account.
- Food notes and one emergency contact are stored. Medical details are not.
- The AI planner suggests a tour from the catalogue only. It never changes the tour without the organiser's OK, and gets only the answers typed into it.
- Distances are rough guesses from map positions, and the app says so.
- English first, then Sinhala and Tamil. All text is in `src/strings.ts`.
- Full scope and phases: ROADMAP.md

## Brand Commitments
The Cobalt design: a cobalt header, white cards and 3D travel objects, with real photos for places. The name and logo shape come from the brand kit. Money and attendance screens stay plain and readable. The visual rules are in DESIGN.md.

## Evidence on Hand
- Room prices and fuel prices in the app are samples, and are labelled that way.
- No real group has used the app yet, so there are no ratings, reviews or user numbers to quote.
- Photo credits are in `assets/places/CREDITS.md` and on the About page.

## Product Principles
1. Money must be easy to check and impossible to misread.
2. A member should see what they owe and what is next within seconds.
3. Say when a figure is a sample or a guess.
4. Tools work without making a trip first.
