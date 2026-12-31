import type { Client } from "discord.js";
import type { Shoukaku } from "shoukaku";
import { MusicService } from "./service.js";

let service: MusicService | null = null;

export function configureMusicService(client: Client, shoukaku: Shoukaku | null): void {
  service = new MusicService(client, shoukaku);
}

export function getMusicService(): MusicService {
  if (!service) throw new Error("Music service is not initialized yet.");
  return service;
}
