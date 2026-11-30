# Guanabana — design direction

## v3 (current, 26 Nov): the poster site

The client rejected two heroes and supplied Pinterest references: letterpress gig posters (Jamaica 59, Cumbia, Fania), the Vacation "Island Invitational" print, a two-tone banana-plantation illustration, a Cartagena travel decal, monstera on orange, and a papaya poster with stacked lettering. v3 follows them:

- **Every section is a printed poster** on grainy paper in one flat field: orange (hero, menu header), plum (Island Roast, groups), green (the name, gallery), ink (line-up, drinks, footer), salmon (postcards, blog), cream (find us, menu sheet).
- **Type:** Anton condensed for headlines and info (poster wood type), Yellowtail script laid over it at an angle, Gloock only for the wordmark and secondary buttons, Source Sans 3 for reading.
- **Gig-poster furniture:** a spaced "presents" line over a heavy rule, information in solid ink boxes (open tonight 17:00, 100% halal), price line-ups, ★ separators, a venue line along the bottom.
- **Imagery:** photos printed two-tone (grayscale multiplied onto the field colour) like screenprints; gallery photos in rough-cut travel-decal frames with Anton captions.
- **The fruit:** the cut guanábana halves over stacked "GUANÁ / BANA" on green, after the papaya poster.
- **Contrast per field:** ink on orange, salmon and cream; cream on green, plum and ink; orange lettering only at display size on plum and ink.
- Buttons keep the v2 roles; on orange the primary books in ink (`b-seed--ink`).

---

## v2 (superseded)

v1 was rejected as "too AI generated". It used the palette the way every generated food site does: a cream page, an eyebrow, a big serif headline, a paragraph and two buttons, then three equal cards, then the same again. The research (Awwwards food & drink winners, the designer sources Pinterest boards point to, and 2025–26 writing on AI tells) says the fix is in *how* the brand is used, not in changing it.

## What the research says (short)

| Winners do | v1 did (AI tell) |
| --- | --- |
| One dominant colour field per page or section (Cantina del Sol oxblood, Los Tontos bottle green) | Cream wallpaper on every section |
| Wordmark set huge, cropped by the viewport, with images over it (Cantina del Sol, Da Maria, Burrito Madre) | Wordmark small in the header |
| Menus as typographic lists with a voice (Los Tontos), printed-menu sheets (Da Maria) | Card grids |
| Live "open tonight" in the header, today's hours highlighted (TÒPAS, Los Tontos) | Status buried in the hero |
| Booking always reachable: nav pill or persistent widget (Ballena, Los Tontos) | Two hero buttons |
| Shaped section edges: scallops, torn edges (TÒPAS) | Straight bands |
| Stamps and stickers with a job (Super Peach, TMG) | Eyebrow labels above every heading |
| Copy in the venue's own voice; jokes in loader, 404, cookie bar | "Discover our menu" |
| Footer as a finale: giant wordmark, big phone number | Thin footer |

## Concepts

| | A. The fruit (name) | B. The fascia (place) | C. The smoker (process) |
| --- | --- | --- | --- |
| Idea | The site is a guanábana cut open: spiny green skin outside, soft cream flesh inside, glossy black seeds marking the way | The site is the painted shopfront and specials board on Kentish Town Road | The site follows the oak smoke of the Island Roast, from fire to plate |
| Anchor | The restaurant is named after the fruit | A neighbourhood restaurant on a London high road since 2007 | The oak-smoked jerk is the signature |
| Signature | The green skin splits open along a seam to reveal the flesh and the food | Headlines are sign-painted on with drop shadows | Smoke drifts over every photo |
| O / F / Fe / Portability | 5 / 4 / 4 / **1** | 4 / 4 / 5 / 3 | 3 / 4 / 2 / 4 |

**Pick A, the fruit.** No other restaurant can use it, it is buildable with clip-paths and SVG, and it gives rules for every part of the site. From B we take the sign-painted Lilita One stamps for prices and the specials board; from C, real oak-smoke photography on the Island Roast.

## Concept card

```
Idea:        Guanabana is a guanábana cut open: spiny green skin outside, soft cream flesh within, black seeds showing the way.
Metaphor:    The fruit. Skin = frame and navigation. Flesh = the content you read. Seeds = markers.
Signature:   The hero is closed green skin with the wordmark; it splits down a seam and opens to the food.
Emotion:     Bold, fresh, a bit cheeky. A neighbourhood place that has been doing this since 2007.
Motion verb: split and open (clip-path from a seam, ease-out, never bounce)
Screenshot:  The split green skin, "GUANABANA" cut through the middle, a plate of jerk chicken in the gap.
```

