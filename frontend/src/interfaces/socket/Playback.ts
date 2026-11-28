import type { DJPlayingNow } from '../../types/djs/DJ';
import type PlayingNow from '../../types/playback/PlayingNow';
import type { TQueue } from '../../types/queue/TQueue';
import type { Music } from '../../types/spotify/SpotifySearchResponse';
import type { voteValues } from '../../types/votes/Vote';
import type { VoteRecord } from '../api/Vote';

export type NewVoteSocketEvent = VoteRecord;

export interface QueueUpdatedSocketEvent {
  queue: TQueue[];
  spotifyQueue: Music[];
}

export interface PlaybackUpdatedSocketEvent extends QueueUpdatedSocketEvent {
  trackId: number;
  playingNow: PlayingNow | null;
  djPlayingNow: DJPlayingNow | null;
  voteValues: voteValues[];
}

export interface VoteEligibilityUpdatedSocketEvent {
  musicId: number | null;
  canVote: boolean;
}
