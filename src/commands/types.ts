import type { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

export interface VeloraCommand {
  data: SlashCommandBuilder;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}
