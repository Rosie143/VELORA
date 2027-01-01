import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

export const moveCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("move")
    .setDescription("Move an upcoming track to another queue position.")
    .addIntegerOption((option) =>
      option
        .setName("from")
        .setDescription("Current queue position")
        .setMinValue(1)
        .setRequired(true)
    )
    .addIntegerOption((option) =>
      option.setName("to").setDescription("New queue position").setMinValue(1).setRequired(true)
    ),
  async execute(interaction) {
    try {
      const from = interaction.options.getInteger("from", true);
      const to = interaction.options.getInteger("to", true);
      getMusicService().moveInQueue(interaction.guildId!, from, to);
      await interaction.reply(`↕️ Moved queue item **${from}** to position **${to}**.`);
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Unable to move that track.",
        ephemeral: true
      });
    }
  }
};
