---
name: Studio Nay Pereira – Nails Designer
description: A nail studio's invitation suite on wine satin, where the RSVP card books on WhatsApp.
colors:
  satin-wine: "#14060a"
  brand-wine: "#5e1526"
  brand-wine-hi: "#73192f"
  cotton-cream: "#f6eee2"
  print-white: "#fbf6ee"
  ink: "#2a0f15"
  ink-soft: "#6b4a4e"
  chip-line: "#9a7466"
  gold-foil: "#b48c4c"
  gold-leaf: "#d9b979"
  on-wine: "#f4e8dd"
  on-wine-soft: "#d3bab0"
typography:
  display:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "min(clamp(2.15rem, 10vw, 4.4rem), 21cqi)"
    fontWeight: 300
    lineHeight: 0.98
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "min(clamp(2rem, 7.4vw, 3.3rem), 16.5cqi)"
    fontWeight: 300
    lineHeight: 0.95
    letterSpacing: "0.08em"
  script:
    fontFamily: "Ballet, Snell Roundhand, Segoe Script, cursive"
    fontSize: "0.98em"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0em"
  script-display:
    fontFamily: "Ballet, Snell Roundhand, Segoe Script, cursive"
    fontSize: "clamp(3.4rem, 13vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0em"
  title:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "min(1.375rem, 11cqi)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0.06em"
  quote:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  caption:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "Jost, Futura, Avenir Next, Century Gothic, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body-sm:
    fontFamily: "Jost, Futura, Avenir Next, Century Gothic, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  small:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, Georgia, serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "0em"
  label:
    fontFamily: "Jost, Futura, Avenir Next, Century Gothic, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.22em"
  button:
    fontFamily: "Jost, Futura, Avenir Next, Century Gothic, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.16em"
rounded:
  hairline: "2px"
  paper: "3px"
  pill: "999px"
  round: "50%"
spacing:
  card-inset-outer: "8px"
  card-inset-inner: "12px"
  chip-gap: "8px"
  gutter: "clamp(16px, 4.5vw, 48px)"
  section: "clamp(56px, 9vw, 112px)"
  bar: "60px"
components:
  button-wine:
    backgroundColor: "{colors.brand-wine}"
    textColor: "{colors.cotton-cream}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "10px 28px"
    height: "54px"
  button-wine-hover:
    backgroundColor: "{colors.brand-wine-hi}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.brand-wine}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "10px 28px"
    height: "54px"
  chip:
    backgroundColor: "rgba(251, 246, 238, 0.38)"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "5px 16px"
    height: "42px"
  chip-selected:
    backgroundColor: "{colors.brand-wine}"
    textColor: "{colors.cotton-cream}"
    padding: "5px 10px 5px 22px"
  card:
    backgroundColor: "{colors.cotton-cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
  print:
    backgroundColor: "{colors.print-white}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.caption}"
    padding: "8px"
  icon-ring:
    backgroundColor: "transparent"
    textColor: "{colors.on-wine}"
    rounded: "{rounded.round}"
    size: "54px"
  bar-cta:
    backgroundColor: "transparent"
    textColor: "{colors.on-wine}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "44px"
---

# Design System: Studio Nay Pereira – Nails Designer

## Overview

**Creative North Star: "The Invitation Suite"**

The site is a printed wedding-style invitation suite laid on a bolt of wine satin: a cream cotton card with a double gold-foil border, a wax seal pressed on its top edge, photo prints of Nay's nails tucked beneath it at an angle, and small enclosure cards around it. Every surface is either the satin ground or a piece of stationery resting on it; nothing floats as a generic panel. The first card is an RSVP that really works: the service chips are a native radio group and the chosen service writes itself into the WhatsApp message.

Type behaves like engraved stationery: thin, high-contrast serif capitals carry the names, a formal calligraphic script signs beneath them, and widely tracked small sans capitals do the clerical work of labels and buttons. The world refuses the salon default of a full-bleed hero photo, a lone "Agende seu horário" button and a row of equal service cards, and it is meant to be recognisable with every word removed.

Motion is stationery being handled, and each piece plays once. On load the hero print settles onto the satin, the invitation rises, its script line is written in ink, the seal stamps, the card presses flat and gold foil runs once around its border while the rule draws (about 1.9 s in all, content visible from the first frame). Further down, each arrival plays a single time as it is reached: prints are dealt, Nay's signature is written, the closing seal stamps and "Até breve" is written. The satin is alive under the scroll: its folds slide and ripple, the cloth rises a little slower than the page and its light sways, and about half a second after the scroll stops it lies still again; at the top of the page it is the very photograph of the cloth, and a page opened further down keeps the photograph until the visitor's first scroll brings the cloth to life. Small acts answer touch: a chip gives, the composed message inks in, the seal presses on submit. Nothing loops, bounces or moves on its own; with reduced motion the satin stays still and everything else becomes a fade or an instant change of state.

