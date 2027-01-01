import { Events, MessageFlags } from "discord.js";
import type { Client, ButtonInteraction } from "discord.js";
import { commandMap } from "../commands/index.js";
import { getMusicService } from "../music/runtime.js";
import { logger } from "../utils/logger.js";

async function handleMusicButton(interaction: ButtonInteraction): Promise<void> {
  if (!interaction.inGuild() || !interaction.guildId) {
    await interaction.reply({
      content: "Music controls can only be used inside a server.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  const [, action, guildId] = interaction.customId.split(":");
  if (!guildId || !interaction.guild || interaction.guildId !== guildId) {
    await interaction.reply({
      content: "This control belongs to another server.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  let member;
  try {
    member = await interaction.guild.members.fetch(interaction.user.id);
  } catch (error) {
    logger.warn(
      { err: error, guildId, userId: interaction.user.id },
      "Unable to fetch music-control member"
    );
    await interaction.reply({
      content: "I couldn't verify your voice-channel membership. Please try again.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  const queue = getMusicService().getQueue(guildId);
  if (!queue) {
    await interaction.reply({
      content: "This music session has ended.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }
  if (member.voice.channelId !== queue.voiceChannelId) {
    await interaction.reply({
      content: "Join my voice channel to use these controls.",
      flags: MessageFlags.Ephemeral
    });
    return;
  }

  try {
    if (action === "pause") {
      await getMusicService().setPaused(guildId, true);
      await interaction.reply({ content: "⏸️ Playback paused.", flags: MessageFlags.Ephemeral });
    } else if (action === "resume") {
      await getMusicService().setPaused(guildId, false);
      await interaction.reply({ content: "▶️ Playback resumed.", flags: MessageFlags.Ephemeral });
    } else if (action === "skip") {
      await getMusicService().skip(guildId);
      await interaction.reply({ content: "⏭️ Skipping track.", flags: MessageFlags.Ephemeral });
    } else if (action === "stop") {
      await getMusicService().stop(guildId);
      await interaction.reply({ content: "⏹️ Playback stopped.", flags: MessageFlags.Ephemeral });
    } else {
      await interaction.reply({ content: "Unknown music control.", flags: MessageFlags.Ephemeral });
    }
  } catch (error) {
    await interaction.reply({
      content: error instanceof Error ? error.message : "Control failed.",
      flags: MessageFlags.Ephemeral
    });
  }
}

export function registerInteractionHandler(client: Client): void {
  client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isButton() && interaction.customId.startsWith("music:")) {
      await handleMusicButton(interaction).catch((error: unknown) => {
        logger.error({ err: error }, "Music button interaction failed");
      });
      return;
    }

    if (!interaction.isChatInputCommand()) return;
    const command = commandMap.get(interaction.commandName);
    if (!command) {
      await interaction.reply({
        content: "That command is not available yet.",
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      logger.error({ err: error, command: interaction.commandName }, "Command execution failed");
      const message = "VELORA couldn't complete that command. Please try again shortly.";
      if (interaction.replied || interaction.deferred) {
        await interaction
          .followUp({ content: message, flags: MessageFlags.Ephemeral })
          .catch(() => undefined);
      } else {
        await interaction
          .reply({ content: message, flags: MessageFlags.Ephemeral })
          .catch(() => undefined);
      }
    }
  });
}
