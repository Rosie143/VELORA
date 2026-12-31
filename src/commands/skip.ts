import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const skipCommand: VeloraCommand = {
  data: new SlashCommandBuilder().setName("skip").setDescription("Skip the current track."),
  async execute(interaction) {
    try {
      await getMusicService().skip(interaction.guildId!);
      await interaction.reply("⏭️ Skipping the current track.");
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to skip the track.",
        ephemeral: true
      });
    }
  }
};
