# Ocal Tech Stack (Dec 2026)

Ocal is a phone app for one senior beachcomber and a few friends. The stack is
deliberately small: everything lives on the phone except one AI call.

| Category | Technology | Notes |
|---|---|---|
| App | React Native + Expo SDK 54 (Legacy Architecture), Expo Router | Android first (Play internal testing). `app/` |
| Data | SQLite on device (`expo-sqlite`) | `app/src/shared/localDb.ts`, DB `ocal_v2.db`. Finds + sessions stored as JSON rows. |
| Photos | Device storage (`expo-file-system`) | Kept in `documentDirectory/images/`. New photos are also copied to `Pictures/Ocal` in the phone gallery (`expo-media-library`). Uploaded only so Al can look or answer. |
| AI | Claude Sonnet 5.5 via the Anthropic SDK | Called only from the Worker. Structured output for the rock card, free text for chat. |
| Backend | Cloudflare Worker | `worker/`: `POST /identify`, `POST /chat`. Owns Ranger Al's prompt and the geology KB (prompt-cached). |
| Auth | Shared access code (`X-Ocal-Key`) | Plus Workers rate limiting. Anthropic key is a Worker secret, never in the app. |
| Gestures | react-native-gesture-handler + reanimated | Photo zoom viewer. |
| Native patches | `patch-package` | `app/patches/`: true 2x camera zoom, and the `Ocal` gallery folder. |
| Build | Local Gradle | `npx expo prebuild`, then `gradlew assembleDebug` or `assembleRelease`. See `AGENT_HANDOFF.md`. |

## How a find flows
1. **Take photo:** saved to device storage and SQLite as a `draft`. This works offline.
2. **Identify queue** (`app/src/ai/IdentifyQueueService.tsx`):
   - It picks up drafts one at a time, newest first, resizes the photo to 1280px, and POSTs it to the Worker.
   - With no signal, the find stays a draft. It retries on app foreground, when the network returns, and every 3 minutes.
3. **Worker:** sends the photo, location and note to Claude, and validates the card.
4. **Detail view:** shows the rock card. **Ask Ranger Al** chat goes through `/chat`, and history is saved with the find.

## Not used anymore
Firebase (Auth, Firestore, Storage, Functions), Gemini, LiteLLM, PostHog and Zustand.
Docs from that era are in git at commit `e25db29`, under `docs/archive/`.
