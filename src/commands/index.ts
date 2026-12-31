import type { VeloraCommand } from "./types.js";
import { pingCommand } from "./ping.js";
import { playCommand } from "./play.js";
import { pauseCommand } from "./pause.js";
import { resumeCommand } from "./resume.js";
import { skipCommand } from "./skip.js";
import { stopCommand } from "./stop.js";
import { queueCommand } from "./queue.js";
import { filterCommand } from "./filter.js";
import { loopCommand } from "./loop.js";
import { shuffleCommand } from "./shuffle.js";
import { volumeCommand } from "./volume.js";
import { seekCommand } from "./seek.js";
import { nowPlayingCommand } from "./nowplaying.js";
import { removeCommand } from "./remove.js";
import { moveCommand } from "./move.js";
import { clearQueueCommand } from "./clearqueue.js";
import { autoplayCommand } from "./autoplay.js";

export const commands: VeloraCommand[] = [
  pingCommand,
  playCommand,
  pauseCommand,
  resumeCommand,
  skipCommand,
  stopCommand,
  queueCommand,
  filterCommand,
  loopCommand,
  shuffleCommand,
  volumeCommand,
  seekCommand,
  nowPlayingCommand,
  removeCommand,
  moveCommand,
  clearQueueCommand,
  autoplayCommand
];
export const commandMap = new Map(commands.map((command) => [command.data.name, command]));
