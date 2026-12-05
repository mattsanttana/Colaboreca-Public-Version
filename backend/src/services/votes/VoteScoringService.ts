import { Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import { IDJ } from '../../interfaces/djs/IDJ';
import DJModel from '../../models/djs/DJModel';
import MusicModel from '../../models/tracks/MusicModel';
import TrackModel from '../../models/tracks/TrackModel';
import { getDJScore, updateDJsRanking } from '../../utils/scoring/applyPointsToDJ';
import { getSocket } from '../../utils/socket/socketIO';
import socketRooms from '../../utils/socket/socketRooms';
import {
  DJUpdatedSocketEvent,
  MusicPointsAppliedSocketEvent,
} from '../../interfaces/socket/SocketEvents';

export default class VoteScoringService {
  constructor(
    private sequelize: Sequelize = new Sequelize( config ),
    private djModel: DJModel = new DJModel(),
    private musicModel: MusicModel = new MusicModel(),
    private trackModel: TrackModel = new TrackModel(),
  ) { }

  // Método para aplicar os pontos ao DJ
  async applyPointsToDJ( trackId: number, musicId: number ) {
    const transaction = await this.sequelize.transaction();
    const io = getSocket(); // Pega o socket

    try {
      const musics = await this.musicModel.findAll( { trackId }, { transaction } ); // busca todas as músicas

      const music = musics.find( ( candidateMusic ) => candidateMusic.id === musicId ); // Busca a música pelo id

      // Se a música não for encontrada, desfaz a transação e retorna uma mensagem de erro
      if ( !music || !music.id ) {
        await transaction.rollback();
        return { status: 'OK', data: { message: 'Music not found' } }; // Retorna uma mensagem de erro
      }

      // Evita aplicar os pontos mais de uma vez para a mesma música.
      if ( music.pointsApllied ) {
        await transaction.rollback();
        return { status: 'OK', data: { message: 'Music points already applied' } };
      }

      // O DJ pode ter sido removido depois que a música entrou na fila. Ainda
      // assim, os bônus dos votos devem ser aplicados aos DJs existentes.
      const allDJs = await this.djModel.findAll( { trackId }, { transaction } );
      const ownerDJ = allDJs.find( dj => dj.id === music.djId );
      const votes = music.votes ?? [];
      const score = getDJScore( {
        ...music,
        votes,
        dj: ownerDJ ?? music.dj,
      } ); // Calcula o score do DJ

      if ( ownerDJ && score.newScore !== ownerDJ.score ) {
        const updateDJSCORE = await this.djModel.update( { score: score.newScore }, { id: music.djId }, { transaction } ); // Atualiza o score do DJ

        if ( !updateDJSCORE || !updateDJSCORE[0] ) {
          console.warn( `DJ ${music.djId} was removed before scoring music ${music.id}` );
        }
      }

      // Aplicar 0.50 pontos para DJs que votaram na música com o voto majoritário e 0.25 para os demais que votaram
      // Pega os votos da música
      const votingDJs = allDJs.filter( dj => votes.some( vote => vote.djId === dj.id ) ); // Filtra os DJs que votaram na música

      // Atualizar o score de todos os DJs que votaram na música
      for ( const dj of votingDJs ) {
        const djVote = votes.find( vote => vote.djId === dj.id ); // Busca o voto do DJ
        const baseScore = dj.id === ownerDJ?.id ? score.newScore : dj.score ?? 0;
        const newScore = baseScore + ( djVote?.vote && score.majorityVote.includes( djVote.vote ) ? 15 : 5 ); // Calcula o novo score

        const updateDJSCORE = await this.djModel.update( { score: newScore }, { id: dj.id }, { transaction } ); // Atualiza o score do DJ

        if ( !updateDJSCORE || !updateDJSCORE[0] ) {
          console.warn( `DJ ${dj.id} was removed before receiving vote points for music ${music.id}` );
        }
      }

      const allDJsUpdated = await this.djModel.findAll( { trackId: music.trackId }, { transaction } ); // Busca todos os DJs atualizados

      const sortedDJs = updateDJsRanking( allDJsUpdated as IDJ[], musics ); // Ordenar DJs por score (descendente) e aplicar critérios de desempate

      // Atualizar o rank de todos os DJs
      for ( let i = 0; i < sortedDJs.length; i += 1 ) {
        const newRanking = sortedDJs[i].score === 0 ? 0 : i + 1; // Calcula o novo ranking

        if ( sortedDJs[i].ranking !== newRanking ) {
          const updateDJRank = await this.djModel.update( { ranking: newRanking }, { id: sortedDJs[i].id }, { transaction } );

          if ( !updateDJRank || !updateDJRank[0] ) {
            console.warn( `DJ ${sortedDJs[i].id} was removed before ranking update` );
            continue;
          }
        }

        const djUpdated = await this.djModel.findOne( { id: sortedDJs[i].id }, { transaction } ); // Busca o DJ atualizado

        if ( !djUpdated ) {
          console.warn( `DJ ${sortedDJs[i].id} was removed before ranking notification` );
          continue;
        }

        const djUpdatedEvent: DJUpdatedSocketEvent = djUpdated;
        io.to( socketRooms.track( trackId ) ).emit( 'dj updated', djUpdatedEvent ); // Emite um evento de DJ atualizado
      }

      const updateMusicPointApplied = await this.musicModel.update( { pointsApllied: true }, { id: music.id }, { transaction } ); // Atualiza a música para que os pontos sejam aplicados

      // Se a atualização da música não for bem-sucedida, desfaz a transação e retorna uma mensagem de erro
      if ( !updateMusicPointApplied || !updateMusicPointApplied[0] ) {
        await transaction.rollback(); // Desfaz a transação
        return { status: 'OK', data: { message: 'Music points already applied' } };
      }

      await transaction.commit(); // Comita a transação
      const musicPointsAppliedEvent: MusicPointsAppliedSocketEvent = {
        trackId,
        musicId,
        djId: music.djId,
      };
      io.to( socketRooms.track( trackId ) ).emit( 'music points applied', musicPointsAppliedEvent );

      return { status: 'OK', data: { message: 'Points applied to DJ and ranking updated' } };
    } catch ( error ) {
      // Em caso de erro, rollback a transação, exibe o erro e retorna uma mensagem de erro
      if ( !( transaction as unknown as { finished?: string } ).finished ) {
        await transaction.rollback();
      }
      console.error( 'Erro ao aplicar pontos ao DJ:', error );
      return {
        status: 'ERROR',
        data: {
          message: error instanceof Error ? error.message : 'An error occurred while applying points to DJ',
        },
      };
    }
  }
}
