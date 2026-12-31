import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const resumeCommand: VeloraCommand = {
  data: new SlashCommandBuilder().setName("resume").setDescription("Resume the paused track."),
  async execute(interaction) {
    try {
      await getMusicService().setPaused(interaction.guildId!, false);
      await interaction.reply("▶️ Playback resumed.");
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to resume playback.",
        ephemeral: true
      });
    }
  }
};
