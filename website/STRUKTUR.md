# Website: structure and rules

**As of:** 3.11.2026, live at https://tieout.at (and https://tieout-at.pages.dev). How to run, build and deploy: [`README.md`](README.md). This file holds the rules every change to the website follows.

## 1. Goal

In a few seconds the page says what tieout does: **Schlussrechnungen, die nichts liegen lassen**, built on the digital twin of the business. The call to action is **„Demo buchen“**. No prices, no packages, no offers. The page names no target group (decided by Maxi D. on 13.11.2026, the target group is still open).

## 2. Page

One page per language, sections in this order:

| # | Section | Content | Component |
|---|---|---|---|
| | Hero | headline, short explanation and two actions | `sections/Hero.tsx` |
| 02 | Problem | emails, on-site agreements and extra work drop out of the invoice in an animated example | `problem/InvoiceGap.tsx` |
| | Workflow | three animated views show a WhatsApp report, its record in tieout and the invoice line | `sections/Workflow.tsx` |
| 03 | Lösung | the supplied 3D house beside its digital twin, with unbilled work highlighted | `sections/HouseComparison.tsx` |
| 04 | Produktvideo (Video) | the launch film, 16:9 on laptops, 4:5 on phones | `sections/Video.tsx` |
| 05 | Über uns (Team) | five founders with role, one university and two stations as logos, LinkedIn; five columns, three below 960 px, two below 600 px | `sections/Team.tsx` |
| 06 | Demo | two ways side by side: the booking in Calendly (loaded when the visitor comes near the section) and a short request (three questions answered by click, then the email address) | `sections/Contact.tsx` |
| | Footer | Impressum, Datenschutz, LinkedIn | `Footer.tsx` |

Site map: `/`, `/en/`, `/impressum/`, `/datenschutz/` and their English pages under `/en/`.

The three steps of section 03 (`messages/de.json`, key `solution`) are also the structure of the app.

## 3. Design

| Element | Rule |
|---|---|
| Colours | paper `#F4F6F9`, ink `#0A1020`, ultramarine `#1D3BFF`; lines only: grid `#D5DCE6`, fine grid `#E8ECF2` |
| Type | Inter Tight (headlines 600, text 400); IBM Plex Mono for numbers, dimensions and labels |
| Background | White, with a blueprint grid in the solution section, paper in problem and demo, and a dark film section |
| Navigation | Sticky header with section links, language switch and demo button |
| Buttons | primary ultramarine with white text, secondary outline in ink; slightly rounded corners |
| Motion | calm: lines draw themselves, nothing bounces; `prefers-reduced-motion` turns animations off |
| Phones | the laptop layout of the flow is scaled down (`ui/Fit.tsx`); no horizontal scrolling at 390 px |

Logo and brand files: [`../brand/README.md`](../brand/README.md).

## 4. Language and content

- German at `/`, English at `/en/`; the switch `DE | EN` keeps the section.
- All copy in `messages/de.json` and `messages/en.json`, never in the code. The type `Messages` is derived from `de.json`, so both files have the same keys.
- Form of address „Sie“. Never the word „Claim“. No invented figures; statements about the market only with a source.
- The website tells its own example (project Wien 21, electrical, 5.546 € open), independent of the app's sample company; decided on 23.10.2026.
- No sample-data labels on the website (decided by Maxi D. on 3.11.2026). All amounts are invented.
- Team texts come from each founder; photos from LinkedIn with their consent (Jack Northwood and Constantin Dieringer agreed on 12.11.2026).

## 5. Placeholders

Anything unknown is written as `[[PLATZHALTER: …]]` (German) or `[[PLACEHOLDER: …]]` (English), never invented; `ui/Ph.tsx` marks them visibly. `npm run check:platzhalter` lists them.

Open on purpose: the Impressum and Datenschutz details (no company is registered yet), the form backend of the request in section 06. The page is reachable by link and sets `noindex` while these are open.

## 6. Technology

- Next.js 16 (App Router, static export to `out/`), TypeScript, one CSS file with the tokens (`app/globals.css`), no Tailwind, no dependency on the product code.
- Route groups `(de)` and `(en)`; texts without an i18n library (`lib/i18n.ts`).
- Animations in CSS and SVG with IntersectionObserver.
- Hosting on Cloudflare Pages, project `tieout-at` (`README.md`, section Hosting). Photos are from Unsplash (`public/hero/QUELLEN.md`), the films are in `public/film/`.
