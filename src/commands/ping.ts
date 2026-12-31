import { SlashCommandBuilder } from "discord.js";
import type { VeloraCommand } from "./types.js";

export const pingCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check VELORA's connection health."),
  async execute(interaction) {
    const latency = interaction.client.ws.ping;
    await interaction.reply({
      content: `VELORA is online. Gateway latency: **${latency} ms**.`,
      ephemeral: true
    });
  }
};
