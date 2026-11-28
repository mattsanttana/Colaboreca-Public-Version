import DJModel from '../../models/djs/DJModel';
import MusicModel from '../../models/tracks/MusicModel';
import VoteModel from '../../models/votes/VoteModel';
import PlaybackQueryService from '../playback/PlaybackQueryService';
import JWT from '../../utils/auth/JWT';

export default class VoteQueryService {
  constructor(
    private voteModel: VoteModel = new VoteModel(),
    private djModel: DJModel = new DJModel(),
    private musicModel: MusicModel = new MusicModel(),
    private playbackService: PlaybackQueryService = new PlaybackQueryService(),
  ) { }

  // Método para verificar se o DJ já votou na música atual
  async verifyIfDJHasAlreadVoted( authorization: string ) {
    try {
      const token = authorization.split( ' ' )[1]; // Pega o token do cabeçalho

      const decoded = JWT.verify( token ); // Decodifica o token

      // Se o token for inválido, retorna uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const dj = await this.djModel.findOne( { id: decoded.id } ); // Busca o DJ

      // Se o DJ não for encontrado, retorna uma mensagem de erro
      if ( !dj ) {
        return { status: 'UNAUTHORIZED', data: { message: 'DJ not found' } }; // Retorna uma mensagem de erro
      }

      const music = await this.playbackService.findDJAddedCurrentMusic( decoded.trackId ); // Busca a música atual

      // Se a música não for encontrada, retorna uma mensagem de erro
      if ( 'musicId' in music.data && ( !music.data.musicId || music.data.addedBy === dj?.djName ) ) {
        return {
          status: 'UNAUTHORIZED',
          data: { message: 'The song was added for currently DJ, or was not added by track DJ' },
        };
      }

      // Verifica se a música contém o musicId (ou se não ela foi adicionada pelo aplicativo)
      if ( 'addedByApp' in music.data && !music.data.addedByApp ) {
        const response = await this.voteModel.findOne( { djId: decoded.id, musicId: music.data.musicId } ); // Busca o voto do DJ

        // Se o voto não for encontrado, retorna uma mensagem de que o DJ ainda não votou
        if ( !response ) {
          return { status: 'OK', data: { message: 'The DJ has not yet voted on the current song' } };
        }

        return { status: 'UNAUTHORIZED', data: { message: 'The DJ has already voted' } }; // Retorna uma mensagem de que o DJ já votou
      }

      return { status: 'UNAUTHORIZED', data: { message: 'Music added by app' } }; // Retorna uma mensagem de que a música foi adicionada pelo aplicativo
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  // Método para pegar todos os votos de uma música
  async getAllVotesForThisMusic( trackId: number, musicURI: string ) {
    try {
      const musics = await this.musicModel.findAll( { musicURI, trackId } ); // Busca todas as músicas com a URI

      // Se a música não for encontrada, retorna uma mensagem de erro
      if ( !musics || musics.length === 0 ) {
        return { status: 'OK', data: { message: 'Music not found' } };
      }

      const music = musics.find( ( candidateMusic ) => candidateMusic.pointsApllied === false ); // Busca a música que não teve seus pontos aplicados

      // Se a música não for encontrada, retorna uma mensagem de erro
      if ( !music || !music.id ) {
        return { status: 'OK', data: { message: 'Music not found' } };
      }

      const voteValues = music?.votes?.map( ( candidateVote ) => candidateVote.vote ); // Pega os valores dos votos

      return { status: 'OK', data: { voteValues } }; // Retorna os valores dos votos com o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      return { status: 'ERROR', data: { message: 'An error occurred' } };
    }
  }
}
