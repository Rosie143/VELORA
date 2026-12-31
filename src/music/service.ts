import type { Client, GuildMember } from "discord.js";
import type { Shoukaku, Player } from "shoukaku";
import { attachPlayerEvents, createQueue, enqueue, getQueue, playNext } from "./queue.js";
import type { QueuedTrack } from "./types.js";
import { logger } from "../utils/logger.js";

export class MusicService {
  constructor(private readonly client: Client, private readonly shoukaku: Shoukaku | null) {}

  private requireNode() {
    if (!this.shoukaku) throw new Error("Lavalink is not configured on this host yet.");
    const node = this.shoukaku.options.nodeResolver(this.shoukaku.nodes);
    if (!node) throw new Error("No Lavalink node is currently available.");
    return { shoukaku: this.shoukaku, node };
  }

  async play(member: GuildMember, textChannelId: string, query: string): Promise<{ title: string; queued: boolean }> {
    const voiceChannel = member.voice.channel;
    if (!voiceChannel) throw new Error("Join a voice channel before using /play.");
    const { shoukaku, node } = this.requireNode();
    const result = await node.rest.resolve(query.includes(":") ? query : `ytsearch:${query}`);
    if (!result || result.loadType === "empty" || result.loadType === "error") {
      throw new Error("No playable results found. Try another search.");
    }

    const selected = result.loadType === "track"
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
    const existing = getQueue(member.guild.id);
    const player = shoukaku.players.get(member.guild.id);
    if (existing && player) {
      if (existing.voiceChannelId !== voiceChannel.id) throw new Error("I'm already playing in another voice channel in this server.");
      enqueue(existing, track);
      const queued = existing.current !== null;
      if (!existing.current) await playNext(member.guild.id, shoukaku, this.client);
      return { title: track.title, queued };
    }
    const connected = await shoukaku.joinVoiceChannel({ guildId: member.guild.id, channelId: voiceChannel.id, shardId: member.guild.shardId, deaf: true });
    attachPlayerEvents(connected, shoukaku, this.client);
    const queue = createQueue(member.guild.id, textChannelId, voiceChannel.id);
    enqueue(queue, track);
    await playNext(member.guild.id, shoukaku, this.client);
    logger.info({ guildId: member.guild.id, voiceChannelId: voiceChannel.id }, "Music session started");
    return { title: track.title, queued: false };
  }

  getPlayer(guildId: string): Player | undefined {
    return this.shoukaku?.players.get(guildId);
  }

  getQueue(guildId: string) { return getQueue(guildId); }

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
    if (queue) { queue.tracks.length = 0; queue.current = null; }
    await this.shoukaku.leaveVoiceChannel(guildId);
    logger.info({ guildId }, "Music session stopped");
  }

  async setPaused(guildId: string, paused: boolean): Promise<void> {
    const player = this.getPlayer(guildId);
    if (!player) throw new Error("Nothing is playing right now.");
    await player.setPaused(paused);
  }
}
