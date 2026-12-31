---
name: TravelAI
description: A colourful, hand-drawn trip organiser for groups in Sri Lanka
colors:
  page: "#FFFFFF"
  fill: "#F4F2F9"
  line: "#E9E5F2"
  ink: "#1D1538"
  ink-soft: "#5C5575"
  night: "#1A1333"
  on-dark: "#FFFFFF"
  on-dark-soft: "#C9C1E4"
  violet: "#6C39D3"
  action: "#CF4510"
  flame: "#FF7A2F"
  good: "#23733A"
  warn: "#A8321C"
  sky-bg: "#DAEFFB"
  sky-mid: "#79C8F0"
  sky-deep: "#0D5F90"
  leaf-bg: "#DDF4DA"
  leaf-mid: "#7FD18B"
  leaf-deep: "#23733A"
  lilac-bg: "#E9E1FF"
  lilac-mid: "#B79BF5"
  lilac-deep: "#5B2BBF"
  sun-bg: "#FFEDB3"
  sun-mid: "#FFC93C"
  sun-deep: "#7D5000"
  coral-bg: "#FFE1DA"
  coral-mid: "#FF8F78"
  coral-deep: "#A8321C"
typography:
  hero: { fontFamily: "Nunito", fontWeight: 900, fontSize: "31px", lineHeight: "37px", letterSpacing: "-0.5px" }
  headline: { fontFamily: "Nunito", fontWeight: 900, fontSize: "25px", lineHeight: "31px", letterSpacing: "-0.3px" }
  title: { fontFamily: "Nunito", fontWeight: 900, fontSize: "20px", lineHeight: "26px" }
  label: { fontFamily: "Nunito", fontWeight: 800, fontSize: "16px", lineHeight: "22px" }
  body: { fontFamily: "Nunito", fontWeight: 600, fontSize: "16px", lineHeight: "23px" }
  small: { fontFamily: "Nunito", fontWeight: 600, fontSize: "14px", lineHeight: "19px" }
  money: { fontFamily: "Nunito", fontWeight: 900, fontSize: "17px", lineHeight: "23px" }
rounded:
  field: "18px"
  row: "22px"
  card: "26px"
  sheet: "34px"
spacing:
  xs: "4px"
  s: "8px"
  m: "12px"
  l: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-main: { backgroundColor: "{colors.action}", textColor: "{colors.on-dark}", typography: "{typography.label}", rounded: "{rounded.card}", padding: "8px 20px", height: "52px" }
  button-soft: { backgroundColor: "{colors.fill}", textColor: "{colors.ink}", typography: "{typography.label}", rounded: "{rounded.card}", padding: "8px 20px", height: "52px" }
  chip: { backgroundColor: "{colors.fill}", textColor: "{colors.ink}", rounded: "24px", padding: "0 16px", height: "48px" }
  chip-selected: { backgroundColor: "{colors.night}", textColor: "{colors.on-dark}", rounded: "24px", padding: "0 16px", height: "48px" }
  field: { backgroundColor: "{colors.fill}", textColor: "{colors.ink}", rounded: "{rounded.field}", padding: "0 14px", height: "56px" }
  row: { backgroundColor: "{colors.fill}", rounded: "{rounded.row}", padding: "8px 12px", height: "68px" }
  card: { backgroundColor: "{colors.page}", rounded: "{rounded.card}", padding: "16px" }
  tab-bar: { backgroundColor: "{colors.night}", textColor: "{colors.on-dark-soft}", rounded: "36px", height: "72px" }
---

# Design System: TravelAI

The values live in `src/theme.ts`. If this file and the code disagree, the code is right and this file needs an update.

## Overview

**Creative North Star: "A picture book of the island"**

Every page opens on a coloured band with a drawn character, and a white sheet with round corners rises over it. Places are small islands that burst out of the top of their cards. The scenes are Sri Lankan: the Nine Arches train, tea hills, a white dagoba, the Sigiriya rock, a fort lighthouse, surf, elephants.

The app is cheerful, but it handles other people's money. Drawings carry the mood, while figures sit on plain surfaces in heavy type.

**Key characteristics:**
- White pages, with a different colour for each part of the app
- Characters with faces, and an elephant guide
- One orange action on a view, and one dark floating bar
- Heavy, round Nunito lettering

## Colors

Five pastel families share the work, so no single colour takes over.

### Primary
- **Ember orange** (`action`): the one main action, the raised plus button, and the notch button on place cards.
- **Logo violet** (`violet`): the selected tab, a focused field, and text buttons.

### Tones
Each tone has three steps. `bg` fills a card or band, `mid` fills shapes and progress bars, and `deep` is for text and icons on `bg`.

