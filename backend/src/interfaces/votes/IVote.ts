import { Identifiable } from '../../types/shared/Common';
import type { Vote } from '../../types/votes/Vote';

// Interface do modelo de voto
export interface IVote extends Identifiable {
  djId: number; // ID do DJ
  musicId: number; // ID da música
  vote: Vote; // Voto
  trackId: number; // ID da pista
}