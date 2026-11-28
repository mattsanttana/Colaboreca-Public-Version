import type { Vote } from '../../types/votes/Vote';

export interface CreateVoteRequest {
  musicURI: string;
  vote: Vote;
}
