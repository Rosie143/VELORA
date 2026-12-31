import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const loopCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("loop")
    .setDescription("Set the queue repeat mode.")
    .addStringOption((option) =>
      option
        .setName("mode")
        .setDescription("Repeat mode")
        .setRequired(true)
        .addChoices(
          { name: "Off", value: "off" },
          { name: "Current Track", value: "track" },
          { name: "Entire Queue", value: "queue" }
        )
    ),
  async execute(interaction) {
    try {
      const mode = interaction.options.getString("mode", true) as "off" | "track" | "queue";
      getMusicService().setLoop(interaction.guildId!, mode);
      const labels = {
        off: "Loop disabled",
        track: "Repeating current track",
        queue: "Repeating entire queue"
      };
      await interaction.reply(`🔁 ${labels[mode]}.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to change loop mode.",
        ephemeral: true
      });
    }
  }
};
