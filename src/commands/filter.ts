import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const filterCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("filter")
    .setDescription("Apply an audio effect to the current track.")
    .addStringOption((option) =>
      option
        .setName("preset")
        .setDescription("Choose an audio preset")
        .setRequired(true)
        .addChoices(
          { name: "Bass Boost", value: "bassboost" },
          { name: "Nightcore", value: "nightcore" },
          { name: "Clear Effects", value: "clear" }
        )
    ),
  async execute(interaction) {
    try {
      const preset = interaction.options.getString("preset", true) as
        "bassboost" | "nightcore" | "clear";
      await getMusicService().setFilter(interaction.guildId!, preset);
      const labels = {
        bassboost: "Bass Boost",
        nightcore: "Nightcore",
        clear: "Audio effects cleared"
      };
      await interaction.reply(`🎚️ ${labels[preset]} applied.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to apply that effect.",
        ephemeral: true
      });
    }
  }
};
