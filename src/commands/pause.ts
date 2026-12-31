import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const pauseCommand: VeloraCommand = {
  data: new SlashCommandBuilder().setName("pause").setDescription("Pause the current track."),
  async execute(interaction) {
    try {
      await getMusicService().setPaused(interaction.guildId!, true);
      await interaction.reply("⏸️ Playback paused.");
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to pause playback.",
        ephemeral: true
      });
    }
  }
};