**Key Characteristics:**
- Two materials only: wine satin (ground) and cream cotton stock (cards), plus white photo prints.
- Gold appears as foil: hairlines, rules, stars and rings, never as a fill.
- Serif capitals + script companion for every title.
- Pills for anything tappable; circles for icons; paper keeps a near-square corner.
- Motion is one-shot and physical (settle, press, stamp, write, deal); the satin is the one thing that answers the scroll continuously, and it comes to rest when the scroll does. Reduced motion keeps the fades and drops everything that travels, turns or scales, the living satin included.

## Colors

A two-material palette: near-black wine satin under cream cotton stock, with brand wine as the only saturated action color and gold reserved for foil details.

### Primary
- **Brand Wine** (#5e1526): every booking action (wine pill buttons, selected chip, links and "Reservar" ctas on paper) and the script half of titles on cream. Hover deepens to **Brand Wine Hi** (#73192f).

### Neutral
- **Satin Wine** (#14060a): page ground under the satin raster (`cetim.webp`, `cetim-retrato.webp` in portrait), solid header, theme color. Over it, `assets/js/cetim.js` redraws the same cloth in WebGL from the recipe that made the images (the same pixels at the top of the page) and moves it with the scroll, holding its highlights under small light text below the luminance that text needs for 4.5:1. Without WebGL, or if the context is lost, two relit copies of the cloth (`cetim-luz.webp`, `cetim-retrato-luz.webp`) crossfade over the image as the page scrolls instead.
- **Cotton Cream** (#f6eee2): card stock, always with the `papel.webp` grain tile; also button text on wine.
- **Print White** (#fbf6ee): the border of photo prints, a touch whiter than the card stock so prints read as a different paper.
- **Ink** (#2a0f15) and **Ink Soft** (#6b4a4e): text on paper; soft for ledes, captions, legends and notes.
- **Chip Line** (#9a7466): the resting chip outline on paper.
- **On Wine** (#f4e8dd) and **On Wine Soft** (#d3bab0): text on the satin ground.

### Tertiary
- **Gold Foil** (#b48c4c): card hairlines, ornamental rules on paper, stars, ink-variant icon rings.
- **Gold Leaf** (#d9b979): the brighter gold used on the satin: script on wine, rules in section heads, icon colour in header and footer, focus outline, text selection. Its 55% mix is the `--ring` stroke for rings and floating buttons.

### Named Rules
**The Foil Rule.** Gold is a line, never a surface: hairlines, rules, stars, rings and outlines only. If gold fills an area larger than an icon, it is wrong.

**The One Action Color Rule.** Brand Wine marks booking and nothing decorative competes with it on paper; the script half of a title is the only non-action use.

## Typography

**Display Font:** Noto Serif Display (Didot, Bodoni 72, Georgia), self-hosted variable roman and italic. Thin (300) high-contrast capitals for names; italic for captions, quotes and the live RSVP message.
**Script Font:** Ballet 400 (Snell Roundhand, Segoe Script), the calligraphic signature beneath titles, the closing "Até breve" and Nay's signature.
**Body/Label Font:** Jost variable (Futura, Avenir Next, Century Gothic), geometric sans for reading text and tracked small capitals.

### Hierarchy
- **Display** (300, min(clamp(2.15rem, 10vw, 4.4rem), 21cqi), 0.98, 0.04em, uppercase): the studio name on the invitation only, preceded by "Studio" in widely spaced 300 capitals (0.62em tracking).
- **Headline** (300, min(clamp(2rem, 7.4vw, 3.3rem), 16.5cqi), 0.95, 0.08em, uppercase, centred, balanced): section titles ("Cardápio", "Álbum", "Livro", "Detalhes"); `--sm` variant at min(clamp(1.8rem, 5vw, 2.5rem), 16.5cqi).
- **Script** (Ballet 400, 0.98em of its title, 1.1, offset 1.1em right): the companion line inside every title ("de serviços", "de trabalhos", "de recados", "da visita"); larger on the invitation ("Nails Designer") and at the close (clamp(3.4rem, 13vw, 6rem)).
- **Title** (400, min(1.375rem, 11cqi), 1.15, 0.06em, uppercase): menu item names; reviewer names reuse the same voice at 1.0625rem in Brand Wine.
- **Quote** (italic 400, 1.3125rem, 1.45): guest-book review text.
- **Caption** (italic 400, 0.9375rem, 1.35; 1rem under the desktop hero and menu prints): print captions.
- **Small** (italic 400, 0.875rem, 1.35): album print captions; the compact chips under 23.75em use the same size in Jost.
- **Body** (Jost 400, 1.0625rem, 1.6): reading text, measures capped between 30ch and 52ch.
- **Body Small** (Jost 400, 1rem, 1.5): the menu note and each menu item's description.
- **Label** (Jost 500, 0.6875–0.75rem, 0.18–0.26em, uppercase): form legend, fact terms, review source, brand lockup, nav.
- **Button** (Jost 500, 0.8125rem, 0.16em, uppercase; 0.12em under 26.1875em).

### Named Rules
**The Signature Rule.** Every title is a pair: thin serif capitals, then the script line in Brand Wine on paper or Gold Leaf on satin. A title without its script companion, or a script line standing alone as a heading, breaks the suite (the closing "Até breve" is the one signed sign-off).

**The Card-Width Rule.** Display and headline sizes are capped in `cqi` against their card, so a name never outgrows the paper it is printed on.

## Layout

Phone first, single column, centred. The page gutter is clamp(16px, 4.5vw, 48px); sections share one top rhythm of clamp(56px, 9vw, 112px). The header bar is 60px (72px at 64em and up) and turns solid only after the first viewport leaves.

Breakpoints are in em so enlarged default text reflows: 21.25em (header cta collapses to its icon), 23.75em (tighter chips), 26.1875em (tighter buttons, arrows dropped), 37.5em, 47.5em (three-column album, two-page guest book, three facts), 64em (flat-lay desktop: 12-column suite, nav appears, quick-nav rings and dock disappear), 75em (enclosure card appears), 90em. Two height queries (max 50em on phones, max 53.75em on desktop) compress the invitation so the booking button stays above the fold.

On desktop the first viewport is a flat-lay: the hero print overlaps the invitation's left edge on a 12-column grid, rotated −4.5°, and at 75em a small Detalhes enclosure leans in at +3.5°. The services section repeats the construction (print under the menu card). The album is a CSS multi-column masonry of prints (2, 3, then 4 columns).

## Elevation & Depth

Depth is physical: stationery resting on cloth. Cards and prints cast long, soft, downward shadows onto the satin; nothing on paper is raised further.

### Shadow Vocabulary
- **Card shadow** (`0 1px 2px rgb(0 0 0 / .35), 0 26px 50px -20px rgb(0 0 0 / .75)`): every cream card.
- **Print shadow** (`0 1px 1px rgb(0 0 0 / .3), 0 16px 30px -14px rgb(0 0 0 / .8)`): photo prints; lifts to `0 26px 40px -16px` on hover while the print straightens.
- **Wine button** (`0 1px 0 rgb(255 255 255 / .12) inset, 0 14px 24px -14px rgb(40 4 12 / .95)`): the slight sheen of a lacquered pill.
- **Seal drop** (`drop-shadow(0 4px 5px rgb(0 0 0 / .45))`): the wax seal raster.
- **Air shadow** (`0 2px 4px rgb(0 0 0 / .17), 0 46px 58px -24px rgb(0 0 0 / .52)`): paper held above the cloth. It is only ever the first frame of an arrival (settle, land), so a print is seen coming down onto the satin.
- **Press shadow** (`0 1px 1px rgb(0 0 0 / .4), 0 12px 22px -14px rgb(0 0 0 / .8)`): the invitation pressed flat. It is only ever the middle frame of the card's press.

### Named Rules
**The Resting Paper Rule.** Shadows only fall downward from objects lying on the satin; no glows, no hard offsets, no shadows inside a card.

## Shapes

Paper is nearly square (3px radius, 2px on the inner hairlines). Every card carries a double gold border drawn by pseudo-elements: a solid Gold Foil line inset 8px and a 38% Gold Foil line inset 12px. Interactive controls are full pills (999px); icons sit in 54px thin-line circles; the portrait of Nay is a circle framed by a gold line, a satin gap and a faint outer ring. Photo prints have white borders (8px; 6px top and sides in the album, 12px on desktop hero prints) and fixed tilts (−1.4°, 1.1°, 0.6°, −0.8° repeating in the album). The ornamental rule (a 160×12 line with a diamond) separates title from content inside every card.

## Components

### Buttons
Lacquered wine pills that always lead to WhatsApp or the map.
- **Wine** (Brand Wine fill, Cotton Cream label, min-height 54px, padding 10px 28px, WhatsApp icon left, arrow right): hover to Brand Wine Hi with the arrow sliding 4px; active presses 1px down. When floating on the satin (closing section, dock) it gains a `--ring` gold hairline that brightens to Gold Leaf on hover.
- **Line** (transparent, 1px Brand Wine border and label): the secondary "Como chegar"; hover tints 7% wine.
- Focus: 2px outline, Brand Wine on paper, Gold Leaf on satin, 3px offset.

### Chips (RSVP)
A native radio group in a fieldset under the tracked-caps legend "Escolha o serviço". Resting: 42px pill (38px under 23.75em), Chip Line border, 38% Print White wash, Jost 0.9375rem (0.875rem under 23.75em); the native input shows through 3px above and below, so the touch target is 48px (44px compact) while rows keep their 8px (6px) gap. Hover: border to Brand Wine; under the finger the chip gives (scale .96). Selected: fills Brand Wine with cream text; the check sits inside the label's own padding and the label slides over it (16 + 16 becomes 22 + 10), so the chip's outer size never changes and no row re-wraps. Choosing one rewrites the italic message line ("Olá, Nay! Vim pelo site e quero agendar: …") with the service inked in from the left, and updates every booking link on the page.

### Cards
Cotton Cream with paper grain, 3px corners, card shadow, double gold hairline, and `container-type: inline-size`. Used for the invitation, the Cardápio menu, the two-page guest book (a gutter fold shading appears at 47.5em) and the Detalhes card.

### Photo prints
White-bordered photos with an italic serif caption, rotated, with the print shadow. The hero print hides its caption on phones.

### Icon rings
54px circles, 1px `--ring` stroke over a 45% satin wash, 22px icons at 1.3 stroke. On paper (`--ink`) the stroke is Gold Foil and the icon Brand Wine. Hover fills 70% Brand Wine and brightens the stroke.

### Navigation
Header bar: seal + tracked two-line brand lockup, a gold-ringed pill cta "Agendar" with the WhatsApp icon (44px; icon only under 21.25em), and from 64em a tracked-caps nav whose Gold Leaf underline draws in from the left. On phones, a row of icon-ring shortcuts sits under the invitation.

### Signature: the wax seal and the reservation dock
The seal (`selo-320`) is pressed at the invitation's top edge (68px, 84px at 64em) and closes the page at 92px. It stamps on arrival, and on submit it presses once more (scale 1, 1.16, .93, 1 over 520 ms; an opacity pulse under reduced motion) as the WhatsApp tab opens. The dock is a fixed wine pill, max 26rem wide, shown only on phones and tablets below 64em, only after the RSVP has scrolled past and while no other booking button is on screen.

## Do's and Don'ts

### Do:
- **Do** put every piece of content on either the satin ground or a cream card with the double gold hairline (8px solid Gold Foil, 12px at 38%).
- **Do** pair every title's serif capitals with its script line (Brand Wine on paper, Gold Leaf on satin).
- **Do** route every action to WhatsApp with the service already named in the message, styled as a wine pill (54px) or a tracked-caps "Reservar" link.
- **Do** keep icons as thin-line SVGs (1.3–1.5 stroke) inside 54px rings or inline at 1.15em.
- **Do** tilt prints by small fixed angles (under 5° at rest) and let them straighten on hover only where hover exists. An arrival may toss a print further (about 6° at the start of its deal) as long as it lands on the rest tilt.
- **Do** play every arrival once, hold it back only below the fold so nothing on screen blinks out, and give any new motion a reduced-motion alternative that fades or switches instead of travelling, turning or scaling.

### Don't:
- **Don't** fill areas with gold; it is foil (lines, rules, stars, rings) only.
- **Don't** use a full-bleed hero photo, a lone "Agende seu horário" button or a row of equal service cards.
- **Don't** add rounded-rectangle buttons or chips; tappable controls are pills (999px), paper is 3px.
- **Don't** add hard offset shadows, glows or shadows inside cards; shadows fall softly downward onto the satin.
- **Don't** loop, bounce or auto-play anything; arrivals play once, state changes answer a touch, and only the satin follows the scroll, coming to rest with it. Nothing else drifts or parallaxes.
- **Don't** show the dock at 64em and up, or wider than 26rem.
