# Ocal Roadmap

One user comes first: a 74-year-old beachcomber who wants to snap a rock, keep walking, and read about it over coffee. No sign-up, no social features, no gamification, no chores.

What has already shipped is in [CHANGELOG.md](./CHANGELOG.md).

## Next
- **Read Al's answer aloud.** A big "Listen" button on the rock page, for when the reading glasses are at home.
- **Rename a rock**, for when he knows better than Al.
- **Add another photo** of the same rock, so Al can see the other side.
- **Backups for big collections.** The backup file is built in memory, so hundreds of photos could be too much. Switch to a zip or folder before the collection gets that big.

## Ideas
- **Shared collection** between dad and family, on Cloudflare D1 (data) and R2 (photos). A web page for browsing on a big screen would build on this.
- **"Watch for" tips.** Learn what he finds at which beach, tide and weather, then suggest what to look for today. Start with simple counts per beach, which work offline, before adding tide or weather data.
- **Rock size.** Let Al estimate it from a hand or sand in the photo, or add a one-tap Small / Medium / Large.
- **Poster.** Turn favorite rocks into a printable "fossil plate" grid. An earlier version was removed in the reboot.
- **First-time hints and a "Send feedback" button**, but only if people actually get stuck.
- **iPhone version.** Needs an Apple Developer account ($99 a year) and TestFlight.

## Upkeep
- **Upgrade Expo.** Fixes the Android 16 KB page-size warning. Recheck both files in `app/patches/`.
- **Split the two files over 200 lines:** `CameraCapture.tsx` and `localDb.ts`.
- **Try Haiku against Sonnet** on real photos to see if it is good enough and cheaper.

Longer research notes for older ideas were removed on Dec 26, 2026. They are still in git at commit `e25db29`, under `docs/` and `docs/archive/`.
