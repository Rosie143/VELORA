import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const stopCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("stop")
    .setDescription("Stop playback and clear the queue."),
  async execute(interaction) {
    try {
      await getMusicService().stop(interaction.guildId!);
      await interaction.reply("⏹️ Playback stopped and queue cleared.");
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to stop playback.",
        ephemeral: true
      });
    }
  }
};
