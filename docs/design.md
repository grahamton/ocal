# Ocal Design Rules

Ocal is for one 74-year-old beachcomber on the Oregon coast, plus a few friends. He uses a Samsung Galaxy S24 with text at 1.5x. If a choice is between "clean" and "obvious", pick obvious.

## The bar
- Body text is at least 18px, and nothing is below 16px. Layouts hold up at 1.5x and 2x system text.
- Touch targets are at least 56 x 56 dp, well spaced, and labeled with words. No icon-only buttons.
- Text contrast is WCAG AAA (7:1). Never rely on color alone.
- Plain words: "My Rocks", not "Gallery". "Take photo", not "Capture".
- No hidden gestures. Every gesture has a visible button too.
- One obvious main action per screen, and visible state: saving, waiting for signal, Al is thinking.
- Everything saves itself. Deleting is separate, labeled and confirmed.
- Every control has a screen reader label.
- It has to work in bright sun, with cold or wet fingers, and with no signal.

## Screens
| Screen | What matters | Files |
|---|---|---|
| Take Photo | Big viewfinder and shutter. Normal / Closer zoom. Light. "See what Al says" after saving. | `app/src/features/capture/` |
| My Rocks | Grouped by day, two to a row. All rocks / Favorites. | `app/src/features/gallery/` |
| Rock page | Photo, name, what Al says, "Try this", chat, notes, share, delete. | `app/src/features/detail/` |
| Settings | Soft / Bright sun look, how much Al says, backups. | `app/app/settings.tsx`, `app/src/features/settings/` |

Colors live in `app/src/shared/theme.ts`. Use `onAccent` for text on the accent color, so it stays readable in both looks.

## Decisions already made
- **Two tabs only.** Chat lives on each rock's page.
- **Walks are invisible.** Rocks are grouped by day. The app still records walks in the background.
- **Who is talking must be clear.** Al's questions appear in his bubble. Questions the user can ask are buttons, written in the user's words.
- **No invented precision.** No match percentages, no hardness numbers read from a photo.
- **Place names, not coordinates.**

## Checking a change
Look at it on a real phone at 1.5x text, in both looks, with the keyboard open where there is typing. Current screenshots are in `docs/screenshots/`.
