export interface AudioEvent {
  note: string; // "C4", "A#3", or "noise"
  startTime: number; // in seconds
  duration: number; // in seconds
  velocity: number; // 0.0 to 1.0 (volume)
  preset?: string;
}

export interface Track {
  instrumentId: string;
  events: AudioEvent[];
}

export interface Score {
  tempo?: number;
  loopDuration?: number; // If set, enables wrapping for seamless looping
  tracks: Track[];
}
