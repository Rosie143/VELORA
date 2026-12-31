import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const volumeCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("volume")
    .setDescription("Set playback volume from 1 to 100 percent.")
    .addIntegerOption((option) =>
      option
        .setName("level")
        .setDescription("Volume percentage")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    ),
  async execute(interaction) {
    try {
      const level = interaction.options.getInteger("level", true);
      await getMusicService().setVolume(interaction.guildId!, level);
      await interaction.reply(`🔊 Volume set to **${level}%**.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to change volume.",
        ephemeral: true
      });
    }
  }
};
