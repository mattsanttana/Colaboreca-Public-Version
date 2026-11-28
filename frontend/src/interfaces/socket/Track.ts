import type { DJ } from '../../types/djs/DJ';

export interface TrackUpdatedSocketEvent {
  trackName: string;
  queueOpen: boolean;
  maxSongsPerDJ: number;
  veryBadVotesToSkip: number;
}

export interface TrackDeletedSocketEvent {
  trackId: number;
}

export interface DJCreatedSocketEvent {
  dj: DJ;
}

export type DJUpdatedSocketEvent = DJ | { djId: number };

export interface DJDeletedSocketEvent {
  id: number;
}

export interface MusicPointsAppliedSocketEvent {
  trackId: number;
  musicId: number;
  djId: number;
}
