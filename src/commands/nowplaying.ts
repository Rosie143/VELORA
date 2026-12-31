import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";
import type { VeloraCommand } from "./types.js";
import { getMusicService } from "../music/runtime.js";

function formatTime(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export const nowPlayingCommand: VeloraCommand = {
  data: new SlashCommandBuilder()
    .setName("nowplaying")
    .setDescription("Show the current track and playback status."),
  async execute(interaction) {
    try {
      const status = getMusicService().getNowPlaying(interaction.guildId!);
      const duration = status.track.durationMs > 0 ? formatTime(status.track.durationMs) : "Live";
      const embed = new EmbedBuilder()
        .setColor(0xb76e79)
        .setTitle(status.track.title)
        .setDescription(
          status.track.uri ? `[Open track](${status.track.uri})` : "Now playing on VELORA"
        )
        .addFields(
          { name: "Artist", value: status.track.author || "Unknown", inline: true },
          {
            name: "Progress",
            value: `${formatTime(status.positionMs)} / ${duration}`,
            inline: true
          },
          { name: "Volume", value: `${status.volume}%`, inline: true },
          { name: "Status", value: status.paused ? "Paused" : "Playing", inline: true },
          { name: "Up next", value: String(status.upcoming), inline: true }
        )
        .setFooter({ text: "VELORA • The Art of Listening." });
      const controls = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId(`music:pause:${interaction.guildId}`)
          .setLabel("Pause")
          .setEmoji("⏸️")
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`music:resume:${interaction.guildId}`)
          .setLabel("Resume")
          .setEmoji("▶️")
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`music:skip:${interaction.guildId}`)
          .setLabel("Skip")
          .setEmoji("⏭️")
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`music:stop:${interaction.guildId}`)
          .setLabel("Stop")
          .setEmoji("⏹️")
          .setStyle(ButtonStyle.Danger)
      );
      await interaction.reply({ embeds: [embed], components: [controls] });
    } catch (error) {
      await interaction.reply({
        content: error instanceof Error ? error.message : "Nothing is playing.",
        ephemeral: true
      });
    }
  }
};
