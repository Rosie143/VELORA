import type { VeloraCommand } from "./types.js";
import { pingCommand } from "./ping.js";

export const commands: VeloraCommand[] = [pingCommand];
export const commandMap = new Map(commands.map((command) => [command.data.name, command]));