| Tone | Used for |
|---|---|
| Sky | Tour, Explore, Distance, Boarding check |
| Leaf | Money, payments, Emergency |
| Lilac | Trips, People, Settings, the AI planner |
| Sun | Packing, Split a bill, Tools |
| Coral | Fuel, Notices, money still owed |

### Neutral
- **Night** (`night`): the bottom bar, selected chips, and the panels for key totals.
- **Ink** and **soft ink** (`ink`, `ink-soft`): text and secondary text.
- **Mist** (`fill`): fields, rows and chips. **Line** (`line`): the border of a plain card.

### Named Rules
**The Many Colours Rule.** Neighbouring tiles never share a tone.

**The Deep Text Rule.** Coloured text on a tone uses that tone's `deep`, never `mid`. Text contrast stays at 4.5:1 or more. `flame` is for drawings only.

## Typography

**Font:** Nunito, in three weights. Each weight is its own font family in the app, so never set `fontWeight`.

### Hierarchy
- **Hero** (900, 31/37): page titles and greetings.
- **Headline** (900, 25/31): a trip or place name on a large card.
- **Title** (900, 20/26): section headings.
- **Label** (800, 16/22): buttons, field names and row names.
- **Body** (600, 16/23): sentences.
- **Small** (600, 14/19): dates, notes and hints.
- **Money** (900, 17/23, equal-width digits): every rupee amount. The total on a dark panel is larger.

### Named Rules
**The No Kicker Rule.** No small label above a heading. A subtitle goes below it.

## Layout

One column, up to 640 wide and centred on larger screens. Page padding is 18, with 16 between blocks and 12 inside a card. Cards and tiles sit two to a row. Large place cards swipe sideways and show the edge of the next one.

Touch targets are at least 48 high. Pages leave 100 at the bottom so the floating bar never covers the last item. The bar hides while the keyboard is open.

## Elevation & Depth

Mostly flat. Depth comes from the white sheet over the band, and from drawings that break out of their cards.

### Shadow Vocabulary
- **Soft lift** (`0 8px 24px rgba(47, 31, 99, 0.10)`): round buttons and the next-trip card.
- **Bar** (`0 12px 28px rgba(26, 19, 51, 0.32)`): the floating bottom bar only.

The side menu blurs and darkens the page behind it.

## Shapes

Everything is round: 18 for fields, 22 for rows, 26 for cards, 34 for sheets, and full pills for buttons and chips. The signature shape is the arch, used for the round place scenes and the orange notch at the bottom of a place card.

## Components

### Buttons
- **Main:** orange with white text, one per view.
- **Soft:** mist, for everything else. **White:** the same button on a coloured or mist surface.
- **Text:** violet, no background, for small links.
- **States:** a slight shrink with a springy return, 65% opacity while pressed, 40% when disabled.

### Chips and segments
Mist with ink text, and night with white text when selected. The dark thumb of a segment slides to the new choice.

### Cards
A plain card is white with a 2-wide line border, so fields inside it stay visible. A toned card uses the tone's `bg` and no visible border.

### Fields
A label above, an icon inside, and mist fill. Focus turns the fill white with a violet border. Errors turn the border red and say what is wrong in words.

### Navigation
- **Bottom bar:** a floating night pill, with a violet spot that slides to the chosen tab. The main pages have a raised orange plus for a new trip. A trip has its own five tabs.
- **Side menu:** slides in from the left with the elephant guide, coloured icons, tools and trips.

### Characters and scenes
All drawn in code in `src/art.tsx`, so they stay sharp and add little to the app size. `Buddy` is an object with a face, `Guide` is the elephant, `Scene` is a place, and `Island` is the map of Sri Lanka with pins. Real photos appear on place pages, with credit.

### Motion
Pages slide in from the right, and New trip and place pages rise from the bottom. Content moves up a little as it arrives, totals roll to their new value, and the home train crosses the bridge. Every movement stops when the phone asks for reduced motion.

## Do's and Don'ts

### Do:
- **Do** give a new page its own tone and character through `Screen`.
- **Do** use the parts in `src/ui.tsx` before making a new one.
- **Do** put key totals on a night panel with nothing decorative behind the figures.
- **Do** keep content visible from the first frame. Entrances move it, but never fade it in from nothing.
- **Do** pair colour with an icon or words, such as a tick and "Paid".

### Don't:
- **Don't** let one colour fill the app.
- **Don't** place two main buttons side by side. The small notches on place cards are the exception.
- **Don't** put a mist field on a mist card.
- **Don't** use `flame` or a `mid` colour for text.
- **Don't** use emoji as icons, or glows without an offset.
