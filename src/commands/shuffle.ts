import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const shuffleCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("shuffle")
    .setDescription("Shuffle upcoming tracks in the queue."),
  async execute(interaction) {
    try {
      const count = getMusicService().shuffle(interaction.guildId!);
      await interaction.reply(`🔀 Shuffled ${count} upcoming tracks.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to shuffle the queue.",
        ephemeral: true
      });
    }
  }
};
