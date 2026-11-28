import { SpotifyQueue } from '../spotify_response/SpotifyResponse';
import { Vote } from '../../types/votes/Vote';

export type VoteCounts = Record<Vote, number>;

export interface QueueTrack {
  id: string;
  cover: string;
  musicName: string;
  artists: string;
  djId: number | undefined;
  addedBy: string | undefined;
  characterPath: string | null | undefined;
}

export interface PlayedMusicSummary {
  id: number;
  cover: string;
  name: string;
  artists: string;
  wasPlayed: boolean;
  voteCounts: VoteCounts;
}

export interface CurrentMusicDJData {
  musicId: number | undefined;
  cover: string | undefined;
  musicName: string | undefined;
  artists: string[] | undefined;
  djId: number | undefined;
  addedBy: string | undefined;
  characterPath: string | null | undefined;
  addedByApp: boolean;
  spotifyQueue: SpotifyQueue;
}
