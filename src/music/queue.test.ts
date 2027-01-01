import { describe, expect, it } from "vitest";
import { createQueue, enqueue, getQueue } from "./queue.js";
import { MusicService } from "./service.js";
import type { QueuedTrack } from "./types.js";
import type { Client } from "discord.js";

function track(title: string): QueuedTrack {
  return {
    encoded: `encoded-${title}`,
    title,
    uri: null,
    author: "VELORA Test Artist",
    durationMs: 180_000,
    requesterId: "test-user"
  };
}

describe("guild queue", () => {
  it("creates and retrieves an independent queue with safe defaults", () => {
    const guildId = `queue-create-${crypto.randomUUID()}`;
    const queue = createQueue(guildId, "text-1", "voice-1");

    expect(getQueue(guildId)).toBe(queue);
    expect(queue).toMatchObject({
      tracks: [],
      current: null,
      textChannelId: "text-1",
      voiceChannelId: "voice-1",
      isAdvancing: false,
      loopMode: "off",
      autoplay: false,
      autoplayCount: 0
    });
  });

  it("keeps enqueued tracks in the order they were added", () => {
    const guildId = `queue-order-${crypto.randomUUID()}`;
    const queue = createQueue(guildId, "text-2", "voice-2");

    enqueue(queue, track("First"));
    enqueue(queue, track("Second"));

    expect(queue.tracks.map(({ title }) => title)).toEqual(["First", "Second"]);
  });
});

describe("music service queue controls", () => {
  it("removes the requested upcoming track and rejects invalid positions", () => {
    const guildId = `queue-remove-${crypto.randomUUID()}`;
    const queue = createQueue(guildId, "text-3", "voice-3");
    enqueue(queue, track("First"));
    enqueue(queue, track("Second"));
    const service = new MusicService({} as Client, null);

    expect(service.removeFromQueue(guildId, 2).title).toBe("Second");
    expect(queue.tracks.map(({ title }) => title)).toEqual(["First"]);
    expect(() => service.removeFromQueue(guildId, 0)).toThrow(
      "Choose a position between 1 and 1."
    );
  });

  it("moves an upcoming track to the requested position", () => {
    const guildId = `queue-move-${crypto.randomUUID()}`;
    const queue = createQueue(guildId, "text-4", "voice-4");
    enqueue(queue, track("First"));
    enqueue(queue, track("Second"));
    enqueue(queue, track("Third"));
    const service = new MusicService({} as Client, null);

    service.moveInQueue(guildId, 3, 1);

    expect(queue.tracks.map(({ title }) => title)).toEqual([
      "Third",
      "First",
      "Second"
    ]);
  });

  it("clears only upcoming tracks and preserves the current track", () => {
    const guildId = `queue-clear-${crypto.randomUUID()}`;
    const queue = createQueue(guildId, "text-5", "voice-5");
    queue.current = track("Now playing");
    enqueue(queue, track("Next"));
    enqueue(queue, track("Later"));
    const service = new MusicService({} as Client, null);

    expect(service.clearUpcoming(guildId)).toBe(2);
    expect(queue.tracks).toEqual([]);
    expect(queue.current?.title).toBe("Now playing");
  });
});
