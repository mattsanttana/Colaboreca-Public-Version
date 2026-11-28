import { Identifiable } from '../../types/shared/Common';

// Interface do modelo de DJ
export interface IDJ extends Identifiable {
  djName: string; // Nome do DJ
  characterPath: string; // Caminho da imagem do personagem
  score: number; // Pontuação do DJ
  ranking: number; // Ranking do DJ
  trackId: number; // ID da pista
  isModerator?: boolean;
  chatTimeoutUntil?: Date | null;
  queueTimeoutUntil?: Date | null;
}