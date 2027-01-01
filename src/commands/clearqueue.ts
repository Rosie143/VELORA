import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const clearQueueCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("clearqueue")
    .setDescription("Remove all upcoming tracks without stopping the current track."),
  async execute(interaction) {
    try {
      const removed = getMusicService().clearUpcoming(interaction.guildId!);
      await interaction.reply(
        `🧹 Cleared **${removed}** upcoming track(s). Current playback was not interrupted.`
      );
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to clear the queue.",
        ephemeral: true
      });
    }
  }
};
