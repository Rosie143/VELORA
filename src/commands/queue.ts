import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const queueCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("queue")
    .setDescription("Show the current track and upcoming queue."),
  async execute(interaction) {
    const queue = getMusicService().getQueue(interaction.guildId!);
    if (!queue || (!queue.current && queue.tracks.length === 0)) {
      await interaction.reply({ content: "The queue is empty.", ephemeral: true });
      return;
    }
    const upcoming = queue.tracks
      .slice(0, 10)
      .map((track, index) => `${index + 1}. **${track.title}**`)
      .join("\n");
    const current = queue.current
      ? `**Now playing:** ${queue.current.title}`
      : "**Now playing:** Nothing";
    const loopLabels: Record<"off" | "track" | "queue", string> = {
      off: "Off",
      track: "Track",
      queue: "Queue"
    };
    await interaction.reply(
      `${current}\n**Loop:** ${loopLabels[queue.loopMode]} · **Autoplay:** ${queue.autoplay ? "On" : "Off"}\n\n**Up next:**\n${upcoming || "No upcoming tracks."}${queue.tracks.length > 10 ? `\n…and ${queue.tracks.length - 10} more.` : ""}`
    );
  }
};
