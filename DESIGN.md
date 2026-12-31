---
name: TravelAI
description: A cobalt, card-based trip organiser with 3D travel objects, for groups in Sri Lanka
colors:
  cobalt: "#2852E5"
  navy: "#0F2047"
  page: "#EFF3FE"
  card: "#FFFFFF"
  ink: "#0F2047"
  ink-soft: "#526487"
  track: "#DCE6FF"
  on-dark: "#FFFFFF"
  on-dark-soft: "#D3DDFB"
  good: "#13724F"
  warn: "#AC302D"
typography:
  hero: { fontFamily: "Inter", fontWeight: 700, fontSize: "46px", lineHeight: "52px", letterSpacing: "-1.5px" }
  screen: { fontFamily: "Inter", fontWeight: 700, fontSize: "29px", lineHeight: "35px", letterSpacing: "-0.7px" }
  title: { fontFamily: "Inter", fontWeight: 600, fontSize: "19px", lineHeight: "25px", letterSpacing: "-0.3px" }
  label: { fontFamily: "Inter", fontWeight: 600, fontSize: "16px", lineHeight: "22px" }
  body: { fontFamily: "Inter", fontWeight: 400, fontSize: "15px", lineHeight: "23px" }
  small: { fontFamily: "Inter", fontWeight: 400, fontSize: "14px", lineHeight: "19px" }
  value: { fontFamily: "Inter", fontWeight: 600, fontSize: "14px", lineHeight: "20px" }
  money: { fontFamily: "Inter", fontWeight: 700, fontSize: "31px", lineHeight: "39px", letterSpacing: "-0.8px" }
rounded:
  row: "17px"
  card: "18px"
  button: "26px"
  sheet: "30px"
spacing:
  xs: "4px"
  s: "8px"
  m: "12px"
  l: "18px"
  xl: "24px"
  xxl: "32px"
components:
  button-main: { backgroundColor: "{colors.cobalt}", textColor: "{colors.on-dark}", typography: "{typography.label}", rounded: "{rounded.button}", height: "52px" }
  button-white: { backgroundColor: "{colors.card}", textColor: "{colors.cobalt}", typography: "{typography.label}", rounded: "{rounded.button}", height: "52px" }
  segment: { backgroundColor: "{colors.card}", textColor: "{colors.ink}", rounded: "24px", height: "48px" }
  segment-selected: { backgroundColor: "{colors.navy}", textColor: "{colors.on-dark}", rounded: "24px", height: "48px" }
  field: { backgroundColor: "{colors.card}", textColor: "{colors.ink}", rounded: "{rounded.row}", height: "52px" }
  row: { backgroundColor: "{colors.card}", rounded: "{rounded.row}", height: "58px" }
  card: { backgroundColor: "{colors.card}", rounded: "{rounded.card}", padding: "18px" }
  panel: { backgroundColor: "{colors.navy}", textColor: "{colors.on-dark}", typography: "{typography.money}", rounded: "{rounded.card}" }
  tab-bar: { backgroundColor: "{colors.navy}", textColor: "{colors.on-dark}", height: "66px" }
---

# Design System: TravelAI

This is the Cobalt design, taken from the prototype supplied by the owner. The values live in `src/theme.ts`. If this file and the code disagree, the code is right and this file needs an update.

## Overview

Every page has the same frame: a cobalt header with the title and one 3D object, a pale sheet with round corners below it, and white cards on the sheet. The objects bring the colour: a red petrol pump, a yellow tuk-tuk, a green wallet, a purple suitcase.

**Key characteristics:**
- Two strong colours with clear jobs: cobalt for action, navy for totals and the chosen option
- One 3D object per page header, and objects on tiles and rows
- Real, credited photos for places
- One short task per page, with its main button above the bottom bar

## Colors

- **Cobalt** (`cobalt`): the header, the main button, links and active icons.
- **Navy** (`navy`): the total panel, the selected option and the bottom bar. Nothing else.
- **Page** (`page`) and **card** (`card`): the pale sheet and the white cards, rows and fields on it.
- **Ink** and **soft ink**: text and secondary text.
- **Track** (`track`): the empty part of a progress bar.
- **Good** and **warn**: a status word, such as "Going", "Not paid" or a delete action.

**The Words First Rule.** Colour never carries a meaning alone. "Packed", "Going" and "Not paid" are always written out.

## Typography

**Font:** Inter in three weights. Each weight is its own font family in the app, so never set `fontWeight`. Amounts use equal-width digits.

- **Hero:** the trip name on Home. It gets smaller for longer names.
- **Screen:** page titles. A short subtitle goes below, never a small label above.
- **Title:** section headings. **Label:** buttons and row names.
- **Body, small, field, value:** sentences, notes, field names, and amounts or status at the end of a row.
- **Money:** the total on a navy panel.

Amounts are written `Rs 1,234`, in whole rupees.

## Layout

One column, up to 640 wide and centred on larger screens. Side padding is 18. Tiles and place cards sit two to a row, and quick tools three to a row. Touch targets are at least 48 high, except text links beside a heading.

The bottom bar and the main button have their own space below the page, so nothing scrolls behind them. The bar hides while typing.

## Elevation & Depth

Flat, with no shadows on cards. The cobalt top and the pale sheet are two layers: the top stays still, and the sheet slides over it as the page scrolls. Depth also comes from the light and shadow inside the 3D objects. The side menu blurs the page behind it.

## Components

All shared parts are in `src/ui.tsx`. Use them before making a new one.

- **Screen** (`src/menu.tsx`): the whole frame. It takes `title`, `subtitle`, `object` and `action` (the main button above the bar).
- **Button:** `main`, `white` or `danger`. One main button per page. **Soft** is the pale button used on white cards.
- **Row:** an object, icon or initials, a name, a detail, and a value or arrow. **Tile:** a larger object with a name below it.
- **Panel:** a navy box with one total that rolls to its new value.
- **Segments** and **Pill:** choices. The chosen one is navy.
- **Field:** a label above and a white box. Errors turn the border red and say what is wrong in words.
- **Confirm:** a delete action that asks first.

### Navigation
- **Header:** one round button at the top left, menu on main pages and Back on the others. The title is below it. The logo and initials are on Home only.
- **Bottom bar:** fixed and edge to edge, never floating. It holds Home, Explore, New trip, Trips and Tools. Inside a trip: Tour, People, Money, Packing and More.
- **Side menu:** the main pages, the open trip's pages, Settings and About.

### Pictures
- **3D objects** are in `assets/objects` and listed in `src/objects.tsx`. They are fuzzy felt characters supplied by the owner. The Ella, Sigiriya and Galle scenes stay realistic, because they show real places. The dagoba has no face and stands only for Buddhist places.
- **Place photos** are real and credited on the About page. All 37 have one. A new place without a photo shows an object, never a scene of a different place.

### Motion
Pages slide in, tabs shift, rows rise a little as they arrive, objects drift in and stand on the sheet, and totals roll. On Preview route a van drives the day's stops along real roads, drawing the line behind it. Everything stops when the phone asks for reduced motion.

## Do's and Don'ts

### Do:
- **Do** give each page one object that fits its subject, standing on the pale sheet. A place page has its photo instead.
- **Do** split a long form into its own page.
- **Do** keep money figures on a plain navy panel or white row, with nothing behind them.
- **Do** say when a price or distance is a sample or an estimate.

### Don't:
- **Don't** use navy for decoration.
- **Don't** put two main buttons on one page.
- **Don't** put a face on anything sacred.
- **Don't** show a made-up scene as if it were a photo.
- **Don't** use emoji as icons.
