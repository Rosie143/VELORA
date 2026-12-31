import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const autoplayCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("autoplay")
    .setDescription("Automatically find up to three related tracks when the queue ends.")
    .addBooleanOption((option) =>
      option.setName("enabled").setDescription("Turn autoplay on or off").setRequired(true)
    ),
  async execute(interaction) {
    try {
      const enabled = interaction.options.getBoolean("enabled", true);
      getMusicService().setAutoplay(interaction.guildId!, enabled);
      await interaction.reply(
        enabled
          ? "✨ Autoplay enabled. I'll find up to three related tracks when your queue ends."
          : "Autoplay disabled."
      );
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to change autoplay.",
        ephemeral: true
      });
    }
  }
};
