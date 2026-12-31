import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const playCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a song or add it to the queue.")
    .addStringOption((option) =>
      option
        .setName("query")
        .setDescription("Song name or supported URL")
        .setRequired(true)
        .setMaxLength(200)
    ),
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const query = interaction.options.getString("query", true);
      const result = await getMusicService().play(
        interaction.member as import("discord.js").GuildMember,
        interaction.channelId,
        query
      );
      await interaction.editReply(
        result.queued ? `Added **${result.title}** to the queue.` : `Starting **${result.title}**.`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to play that track.";
      await interaction.editReply(message);
    }
  }
};
