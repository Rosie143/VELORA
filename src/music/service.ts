import type { Client, GuildMember } from "discord.js";
import type { Shoukaku, Player, FilterOptions } from "shoukaku";
import { attachPlayerEvents, createQueue, enqueue, getQueue, playNext } from "./queue.js";
import type { QueuedTrack } from "./types.js";
import { logger } from "../utils/logger.js";

export class MusicService {
  private readonly playLocks = new Map<string, Promise<void>>();

  constructor(
    private readonly client: Client,
    private readonly shoukaku: Shoukaku | null
  ) {}

  private requireNode() {
    if (!this.shoukaku) throw new Error("Lavalink is not configured on this host yet.");
    const node = this.shoukaku.options.nodeResolver(this.shoukaku.nodes);
    if (!node) throw new Error("No Lavalink node is currently available.");
    return { shoukaku: this.shoukaku, node };
  }

  private async withPlayLock<T>(guildId: string, operation: () => Promise<T>): Promise<T> {
    const previous = this.playLocks.get(guildId) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });
    this.playLocks.set(guildId, current);
    await previous;
    try {
      return await operation();
    } finally {
      release();
      if (this.playLocks.get(guildId) === current) this.playLocks.delete(guildId);
    }
  }

  async play(
    member: GuildMember,
    textChannelId: string,
    query: string
  ): Promise<{ title: string; queued: boolean }> {
    const voiceChannel = member.voice.channel;
    if (!voiceChannel) throw new Error("Join a voice channel before using /play.");
    const { shoukaku, node } = this.requireNode();
    const result = await node.rest.resolve(query.includes(":") ? query : `ytsearch:${query}`);
    if (!result || result.loadType === "empty" || result.loadType === "error") {
      throw new Error("No playable results found. Try another search.");
    }

    const selected =
      result.loadType === "track"
        ? result.data
        : result.loadType === "playlist"
          ? result.data.tracks[0]
          : result.loadType === "search"
            ? result.data[0]
            : undefined;

    if (!selected) throw new Error("No playable results found. Try another search.");
    const track: QueuedTrack = {
      encoded: selected.encoded,
      title: selected.info.title,
      uri: selected.info.uri ?? null,
      author: selected.info.author,
      durationMs: selected.info.length,
      requesterId: member.id
    };

    return this.withPlayLock(member.guild.id, async () => {
      const existing = getQueue(member.guild.id);
      const player = shoukaku.players.get(member.guild.id);
      if (existing && player) {
        if (existing.voiceChannelId !== voiceChannel.id) {
          throw new Error("I'm already playing in another voice channel in this server.");
        }
        enqueue(existing, track);
        const queued = existing.current !== null;
        if (!existing.current) {
          await playNext(member.guild.id, shoukaku, this.client);
          if (getQueue(member.guild.id)?.current?.encoded !== track.encoded) {
            throw new Error("VELORA couldn't start that track. Please try another one.");
          }
        }
        return { title: track.title, queued };
      }

      const connected = await shoukaku.joinVoiceChannel({
        guildId: member.guild.id,
        channelId: voiceChannel.id,
        shardId: member.guild.shardId,
        deaf: true
      });
      attachPlayerEvents(connected, shoukaku, this.client);
      const queue = createQueue(member.guild.id, textChannelId, voiceChannel.id);
      enqueue(queue, track);
      await playNext(member.guild.id, shoukaku, this.client);
      if (getQueue(member.guild.id)?.current?.encoded !== track.encoded) {
        throw new Error("VELORA couldn't start that track. Please try another one.");
      }
      logger.info(
        { guildId: member.guild.id, voiceChannelId: voiceChannel.id },
        "Music session started"
      );
      return { title: track.title, queued: false };
    });
  }

  getPlayer(guildId: string): Player | undefined {
    return this.shoukaku?.players.get(guildId);
  }

  getQueue(guildId: string) {
    return getQueue(guildId);
  }

  async skip(guildId: string): Promise<void> {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    await player.stopTrack();
  }

  async stop(guildId: string): Promise<void> {
    if (!this.shoukaku) throw new Error("Lavalink is not configured.");
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    const queue = getQueue(guildId);
    if (queue) {
      queue.tracks.length = 0;
      queue.current = null;
    }
    await this.shoukaku.leaveVoiceChannel(guildId);
    logger.info({ guildId }, "Music session stopped");
  }

  async setFilter(guildId: string, preset: "bassboost" | "nightcore" | "clear"): Promise<void> {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    if (preset === "clear") {
      await player.clearFilters();
      return;
    }
    if (preset === "nightcore") {
      const filters: FilterOptions = { timescale: { speed: 1.12, pitch: 1.12, rate: 1 } };
      await player.setFilters(filters);
      return;
    }
    const equalizer = Array.from({ length: 15 }, (_, band) => ({
      band,
      gain: band <= 3 ? 0.22 : band <= 5 ? 0.12 : 0
    }));
    await player.setFilters({ equalizer });
  }

  setAutoplay(guildId: string, enabled: boolean): void {
    const queue = getQueue(guildId);
    if (!queue) throw new Error("There is no active music queue.");
    queue.autoplay = enabled;
    queue.autoplayCount = 0;
  }

  setLoop(guildId: string, mode: "off" | "track" | "queue"): void {
    const queue = getQueue(guildId);
    if (!queue) throw new Error("There is no active music queue.");
    queue.loopMode = mode;
  }

  shuffle(guildId: string): number {
    const queue = getQueue(guildId);
    if (!queue || queue.tracks.length < 2)
      throw new Error("Add at least two upcoming tracks before shuffling.");
    for (let index = queue.tracks.length - 1; index > 0; index -= 1) {
      const target = Math.floor(Math.random() * (index + 1));
      [queue.tracks[index], queue.tracks[target]] = [queue.tracks[target]!, queue.tracks[index]!];
    }
    return queue.tracks.length;
  }

  removeFromQueue(guildId: string, position: number): QueuedTrack {
    const queue = getQueue(guildId);
    if (!queue) throw new Error("There is no active music queue.");
    if (!Number.isInteger(position) || position < 1 || position > queue.tracks.length) {
      throw new Error(`Choose a position between 1 and ${queue.tracks.length}.`);
    }
    return queue.tracks.splice(position - 1, 1)[0]!;
  }

  moveInQueue(guildId: string, from: number, to: number): void {
    const queue = getQueue(guildId);
    if (!queue) throw new Error("There is no active music queue.");
    const length = queue.tracks.length;
    if (
      !Number.isInteger(from) ||
      from < 1 ||
      from > length ||
      !Number.isInteger(to) ||
      to < 1 ||
      to > length
    ) {
      throw new Error(`Choose source and destination positions between 1 and ${length}.`);
    }
    const [track] = queue.tracks.splice(from - 1, 1);
    if (!track) throw new Error("That queue position is unavailable.");
    queue.tracks.splice(to - 1, 0, track);
  }

  clearUpcoming(guildId: string): number {
    const queue = getQueue(guildId);
    if (!queue) throw new Error("There is no active music queue.");
    const removed = queue.tracks.length;
    queue.tracks.length = 0;
    return removed;
  }

  async setVolume(guildId: string, volume: number): Promise<void> {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    if (!Number.isInteger(volume) || volume < 1 || volume > 100) {
      throw new Error("Volume must be between 1 and 100.");
    }
    await player.setGlobalVolume(volume);
  }

  async seek(guildId: string, positionSeconds: number): Promise<void> {
    const player = this.getPlayer(guildId);
    const queue = getQueue(guildId);
    if (!player || !queue?.current) throw new Error("Nothing is playing right now.");
    if (!Number.isInteger(positionSeconds) || positionSeconds < 0) {
      throw new Error("Seek position must be a positive number of seconds.");
    }
    const positionMs = positionSeconds * 1000;
    if (queue.current.durationMs > 0 && positionMs >= queue.current.durationMs) {
      throw new Error("Seek position must be before the end of the track.");
    }
    await player.seekTo(positionMs);
  }

  getNowPlaying(guildId: string) {
    const player = this.getPlayer(guildId);
    const queue = getQueue(guildId);
    if (!player || !queue?.current) throw new Error("Nothing is playing right now.");
    return {
      track: queue.current,
      positionMs: player.position,
      volume: player.volume,
      paused: player.paused,
      upcoming: queue.tracks.length
    };
  }

  async setPaused(guildId: string, paused: boolean): Promise<void> {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    await player.setPaused(paused);
  }
}
