import type { IDJ } from '../djs/IDJ';
import type { ITrackQueueData } from '../tracks/ITrack';
import type { IVote } from '../votes/IVote';
import type { QueueTrack } from '../playback/Playback';
import type { Music } from '../spotify_response/SpotifyResponse';

export interface JoinTrackSocketEvent {
  trackId?: number;
  token?: string;
}

export interface LeaveTrackSocketEvent {
  trackId?: number;
  token?: string;
}

export interface TypingSocketEvent {
  trackId?: number;
  djId?: number;
  chatId?: string;
}

export interface DJTypingSocketEvent extends TypingSocketEvent {
  dj: IDJ;
}

export interface DJCreatedSocketEvent {
  dj: IDJ;
}

export interface DJIdSocketEvent {
  djId: number;
}

export type DJUpdatedSocketEvent = IDJ | DJIdSocketEvent;

export type DJDeletedSocketEvent = DJIdSocketEvent;

export interface DJRemovedSocketEvent {
  id: number;
}

export interface TrackDeletedSocketEvent {
  trackId: number;
}

export type TrackUpdatedSocketEvent = ITrackQueueData;

export interface MusicPointsAppliedSocketEvent {
  trackId: number;
  musicId: number;
  djId: number;
}

export interface ChatMessageEditedSocketEvent {
  messageId: number;
  message: string;
  previousMessage: string;
  editedAt: Date;
}

export interface ChatMessageDeletedSocketEvent {
  messageId: number;
  deletedAt: Date;
  deletedByModeration: boolean;
}

export interface MessageIdsSocketEvent {
  messageIds: Array<number | string>;
}

export interface MessageReactionUpdatedSocketEvent {
  messageId: number;
  emoji: string;
  djId: number;
  active: boolean;
  createdAt: Date | null;
}

export interface QueueUpdatedSocketEvent {
  queue: QueueTrack[];
  spotifyQueue: Music[];
}

export interface VoteEligibilityUpdatedSocketEvent {
  musicId: number | null;
  canVote: boolean;
}

export type NewVoteSocketEvent = IVote;
