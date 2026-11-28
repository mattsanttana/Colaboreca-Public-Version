import type { voteValues } from '../../types/votes/Vote';

export interface CreateVoteRequest {
  musicURI: string | undefined;
  vote: voteValues;
}

export interface VoteRecord {
  id: number;
  djId: number;
  musicId: number;
  vote: voteValues;
  trackId: number;
}
