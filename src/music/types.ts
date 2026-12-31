export interface QueuedTrack {
  encoded: string;
  title: string;
  uri: string | null;
  author: string;
  durationMs: number;
  requesterId: string;
}

export interface GuildQueue {
  tracks: QueuedTrack[];
  current: QueuedTrack | null;
  textChannelId: string;
  voiceChannelId: string;
  isAdvancing: boolean;
  loopMode: "off" | "track" | "queue";
  autoplay: boolean;
  autoplayCount: number;
}
