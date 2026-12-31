# VELORA

**The Art of Listening.**

VELORA is an independent, premium Discord music bot project built around a clean, modern experience. Its product principles are simple: excellent audio, thoughtful features, reliability, and no advertisements or promotions.

## Current status

This repository contains the initial TypeScript and Discord.js foundation. The Discord slash-command foundation is in place with a first `/ping` health command. The Discord slash-command foundation is in place with a first `/ping` health command. A Shoukaku-based Lavalink v4 client adapter and initial music controls are implemented (`/play`, `/pause`, `/resume`, `/skip`, `/stop`, `/queue`, `/filter`, `/loop`, `/shuffle`, `/volume`, `/seek`, `/nowplaying`, `/remove`, `/move`, `/clearqueue`, `/autoplay`). The now-playing card includes interactive pause, resume, skip, and stop buttons restricted to members in the bot's voice channel. A hosted Lavalink node is not configured yet.

## Requirements

- Node.js 22 or newer
- npm
- A Discord application and bot token

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

3. Set `DISCORD_TOKEN` in `.env`. The public `DISCORD_CLIENT_ID` is prefilled in `.env.example`. Never commit real credentials.

4. Optional: configure `LAVALINK_HOST`, `LAVALINK_PORT`, `LAVALINK_PASSWORD`, and `LAVALINK_SECURE` when a Lavalink provider gives you node credentials. Keep the password in the host's secret settings or your private `.env`; never commit it. The bot can start without a Lavalink node while the music service is being prepared.

5. Start the development process:

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev`: run in watch mode
- Lavalink connectivity: Shoukaku 4.3.x adapter with node reconnect/resume configuration
- `npm run deploy:commands`: register VELORA slash commands with Discord (set `DISCORD_GUILD_ID` for fast guild-only testing)
- `npm run typecheck`: check TypeScript types
- `npm run build`: compile to `dist/`
- `npm start`: run the compiled bot
- `npm run lint`: run ESLint
- `npm run format:check`: verify formatting
- `npm test`: run tests

## Engineering principles

- Keep secrets out of source control.
- Validate configuration at startup.
- Prefer small, testable modules.
- Treat voice and audio failures as recoverable where possible.
- Add dependencies only when they solve a clear problem.
- Keep the product free of ads and promotional messages.

## Roadmap

1. Foundation and CI
2. Discord command and event architecture (initial `/ping` command added)
3. Lavalink adapter, playback/queue commands, audio presets, repeat modes, and shuffle
4. Queue and session management
5. Playlists and user preferences
6. Distinctive VELORA listening features
7. Observability, hardening, and deployment

## License

All rights reserved. No license to reuse or redistribute is granted by this repository.
