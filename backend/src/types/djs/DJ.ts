export interface CreateDJData {
  djName: string;
  characterPath: string;
  trackId: number;
}

export interface UpdateDJData {
  djName?: string;
  characterPath?: string;
  score?: number;
  ranking?: number;
}
