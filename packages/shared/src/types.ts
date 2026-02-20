// Shared type definitions for PitchCaps

export interface Session {
  id: string;
  startedAt: number; // milliseconds since epoch
  endedAt?: number;
  source: "mic";
  language: "auto" | "en" | "zh";
  settingsSnapshot: OverlaySettings;
}

export interface Segment {
  id: string;
  sessionId: string;
  tStartMs: number; // relative to session start
  tEndMs: number;
  text: string;
  isFinal: boolean;
  lang?: string;
  translation?: string;
  confidence?: number;
}

export interface OverlaySettings {
  fontSize: number; // pixels
  opacity: number; // 0-1
  maxLines: number; // 2-10
  bilingualMode: boolean;
  backgroundColor: string;
  textColor: string;
}

export interface WebSocketConfig {
  type: "config";
  language: "auto" | "en" | "zh";
  sample_rate: number; // 16000
}

export interface WebSocketTranscriptPartial {
  type: "transcript.partial";
  text: string;
  tStartMs: number;
  tEndMs: number;
  isFinal: false;
}

export interface WebSocketTranscriptFinal {
  type: "transcript.final";
  text: string;
  tStartMs: number;
  tEndMs: number;
  isFinal: true;
}

export interface WebSocketError {
  type: "error";
  message: string;
  code: string;
}

export type WebSocketMessage =
  | WebSocketConfig
  | WebSocketTranscriptPartial
  | WebSocketTranscriptFinal
  | WebSocketError;
