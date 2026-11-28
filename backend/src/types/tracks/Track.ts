export interface CreateTrackData {
  trackName: string;
  djName: string;
  characterPath: string;
  code: string;
  queueOpen: boolean;
  maxSongsPerDJ: number;
  veryBadVotesToSkip: number;
}

export interface UpdateTrackData {
  trackName: string;
  queueOpen: boolean;
  maxSongsPerDJ: number;
  veryBadVotesToSkip: number;
}

export interface UpdateTrackModelData {
  ownerDjId?: number | null;
  trackName?: string;
  queueOpen?: boolean;
  maxSongsPerDJ?: number;
  veryBadVotesToSkip?: number;
  updatedAt?: Date;
}

export interface CreateMusicData {
  cover: string;
  name: string;
  artists: string;
  musicURI: string;
  djId: number;
  trackId: number;
}

export interface AddMusicToQueueData {
  cover: string;
  name: string;
  artists: string;
  musicURI: string;
}

export type MusicQuery = {
  id?: number;
  djId?: number;
  trackId?: number;
  musicURI?: string;
  pointsApllied?: boolean;
};

export type MusicCountQuery = {
  djId?: number;
  trackId?: number;
  musicURI?: string;
  pointsApllied: boolean;
};

export interface UpdateMusicData {
  pointsApllied: boolean;
}
