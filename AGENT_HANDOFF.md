# Agent Handoff: Ocal (Dec 26, 2026)

## Where things stand
- **On dad's phone:** a release build is installed on his Samsung Galaxy S24 (SM-S921U) and tested there at 1.5x text. It predates the Dec 26 repo cleanup, which removed unused code and packages only.
- **Worker:** live at `https://ocal-ranger.rainbowfetch-cms-auth.workers.dev`, including the tappable `ask_al` questions.
- **Old catalog:** his imported rocks have names but no photos. Settings has a "Remove rocks with no photo" button for clearing them.
- **Checks:** in `app/`, `npx tsc --noEmit`, `npm run lint`, `npm test`. In `worker/`, `npm run typecheck`.

## File map
| Area | Files |
|---|---|
| Worker (AI) | `worker/src/index.ts` (routes, auth, rate limit), `ranger.ts` (Claude calls, caching, usage log), `prompt.ts` (Ranger Al, the only copy), `card.ts` (rock card schema), `schemas.ts` (request validation) |
| App AI client | `app/src/ai/ranger.ts` (resize, POST, offline errors), `rockCard.ts` (types, confidence words), `alStyle.ts` (answer length, recent finds), `IdentifyQueueService.tsx` (retry queue) |
| Data | `app/src/shared/localDb.ts` (SQLite), `storageService.ts` (photos and gallery copy), `photolessRocks.ts`, `export/` (backup and restore) |
| Camera | `app/src/features/capture/`: `CameraCapture.tsx`, `CameraControls.tsx`, `useCameraOnScreen.ts`, `captureLocation.ts`, `SeeRockButton.tsx` |
| My Rocks | `app/app/(tabs)/gallery.tsx`, `app/src/features/gallery/` |
| Rock page | `app/src/features/detail/FindDetailModal.tsx`, `useAutoSavedNote.ts`, `components/` |
| Settings | `app/app/settings.tsx`, `app/src/features/settings/` |
| Native patches | `app/patches/`: expo-camera (true 2x zoom), expo-media-library (`Pictures/Ocal` folder). Applied by `npm install`. |

## Install on a phone
**Never uninstall the app from dad's phone.** That erases his rocks. Always install over the top with `-r`.

1. On the phone, turn on Wireless debugging. On Samsung, Auto Blocker must be off first.
2. Pair once with `adb pair <ip:port> <code>`, then `adb connect <ip:port>`. `adb mdns services` lists the ports, which change each time debugging is toggled.
3. Build from `app/android/` (run `npx expo prebuild --platform android` in `app/` first if that folder is missing). In Git Bash:
   ```bash
   EXPO_PUBLIC_RANGER_URL=https://ocal-ranger.rainbowfetch-cms-auth.workers.dev \
     ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
   ```
4. From the repo root: `adb install -r --user 0 app/android/app/build/outputs/apk/release/app-release.apk`
5. When finished, turn Wireless debugging off and Auto Blocker back on.

## Develop on a phone
1. Forward the ports: `adb reverse tcp:8081 tcp:8081` and `adb reverse tcp:8787 tcp:8787`.
2. Run `npm run dev` in `worker/` and `npx expo start --dev-client --localhost` in `app/`.

## Gotchas
- **`app/.env` may point at the local Worker.** The build command above overrides it. A release build pointing at localhost can't reach Al.
- **Two adb connections to one phone** cause "more than one device". Set `ANDROID_SERIAL=<ip:port>`.
- **The camera is taken down and restarted** whenever its screen is left. One kept alive through a phone lock came back black on the S24.
- **New native modules or patches** need a new build, not just a reload.
- **Reanimated stays on 3.x** because `newArchEnabled` is false; Reanimated 4 needs the New Architecture. It is excluded from `expo install --check` in `app/package.json`.
- **Worker logs:** each Claude call logs a token line (`[identify] in=... cache_read=...`). The prompt and KB should show up under `cache_read`.

## Next up
See [ROADMAP.md](./ROADMAP.md).
