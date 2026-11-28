export type Vote = 'very_good' | 'good' | 'normal' | 'bad' | 'very_bad';

export interface CreateVoteData {
  djId: number;
  musicId: number;
  vote: Vote;
  trackId: number;
}