## System

**Colour, by job (one rule each)**

| Role | Hex | Job |
| --- | --- | --- |
| skin | `#4e6334` leaf | The dominant field: hero, nav, footer, every frame. Never a small accent |
| spine | `#777f5d` sage | The spiny edge and fibres on skin |
| flesh | `#faebcc` cream | Only *inside* the fruit: reading sheets that sit within skin, never a full-page wallpaper |
| seed | `#1f1a18` near-black | Text on flesh, the seed markers, the menu's ink |
| plum | `#673248` | The evening: Island Roast and Christmas chapters |
| action | `#e27227` orange | Book and order only. Never a background block |
| sticker | `#e59170` salmon | Stamps, stickers, Christmas |

**Type**
- Display: Gloock, used huge (wordmark to 22vw), cropped by edges, sentence case, tracking −0.02em. Never one italic word as the only idea.
- Poster: Lilita One for stamps, prices and the specials board; painted drop shadow in seed only on stamps.
- Text: Source Sans 3, 17–19px, 1.5 leading. Small UI 13–14px.
- Mixing in one line is allowed: a light Source Sans lead-in, then a Gloock payoff.

**Shapes**
- The spine edge: a row of soft curved hooks (the fruit's spines) on the edge of every skin field. It replaces straight section joins.
- Seeds: glossy black teardrops. Used for the current-page marker, menu numbering, today's hours, list bullets. Nothing else is a dot.
- Radius: 0 everywhere, except flesh sheets whose corners curve like the cut fruit (one large radius, 40px, only on the inside corner facing the seam).

**Layout**
- 12 columns, gutter 24px, margin 40px (20px phone). Hang text from columns 2, 6 and 9.
- No section repeats the previous section's layout family. No eyebrow above headings. No card grids for food.
- Booking lives in the nav as a pill (orange) on every page; "Open tonight from 17:00" sits beside it.

**Motion**
- One signature: the seam split on load and on page transitions.
- Hovers: the inner text slides up out of a clipped line and is replaced (like a seed dropping). Book pill: the orange floods from the seam.
- Idle: the hero leaves sway ±2°, nothing else moves.
- Reduced motion: the skin starts open, no split.

**Voice**
- Short, local, a little cheeky. London English with the Caribbean and Latin names the food actually has.
- Loader/404/cookie lines with personality, never patois put on for effect.

## Hero (revised 26 Nov after client feedback)

The oval "cut fruit" frame read as a cameo and was dropped. The hero is now the wordmark at full width on the green skin, with the skin torn open along a spine seam onto a full-bleed photo of oak-smoked beef. A cream flesh card sits on the seam with one sentence and the two buttons; one 100% halal stamp; the Christmas stamp turns on the photo in season.

## Buttons (after Codrops, Cantina del Sol, Bar Topas, Ballena, Da Maria, Tigermilk, Los Tontos)

| Role | Name | Look | Hover / press |
| --- | --- | --- | --- |
| Primary booking, once per view | Seed | Orange fruit-segment pill (radius 999/999/999/26), 2px ink edge, hard 5px ink shadow, Lilita uppercase, a seed instead of an arrow | Label rolls up to a copy, seed slides; press sinks 5px and the shadow collapses |
| Secondary | Flesh | Pill ring drawn inside the edge, Gloock 20px | Fill rises from the bottom, text inverts, label rolls |
| Nav booking | Pod | Cream pill holding "Open tonight till 21:30" with a pulsing seed dot and an orange Book chip | Green skin slides over the chip |
| Special CTA, once per page | Stamp | Spiky orange disc, cream centre, ring of words turning every 24s, set at −6° | Turns to 4°, spin speeds to 8s; press scales to .94 |
| Text links | Seed link | Underline drawn at rest, ending in a seed | Underline wipes away, seed points on |

All: 44px minimum, 3px focus ring (plum on cream, cream on green), no motion under reduced motion. No filled-box-beside-outline-box pairs anywhere.

## Page plan

1. **Home**: split-skin hero (wordmark, open-tonight, book pill) → Island Roast poster in plum (photo, prices set big, stamp) → the specials board (a typographic menu list with cheeky subtitles) → "Since 2007" story in flesh with drawn-vs-real pair → gallery wall (uneven) → visit split (sticky info + map-ish block) → footer finale (giant wordmark, phone at 48px).
2. **Menu**: a printed sheet in flesh inside a skin frame; sticky course nav as seeds; prices in Lilita One.
3. **Visit**: split screen, sticky info panel (Tigermilk pattern) with today highlighted.
4. **Blog**, **Gallery**, **Christmas**: each one layout family, built from the same parts.
