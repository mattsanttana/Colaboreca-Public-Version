import { Identifiable } from '../../types/shared/Common';
import { IDJ } from '../djs/IDJ';
import { IMusic } from '../musics/IMusic';

// Interface do modelo de pista
export interface ITrack extends Identifiable {
  ownerDjId: number | null; // ID do DJ dono da pista
  trackName: string; // Nome da pista
  spotifyToken: string; // Token do Spotify
  queueOpen: boolean; // Se a fila está aberta ou não
  maxSongsPerDJ: number; // Número máximo de músicas por DJ
  veryBadVotesToSkip: number; // Número de votos negativos para pular a música
  createdAt: Date; // Data de criação
  updatedAt: Date; // Data de atualização
}

// Interface de retorno da pista com os DJs e fila
export interface ITrackQueueData {
  id: number; // ID da pista
  ownerDjId: number | null; // ID do DJ dono da pista
  trackName: string; // Nome da pista
  spotifyToken: string; // Token do Spotify
  queueOpen: boolean; // Se a fila está aberta ou não
  maxSongsPerDJ: number; // Número máximo de músicas por DJ
  veryBadVotesToSkip: number; // Número de votos negativos para pular a música
  createdAt: Date; // Data de criação
  updatedAt: Date; // Data de atualização
  djs: IDJ[]; // DJs da pista
  colaborecaQueue: IMusic[]; // Fila de músicas
}