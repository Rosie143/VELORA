import type { VeloraCommand } from "./types.js";
import { pingCommand } from "./ping.js";
import { playCommand } from "./play.js";
import { pauseCommand } from "./pause.js";
import { resumeCommand } from "./resume.js";
import { skipCommand } from "./skip.js";
import { stopCommand } from "./stop.js";
import { queueCommand } from "./queue.js";

export const commands: VeloraCommand[] = [pingCommand, playCommand, pauseCommand, resumeCommand, skipCommand, stopCommand, queueCommand];
export const commandMap = new Map(commands.map((command) => [command.data.name, command]));
