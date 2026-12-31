import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const seekCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("seek")
    .setDescription("Jump to a position in the current track.")
    .addIntegerOption((option) =>
      option
        .setName("seconds")
        .setDescription("Position in seconds")
        .setMinValue(0)
        .setRequired(true)
    ),
  async execute(interaction) {
    try {
      const seconds = interaction.options.getInteger("seconds", true);
      await getMusicService().seek(interaction.guildId!, seconds);
      await interaction.reply(
        `⏩ Jumped to **${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}**.`
      );
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to seek.",
        ephemeral: true
      });
    }
  }
};
