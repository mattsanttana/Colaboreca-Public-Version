export interface CreateDJRequest {
  djName: string;
  characterPath: string;
  trackId: number;
}

export interface UpdateDJRequest {
  djName?: string;
  characterPath?: string;
}
