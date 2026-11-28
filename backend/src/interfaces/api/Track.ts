export interface CreateTrackRequest {
  trackName: string;
  djName: string;
  characterPath: string;
  code: string;
  queueOpen: boolean;
  maxSongsPerDJ: number;
  veryBadVotesToSkip: number;
}

export interface UpdateTrackRequest {
  trackName: string;
  queueOpen: boolean;
  maxSongsPerDJ: number;
  veryBadVotesToSkip: number;
}
