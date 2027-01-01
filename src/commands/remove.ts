import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const removeCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("remove")
    .setDescription("Remove an upcoming track by its queue position.")
    .addIntegerOption((option) =>
      option
        .setName("position")
        .setDescription("Position in the upcoming queue")
        .setMinValue(1)
        .setRequired(true)
    ),
  async execute(interaction) {
    try {
      const position = interaction.options.getInteger("position", true);
      const removed = getMusicService().removeFromQueue(interaction.guildId!, position);
      await interaction.reply(`🗑️ Removed **${removed.title}** from the queue.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to remove that track.",
        ephemeral: true
      });
    }
  }
};
