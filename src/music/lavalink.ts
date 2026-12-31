import { Connectors, Shoukaku } from "shoukaku";
import type { Client } from "discord.js";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

/** Create the Lavalink client when a node has been configured by the host. */
export function createLavalinkClient(client: Client): Shoukaku | null {
  if (!env.LAVALINK_HOST) {
    logger.warn("Lavalink is not configured. Set LAVALINK_HOST to enable music connectivity.");
    return null;
  }

  const lavalink = new Shoukaku(
    new Connectors.DiscordJS(client),
    [
      {
        name: "VELORA-PRIMARY",
        url: `${env.LAVALINK_HOST}:${env.LAVALINK_PORT}`,
        auth: env.LAVALINK_PASSWORD ?? "",
        secure: env.LAVALINK_SECURE
      }
    ],
    {
      resume: true,
      resumeTimeout: 60,
      reconnectTries: 5,
      reconnectInterval: 5
    }
  );

  lavalink.on("ready", (name, info) => {
    logger.info(
      { node: name, lavalinkVersion: info.version?.semver, resumed: info.resumed },
      "Lavalink node is ready"
    );
  });

  lavalink.on("error", (name, error) => {
    logger.error({ node: name, err: error }, "Lavalink node error");
  });

  lavalink.on("close", (name, code, reason) => {
    logger.warn({ node: name, code, reason: reason.toString() }, "Lavalink connection closed");
  });

  lavalink.on("disconnect", (name, count) => {
    logger.warn({ node: name, players: count }, "Lavalink node disconnected");
  });

  lavalink.on("debug", (name, message) => {
    logger.debug({ node: name, message }, "Lavalink debug");
  });

  logger.info(
    { host: env.LAVALINK_HOST, port: env.LAVALINK_PORT, secure: env.LAVALINK_SECURE },
    "Lavalink client initialized"
  );

  return lavalink;
}
