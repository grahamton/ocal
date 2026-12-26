# Ocal

**Snap a photo of a beach rock. Ranger Al tells you what it might be.**

Ocal is an Android app built for one 74-year-old Oregon beachcomber and a few friends. Ranger Al is a friendly retired geologist, played by Claude. He looks at your photo, makes an honest guess, gives you a simple way to check it, and is happy to keep talking.

> "I almost called this a loaf of sourdough, but the smooth, waxy, honey-gold skin and those little pitted pockets say wave-worn stone."
>
> Ranger Al, on the rock below

<table>
  <tr>
    <td align="center"><b>Take a photo</b></td>
    <td align="center"><b>Look closer</b></td>
    <td align="center"><b>See what Al says</b></td>
    <td align="center"><b>Ask him about it</b></td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/1-take-photo.jpg" width="200" alt="Camera screen with a large Take photo button, a Light button, and Normal and Closer zoom buttons"></td>
    <td valign="top"><img src="docs/screenshots/3-look-closer.jpg" width="200" alt="Full-screen photo of a pitted, honey-colored rock with large plus, minus and Whole photo buttons"></td>
    <td valign="top"><img src="docs/screenshots/4-what-al-says.jpg" width="200" alt="Ranger Al's description of the rock, marked Could be and A keeper"></td>
    <td valign="top"><img src="docs/screenshots/5-ask-al-and-notes.jpg" width="200" alt="A question from Ranger Al with a box to reply, then notes, share and delete buttons"></td>
  </tr>
</table>

Screenshots are from a Samsung Galaxy S24 with the system text size turned up to 1.5x.

## What it does

- **Works with no signal.** Photos save right away. Al catches up when the phone is back online.
- **Honest guesses.** Al says "Pretty sure", "Good hunch", "Could be" or "Honest mystery", never a made-up percentage. He also lists look-alikes and simple checks to try.
- **A real conversation.** Al asks a question to get things going, and new rocks come with questions you can tap to ask him.
- **My Rocks.** Every find, grouped by day, with favorites and notes that save themselves.
- **Easy to see and tap.** Big text, big buttons, plain words, and a "Bright sun" look for the beach.
- **Photos are kept twice.** Each new photo is also copied to an **Ocal** folder in the phone's gallery, so Google Photos can back it up.

## How it works

```mermaid
flowchart LR
  A[Take photo] --> B[(Saved on the phone)]
  B --> C{Signal?}
  C -- not yet --> B
  C -- yes --> D[Cloudflare Worker]
  D <--> E[Claude Sonnet 5.5]
  D --> F[Rock card and chat]
  F --> B
```

The collection lives on the phone. There are no accounts and no analytics. A smaller copy of the photo, its location, your note and your chat go to the Worker only so Al can answer. See [PRIVACY.md](./PRIVACY.md).

| Folder | What's in it |
|---|---|
| [`app/`](./app) | The Android app: React Native, Expo SDK 54, on-device SQLite |
| [`worker/`](./worker) | Ranger Al: his prompt, his geology notes, and the calls to Claude |
| [`docs/`](./docs) | Design rules, Al's voice, tech stack |

## Run it

You need Node, an Anthropic API key, and an Android phone or emulator with a development build installed.

```bash
# 1. Ranger Al. Copy .dev.vars.example to .dev.vars and fill it in first.
cd worker
npm install
npm run dev

# 2. The app, in a second terminal. Copy .env.example to .env and fill it in first.
cd app
npm install
npx expo start --dev-client
```

The access code must match in both files. To put Al online, see [worker/README.md](./worker/README.md). To build and install the app on a phone, see [AGENT_HANDOFF.md](./AGENT_HANDOFF.md).

## Docs

- [AGENTS.md](./AGENTS.md): rules for anyone, human or AI, changing the code
- [AGENT_HANDOFF.md](./AGENT_HANDOFF.md): current state, file map, phone testing
- [docs/design.md](./docs/design.md): the elder-friendly design rules
- [docs/agent_guidance.md](./docs/agent_guidance.md): who it's for and how Al talks
- [docs/tech-stack.md](./docs/tech-stack.md): what it's built with
- [ROADMAP.md](./ROADMAP.md) and [CHANGELOG.md](./CHANGELOG.md)

## License

Proprietary, all rights reserved. See [LICENSE](./LICENSE).
