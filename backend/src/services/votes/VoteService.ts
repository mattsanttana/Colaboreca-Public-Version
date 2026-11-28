import { Vote } from '../../types/votes/Vote';
import MusicModel from '../../models/tracks/MusicModel';
import TrackModel from '../../models/tracks/TrackModel';
import VoteModel from '../../models/votes/VoteModel';
import PlaybackQueryService from '../playback/PlaybackQueryService';
import JWT from '../../utils/auth/JWT';
import { getSocket } from '../../utils/socket/socketIO';
import SpotifyActions from '../../utils/spotify/SpotifyActions';
import socketRooms from '../../utils/socket/socketRooms';
import { NewVoteSocketEvent } from '../../interfaces/socket/SocketEvents';

export default class VoteService {
  constructor(
    private voteModel: VoteModel = new VoteModel(),
    private musicModel: MusicModel = new MusicModel(),
    private trackModel: TrackModel = new TrackModel(),
    private playbackService: PlaybackQueryService = new PlaybackQueryService(),
  ) { }

  // Método para criar um voto
  async createVote( authorization: string, musicURI: string, vote: Vote ) {
    const io = getSocket(); // Pega o socket

    try {
      const token = authorization.split( ' ' )[1]; // Pega o token do cabeçalho
      const decoded = JWT.verify( token ); // Decodifica o token

      // Se o token for inválido, desfaz a transação e retorna uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const musics = await this.musicModel.findAll( { musicURI, trackId: decoded.trackId } ); // Busca todas as músicas com a URI

      const music = musics.find( ( candidateMusic ) => candidateMusic.pointsApllied === false ); // Busca a música que não teve seus pontos aplicados

      // Se a música não for encontrada, retorna uma mensagem de erro
      if ( !music || !music.id ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Music not found' } };
      }

      const alreadyVoted = music?.votes?.some( ( candidateVote ) => candidateVote.djId === decoded.id ); // Verifica se o DJ já votou

      // Se o DJ já votou retorna uma mensagem de erro
      if ( alreadyVoted ) {
        return { status: 'UNAUTHORIZED', data: { message: 'This DJ has already voted' } };
      }

      const response = await this.voteModel.create( { djId: decoded.id, musicId: music.id, vote, trackId: decoded.trackId } ); // Cria o voto

      // Se o voto não for criado retorna uma mensagem de erro
      if ( !response ) {
        return { status: 'ERROR', data: { message: 'An error occurred' } };
      }

      const track = await this.trackModel.findOne( { id: decoded.trackId } );
      const veryBadVotesToSkip = track?.veryBadVotesToSkip ?? 0;

      if ( vote === 'very_bad' && veryBadVotesToSkip > 0 ) {
        const veryBadVotes = await this.voteModel.findAll( {
          musicId: music.id,
          vote: 'very_bad',
        } );

        if ( veryBadVotes.length >= veryBadVotesToSkip && track ) {
          const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken );

          if ( spotifyToken ) {
            await SpotifyActions.skipTrack( spotifyToken );
          }
        }
      }

      const voteEvent: NewVoteSocketEvent = response;
      io.to( socketRooms.track( decoded.trackId ) ).emit( 'new vote', voteEvent ); // Emite um evento de novo voto

      return { status: 'OK', data: response }; // Retorna o voto criado
    } catch ( error ) {
      // Em caso de erro, rollback a transação, exibe o erro e retorna uma mensagem de erro
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }
}
