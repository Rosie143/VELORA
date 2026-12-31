import { Client, Events, GatewayIntentBits } from "discord.js";
import { env } from "./config/env.js";
import { registerInteractionHandler } from "./events/interaction-create.js";
import { logger } from "./utils/logger.js";
import { createLavalinkClient } from "./music/lavalink.js";
import { configureMusicService } from "./music/runtime.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});

registerInteractionHandler(client);
const lavalink = createLavalinkClient(client);
configureMusicService(client, lavalink);

client.once(Events.ClientReady, (readyClient) => {
  logger.info(
    { botUser: readyClient.user.tag, guildCount: readyClient.guilds.cache.size },
    "VELORA connected to Discord"
  );
});

client.on(Events.Error, (error) => {
  logger.error({ err: error }, "Discord client error");
});

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");
  process.exit(1);
});

logger.info("Starting VELORA...");
await client.login(env.DISCORD_TOKEN);
