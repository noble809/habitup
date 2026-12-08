# HabitUp — Design

Source of truth: [HabitUp – App Design (Figma)](https://www.figma.com/design/TmN19u0XqCyfFQAitAsaXC)

| Figma page | Contents |
|---|---|
| 📌 Cover | File cover |
| 🎨 Design system | Colours, typography, components, motion notes |
| 🖥 Desktop screens | 01–06 at 1440 × 1024 |
| 📱 Mobile | M01–M06 at 390 wide (844 viewport, some drawn at full scroll length) |

---

## 1. Design principles

- **Playful and chunky.** A "sticker" look: thick ink outlines, hard offset shadows with no blur, candy colours and emoji icons. It's made for students and young adults.
- **Check-ins take two seconds.** Checking in is a single tap on a big circle. Nothing else on the Today screen should compete with it.
- **Celebrate progress, forgive slips.** Streaks, confetti and cheers reward progress. The grace period and gentle copy ("Needs some love") avoid shaming.
- **Show progress at a glance.** Use rings, bars, calendars and big numbers.
- **Desktop first, then mobile.** The same components are used on both. On mobile, a bottom tab bar replaces the sidebar.

---

## 2. Design tokens

All tokens exist as Figma variables in the **"HabitUp tokens"** collection, with a single mode: Light.

### 2.1 Colours

| Token | Hex | Use |
|---|---|---|
| `color/ink` | `#17132B` | Text, outlines, shadows |
| `color/ink-soft` | `#6B6585` | Secondary text, captions |
| `color/cream` | `#FFF7EC` | App background |
| `color/white` | `#FFFFFF` | Cards, inputs |
| `color/violet` | `#7B4DFF` | Primary: buttons, active nav, hero banners |
| `color/violet-soft` | `#E9E1FF` | Active tab bg, info cards |
| `color/lime` | `#C8F55A` | Success: done check-ins, "Done" calendar days, FAB |
| `color/lime-soft` | `#F1FCD3` | Background of done habit rows |
| `color/flame` | `#FF6A2B` | Streaks, fire stickers |
| `color/flame-soft` | `#FFE3D4` | Streak badge bg |
| `color/pink` | `#FF6FB5` | Friends, cheers |
| `color/pink-soft` | `#FFE0F0` | Friend requests, "needs love" |
| `color/sky` | `#4CC9FF` | Goals, progress bars, grace days |
| `color/sky-soft` | `#DDF4FF` | Grace-day fill, info boxes |
| `color/sun` | `#FFD23F` | Rewards, best streak, reminders |
| `color/line-soft` | `#E8E1D6` | Dividers, subtle borders, missed days |

**Tailwind / CSS suggestion**

```css
:root {
  --ink:#17132B; --ink-soft:#6B6585; --cream:#FFF7EC; --white:#FFFFFF;
  --violet:#7B4DFF; --violet-soft:#E9E1FF;
  --lime:#C8F55A;  --lime-soft:#F1FCD3;
  --flame:#FF6A2B; --flame-soft:#FFE3D4;
  --pink:#FF6FB5;  --pink-soft:#FFE0F0;
  --sky:#4CC9FF;   --sky-soft:#DDF4FF;
  --sun:#FFD23F;   --line-soft:#E8E1D6;
}
```

Text on violet, flame and pink fills is white. Text on lime, sun and every "soft" fill is ink.

### 2.2 Radius

| Token | Value | Use |
|---|---|---|
| `radius/sm` | 8 | Small cells |
| `radius/md` | 14 | Inputs, nav items |
| `radius/lg` | 20 | Habit rows, swatches |
| `radius/xl` | 28 | Large banners, modals, story cards |
| `radius/pill` | 999 | Buttons, chips, badges, avatars |

The cards on the screens mostly use 22–24px corners. Treat that as roughly `lg`/`xl`.

### 2.3 Spacing

A 4px scale: `space/1`=4, `2`=8, `3`=12, `4`=16, `5`=24, `6`=32, `7`=48, `8`=64.

- Desktop main padding: 48 horizontal, 40 top.
- Mobile screen padding: 16 horizontal.
- Card padding: 24 on desktop, 14–18 on mobile.
- Gap between stacked cards: 16–28.

### 2.4 Borders and shadows ("pop")

- **Outline:** 2px `ink`, inside. Use 2.5px for hero elements such as modals, the check button and stickers. Use 1.5px for small pills.
- **Pop shadows** (Figma effect styles): a solid `ink` drop shadow with no blur.

| Style | Offset | Use |
|---|---|---|
| `Pop/Small` | 2,2 | Chips, active nav, small tiles |
| `Pop/Medium` | 4,4 | Buttons, cards, habit rows |
| `Pop/Large` | 6,6 | Hero banners, modals, story cards |

```css
.pop-sm { box-shadow: 2px 2px 0 var(--ink); }
.pop-md { box-shadow: 4px 4px 0 var(--ink); }
.pop-lg { box-shadow: 6px 6px 0 var(--ink); }
.outline { border: 2px solid var(--ink); }
```

---

## 3. Typography

- **Bricolage Grotesque** for headings and big numbers.
- **DM Sans** for body text, labels and UI.

Both are on Google Fonts and can be loaded with `next/font/google`.

| Style | Font | Weight | Size / line height | Letter spacing |
|---|---|---|---|---|
| Display/2XL | Bricolage Grotesque | ExtraBold 800 | 128 / 100% | −4px |
| Display/XL | Bricolage Grotesque | ExtraBold 800 | 64 / 100% | −2px |
| Display/L | Bricolage Grotesque | ExtraBold 800 | 44 / 105% | −1.5px |
| Heading/H1 | Bricolage Grotesque | Bold 700 | 32 / 110% | −1px |
| Heading/H2 | Bricolage Grotesque | Bold 700 | 24 / 115% | −0.5px |
| Heading/H3 | Bricolage Grotesque | Bold 700 | 18 / 120% | −0.2px |
| Number/Big | Bricolage Grotesque | ExtraBold 800 | 40 / 100% | −1px |
| Body/Large | DM Sans | Regular 400 | 18 / 150% | 0 |
| Body/Medium | DM Sans | Regular 400 | 15 / 150% | 0 |
| Body/Medium Bold | DM Sans | Bold 700 | 15 / 140% | 0 |
| Label/Medium | DM Sans | SemiBold 600 | 13 / 130% | 0.2px |
| Label/Caps | DM Sans | Bold 700 | 11 / 130% | 1.2px, UPPERCASE |

On mobile, use H1 (32) for page titles where desktop uses Display/L.

**Icons:** habits use emoji. The user picks one when creating a habit, and it's stored as a string. UI glyphs (arrows, ✕, ✓, +) are simple strokes or text. The app logo is a lime rounded square with an up arrow.

---

## 4. Components

Every component lives on the 🎨 Design system page.

| Component | Variants / props | Notes |
|---|---|---|
| **Button** | `Variant`: Primary (violet / white text), Secondary (white), Lime, Ghost (no fill/border). Prop: `Label` | Pill shape, padding 14 × 24, outline + `Pop/Medium` (Ghost has neither). **Press:** the shadow goes to 0 and the button moves 4px down and right (a "squish"). |
| **Google button** | — | White pill with the Google "G" and "Continue with Google". |
| **Check button** | `State`: To do (white circle), Done (lime + ✓, `Pop/Small`) | 48 × 48, 2.5px outline. This is the main check-in target. |
| **Habit row** | `State`: To do (white), Done (lime-soft bg). Props: `Name`, `Emoji`, `Goal` | Emoji tile (52px, soft colour per habit) + name (H3) + streak badge + goal label + check button. The whole row is tappable. Desktop width 640, FILL on mobile. |
| **Streak badge** | Prop: `Days` | Pill with 🔥 + number, flame-soft bg. Shown at 50% opacity when the streak is 0. |
| **Chip** | `State`: Default (white), Selected (ink bg, white text). Prop: `Label` | Used for frequency choices and habit metadata. |
| **Avatar** | Prop: `Initials` | 44px circle, outlined, coloured fill (pink/sun/lime/sky…). Sizes 32–52. Overlapping stacks use −6 to −10 spacing. |
| **Input** | Props: `Label`, `Value` | Label (Label/Medium) above a white 2px-outlined box, radius 14. **Focus:** violet border + `Pop/Small`. |
| **Nav item** (desktop) | `State`: Default, Active (violet bg, white text, `Pop/Small`). Props: `Icon`, `Label` | 216 wide. |
| **Sidebar** (desktop) | — | 264 wide, white, 2px right border. Contains the logo, 6 nav items (Today, My habits, Calendar, Friends, Weekly wrap, Reminders), a flame "best streak" card, and the user block (avatar, name, level/XP). |
| **Tab item** (mobile) | `State`: Default, Active (violet-soft bg, violet label). Props: `Icon`, `Label` | |
| **Tab bar** (mobile) | — | 390 wide, white, 2px top border. Today · Calendar · **[+]** · Friends · Wrap. The centre "+" is a 60px lime rounded square that opens the New habit sheet. Bottom padding 28 for the home indicator. |
| **Status bar** (mobile) | — | Mock iOS status bar, for the designs only. |
| **Calendar day** | `State`: Done (lime, outlined), Missed (white, line-soft border), Grace (sky-soft, dashed sky border), Today (white, violet 2.5px border), Future (cream, no border). Prop: `Day` | 40px (56 in the desktop month grid). |
| **Logo** | — | Mark + "HabitUp" wordmark (H2). |
| **Habit card** | Props: `Name`, `Emoji`, `Meta`, `Show arrow` | My habits list card. Emoji tile + name (H3) + streak badge + meta line (frequency, goal, 🔒 Private), then → and a 48px 🗑️ **Delete button** (pink-soft when its popover is open). Name and meta truncate. Whole card opens the habit. Archived cards use a cream fill. `Show arrow` is off on mobile. |
| **Delete confirm** | — | 256-wide popover under the 🗑️ button: pink-soft, 2px outline, radius md, `Pop/Medium`. "Delete **name** and all its check-ins? This can't be undone. Archiving keeps the history instead." with a white "Keep it" pill (gets focus first) and a flame "Yes, delete" pill. Escape closes it. |

Patterns that appear on several screens but aren't components yet:
- **Card:** white or soft fill, 2px outline, radius 22–24, `Pop/Medium`.
- **Progress bar:** an outlined pill track (soft colour) with an outlined fill (sky for goals, lime when complete, sun when partial).
- **Progress ring:** a lime arc on a white track with an ink outer ring, and a label in the centre.
- **Toggle:** 52 × 30 pill, lime when on, line-soft when off, white knob with an ink outline.
- **Sticker:** a small rotated card (±2–8°) with `Pop/Medium`/`Large`, for celebratory stats such as the "🔥 42 DAY STREAK" sticker.
- **Info box:** sky-soft fill with a dashed sky border, used to explain the grace period.

---

## 5. Motion

The app should feel alive, but every animation must respect `prefers-reduced-motion`. Use Framer Motion or CSS.

| Name | Where | Spec |
|---|---|---|
| **Pop** | All buttons, tappable cards | On press: `translate(4px,4px)` + shadow → 0, 120ms ease-out, then back. |
| **Check-in burst** | Check button / habit row | The check scales 0.85 → 1.15 → 1 (spring, ~450ms), confetti bursts from the button, "+1" floats up and fades, the row background fades to lime-soft, and the streak number ticks up. |
| **Flame flicker** | Streak badge, streak stickers | A subtle loop of scale 1 → 1.08 and rotate ±4° on the 🔥 while the streak is alive. |
| **Stagger in** | Lists and cards on page load | Slide up 12px + fade in, 40ms apart. |
| **Wrap story** | Weekly wrap | Story cards advance like Instagram stories (segmented progress bar). Numbers count up from 0. Stickers drop in with a slight rotation. |
| **Sheet / modal** | New habit | Desktop: the scrim fades to ink 55% and the modal scales 0.96 → 1. Mobile: the sheet slides up from the bottom with a spring and can be dragged down by its handle. |
| **Progress fill** | Ring, bars | Animate the width or arc from 0 on first view, 600ms ease-out. |

---

## 6. Screens

### 6.1 Desktop (1440 × 1024, sidebar + main)

**01 · Sign in**
- Split layout. **Left (violet hero):** logo, "Small habits. Big glow-up." (Display/XL), subtitle, and a playful collage of rotated habit rows, a 🔥 42 streak sticker, a "Maya cheered you on" pill, a mini week calendar and colour blobs.
- **Right (cream):** a 400px form with "Welcome back 👋", the Google button, an "or use email" divider, Email and Password inputs, "Forgot password?", a Primary "Sign in →" button and "New here? Create an account".

**02 · Today** (default screen after login)
- **Header:** date (Label/Caps), "Good morning, Billy ☀️" (Display/L), and a Primary "+ New habit" button.
- **Progress banner:** violet, with a ring (% done), "3 of 5 done today", an encouraging line and a rotated flame streak sticker.
- **Left column:** "Today's habits" list of Habit rows.
- **Right column (340):** "This week" strip (7 Calendar days), "Squad today" (friends with x/y done and Cheer/Nudge pills), and a "Next reminder" card (sun).

**03 · Habit detail**
- "← My habits" back link, then a header with a rotated emoji tile, the name (Display/L) and chips (frequency, reminder time, "Shared with 3 friends"). Secondary "Edit" and Lime "✓ Done today" buttons.
- **Stats row (4 cards):** Current streak, Best streak, Completion %, Total check-ins.
- **Consistency calendar:** a month grid (Mon-first) of Calendar days with month navigation and a legend (Done, Grace day, Missed, Today).
- **Side column:** a Goal card with a progress bar ("68 / 100 km · on track 🚀"), a "How streaks work" explainer and a "Your hype squad" avatar stack with the latest cheer.

**04 · New habit** (modal over Today)
- A 620px modal with "New habit ✨" and a close button.
- Fields:
  - Icon picker: a row of emoji tiles. The selected tile is lime, outlined and rotated.
  - Habit name input.
  - "How often?" chips: Every day, Weekdays, 3× a week, Custom.
  - Goal input (optional).
  - "Remind me" row with a time pill and toggle.
  - "Share with friends" row with avatars and toggle.
- A grace-period info box, then Ghost "Cancel" and Primary "Create habit 🚀" buttons.

**05 · Friends**
- **Header:** "Your squad 👯" and an "Add a friend" input with an "Invite" button.
- **Friend request banner** (pink-soft): avatar, text, and Decline/Accept buttons.
- **Friend cards** (2-col grid, 330 wide): avatar, name, @username, streak badge, a "Today x / y" progress bar, shared habit chips, and a button. The button is "🎉 Send a cheer" if they're done for the day, otherwise "👋 Give a nudge". It turns into a "Sent ✨" label once sent (one of each per day) and is hidden when they have nothing due today. A "⋯" button opens a confirm to remove the friend (not in Figma).
- **Squad activity feed** (right column): avatar, event text, time and emoji.

**06 · Weekly wrap**
- **Header:** date range, "Your week, wrapped 🎁" and a Primary "Share my wrap ↗" button.
- **Three story cards** (violet / flame / lime, slightly rotated, each with a segmented progress bar):
  - total check-ins
  - longest streak
  - most consistent habit
- Built 2026-12-08. In French the title is "Ta semaine, emballée". The story number uses the new Display/2XL token.
- **Bottom row:** a "Day by day" bar chart (lime = all done, sky = partial), a "Needs some love" card (the weakest habit plus a suggestion and a "Change reminder" button) and a "Squad leaderboard" (you highlighted in violet-soft).

**07 · My habits**
- **Header:** "My habits" (Display/L), "5 active habits. Tap one to see stats and the full calendar." and a Primary "+ New habit" button.
- **Active habits:** a 2-column grid of Habit cards.
- **Archived 📦:** the same cards with a cream fill.
- Shown with the Delete confirm open under one card's 🗑️ button. Added 2026-12-08; before that, deleting was only at the bottom of the Edit page.

### 6.2 Mobile (390 wide)

The sidebar is replaced by the **Tab bar**. Page titles use H1, and content padding is 16.

| Screen | Notes |
|---|---|
| **M01 · Sign in** | Violet top with logo, headline and streak sticker. The form sits in a cream sheet with a 32px top radius. |
| **M02 · Today** | Greeting + avatar, a compact violet progress banner (ring "3/5"), the week strip, then habit rows with **to-do first, done last**. Tab bar with Today active. |
| **M03 · Habit detail** | Round back/more buttons, emoji tile + name + meta line, a 2 × 2 stats grid, the month calendar (40px cells), Goal card and streak rules. A sticky bottom bar holds "✓ Done today" (Lime). |
| **M04 · New habit** | A bottom sheet over the dimmed Today screen, with a drag handle and the same fields as desktop: 6 emoji, chips that wrap, reminder and sharing rows, the grace info box and a full-width "Create habit 🚀". |
| **M05 · Friends** | Title + round violet "+" (add friend), a request card with full-width Decline/Accept, and compact friend cards (avatar, name, @user · x/y today, streak badge, progress bar, and a Cheer/Nudge pill). Tab bar with Friends active. |
| **M06 · Weekly wrap (story)** | A full-screen violet story with a 5-segment progress bar, a close ✕, "YOU CHECKED IN / 31 / times this week", a "+8 vs last week" sticker, a mini bar chart sticker, and Share / Next buttons. Tap or swipe moves through the stories. |
| **M07 · My habits** | Title + subtitle, then full-width Habit cards (`Show arrow` off) and the Archived section. Shown with the Delete confirm open. No tab is active (My habits isn't in the tab bar). |

---

## 7. Copy and tone

The app is in French: use "tu", keep wording gender-neutral, and put every string in `src/lib/i18n/fr.ts`. The English examples below show the tone.

- Friendly, short and hype-y, with an emoji at most once per line: "Your streaks missed you.", "Two more to go and your 21 day streak lives on. You've got this! 💪"
- Never shame missed days. Say "Needs some love" and suggest a fix.
- Numbers come first: "3 of 5 done today", "🔥 21".

## 8. Accessibility

- Ink on cream, white and soft colours passes AA. White on violet and white on flame are fine for bold or large text. Avoid small regular white text on lime or sun.
- Never rely on colour alone. Done days also have an outline and the check has a ✓. Grace days are dashed. Today has a thicker violet border.
- Minimum touch target is 44px (the check button is 48).
- All motion respects `prefers-reduced-motion`. Confetti is purely decorative.

## 9. Not designed yet

- Sign-up and first-time setup (pick your first habits).
- Settings screen. Reminders (project.md §5.7) is built from the existing tokens. The "Calendar" page is not in Figma; it was built from the existing tokens (project.md §5.6). The Edit habit page isn't in Figma either (it reuses the New habit form).
- Empty states: no habits yet, no friends yet.
- Dark mode.
