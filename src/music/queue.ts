import type { Shoukaku, Player } from "shoukaku";
import type { Client, TextChannel } from "discord.js";
import type { GuildQueue, QueuedTrack } from "./types.js";
import { logger } from "../utils/logger.js";

const queues = new Map<string, GuildQueue>();

export function getQueue(guildId: string): GuildQueue | undefined {
  return queues.get(guildId);
}

export function createQueue(
  guildId: string,
  textChannelId: string,
  voiceChannelId: string
): GuildQueue {
  const queue: GuildQueue = {
    tracks: [],
    current: null,
    textChannelId,
    voiceChannelId,
    isAdvancing: false,
    loopMode: "off",
    autoplay: false,
    autoplayCount: 0
  };
  queues.set(guildId, queue);
  return queue;
}

export function enqueue(queue: GuildQueue, track: QueuedTrack): void {
  queue.tracks.push(track);
}

async function announce(client: Client, queue: GuildQueue, message: string): Promise<void> {
  const channel = await client.channels.fetch(queue.textChannelId).catch(() => null);
  if (channel?.isTextBased() && "send" in channel) {
    await (channel as TextChannel).send(message).catch((error: unknown) => {
      logger.warn({ err: error }, "Unable to send music status message");
    });
  }
}

export async function playNext(guildId: string, shoukaku: Shoukaku, client: Client): Promise<void> {
  const queue = queues.get(guildId);
  const player = shoukaku.players.get(guildId);
  if (!queue || !player || queue.isAdvancing) return;
  queue.isAdvancing = true;
  try {
    let next = queue.tracks.shift();
    if (!next && queue.autoplay && queue.current && queue.autoplayCount < 3) {
      const previous = queue.current;
      const node = shoukaku.options.nodeResolver(shoukaku.nodes);
      if (node) {
        const query = `ytsearch:${previous.author} songs similar to ${previous.title}`;
        const recommendation = await node.rest.resolve(query);
        if (recommendation?.loadType === "search") {
          const candidate = recommendation.data.find(
            (track) =>
              track.encoded !== previous.encoded &&
              !queue.tracks.some((queued) => queued.encoded === track.encoded)
          );
          if (candidate) {
            next = {
              encoded: candidate.encoded,
              title: candidate.info.title,
              uri: candidate.info.uri ?? null,
              author: candidate.info.author,
              durationMs: candidate.info.length,
              requesterId: "VELORA_AUTOPLAY"
            };
            queue.autoplayCount += 1;
            await announce(client, queue, "✨ Autoplay found a track for you.");
          }
        }
      }
    }
    if (!next) {
      queue.current = null;
      await shoukaku.leaveVoiceChannel(guildId).catch(() => undefined);
      queues.delete(guildId);
      await announce(client, queue, "The queue has finished. Thanks for listening to VELORA. 🌹");
      return;
    }
    if (next.requesterId !== "VELORA_AUTOPLAY") queue.autoplayCount = 0;
    queue.current = next;
    await player.playTrack({ track: { encoded: next.encoded } });
    await announce(client, queue, `▶️ Now playing **${next.title}**`);
  } catch (error) {
    logger.error({ err: error, guildId }, "Unable to start next queued track");
    await announce(client, queue, "A track could not be started. Skipping to the next one.");
    queue.current = null;
    queue.isAdvancing = false;
    await playNext(guildId, shoukaku, client);
    return;
  } finally {
    const active = queues.get(guildId);
    if (active) active.isAdvancing = false;
  }
}

export function registerQueueEvents(shoukaku: Shoukaku, client: Client): void {
  shoukaku.on("ready", (name) => logger.info({ node: name }, "Music node ready"));
  for (const player of shoukaku.players.values()) attachPlayerEvents(player, shoukaku, client);
  shoukaku.on("error", (name, error) => logger.error({ node: name, err: error }, "Lavalink error"));
}

export function attachPlayerEvents(player: Player, shoukaku: Shoukaku, client: Client): void {
  player.on("resumed", () => {
    logger.info({ guildId: player.guildId }, "Lavalink player session resumed");
  });
  player.on("closed", (event) => {
    logger.warn(
      { guildId: player.guildId, code: event.code, reason: event.reason },
      "Lavalink player connection closed"
    );
  });
  player.on("end", (event) => {
    if (event.reason === "finished") {
      const queue = queues.get(player.guildId);
      if (queue?.current && queue.loopMode === "track") queue.tracks.unshift(queue.current);
      else if (queue?.current && queue.loopMode === "queue") queue.tracks.push(queue.current);
      void playNext(player.guildId, shoukaku, client);
    } else if (event.reason === "loadFailed" || event.reason === "stopped") {
      void playNext(player.guildId, shoukaku, client);
    }
  });
  player.on("exception", (event) => {
    logger.error({ guildId: player.guildId, exception: event.exception }, "Track exception");
  });
  player.on("stuck", (event) => {
    logger.warn(
      { guildId: player.guildId, thresholdMs: event.thresholdMs },
      "Track stuck; advancing queue"
    );
    void playNext(player.guildId, shoukaku, client);
  });
}
