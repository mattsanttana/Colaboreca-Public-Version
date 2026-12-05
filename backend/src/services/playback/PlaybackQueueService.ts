import { Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import { Music } from '../../interfaces/spotify_response/SpotifyResponse';
import MusicModel from '../../models/tracks/MusicModel';
import TrackModel from '../../models/tracks/TrackModel';
import JWT from '../../utils/auth/JWT';
import PlaybackActions from '../../utils/playback/PlaybackActions';
import { getSocket } from '../../utils/socket/socketIO';
import SpotifyActions from '../../utils/spotify/SpotifyActions';
import socketRooms from '../../utils/socket/socketRooms';
import { AddMusicToQueueData } from '../../types/tracks/Track';
import { QueueUpdatedSocketEvent } from '../../interfaces/socket/SocketEvents';
import { SpotifyPlayerError } from '../../utils/spotify/SpotifyPlayerActions';

export default class PlaybackQueueService {
  constructor(
    private musicModel: MusicModel = new MusicModel(),
    private sequelize: Sequelize = new Sequelize( config ),
    private trackModel: TrackModel = new TrackModel(),
  ) { }

  // Método para adicionar uma música à fila
  async addTrackToQueue(
    trackId: number,
    musicData: AddMusicToQueueData,
    authorization: string,
  ) {
    const transaction = await this.sequelize.transaction(); // Iniciar uma transação
    const { cover, name, artists, musicURI } = musicData; // Desestruturar os dados da música

    try {
      const token = authorization.split( ' ' )[1]; // Separar o token do cabeçalho de autorização
      const decoded = JWT.verify( token ); // Verificar o token

      // Se o token não for válido, retornar um erro
      if ( typeof decoded === 'string' ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const track = await this.trackModel.findOne( { id: trackId }, { transaction } ); // Buscar os dados da pista

      // Se os dados da pista não forem encontrados, retornar um erro
      if ( !track ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'Track not found' } };
      }

      const dj = track.djs.find( ( candidate ) => candidate.id === decoded.id ); // Buscar o DJ

      // Se o DJ não for encontrado, retornar um erro
      if ( !dj ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'DJ not found' } };
      }

      if ( dj.queueTimeoutUntil && new Date( dj.queueTimeoutUntil ).getTime() > Date.now() ) {
        await transaction.rollback();
        return {
          status: 'FORBIDDEN',
          data: {
            message: 'You are timed out from adding songs to the queue',
            timeoutUntil: dj.queueTimeoutUntil,
          },
        };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      const currentQueue = await SpotifyActions.getQueue( spotifyToken ); // Buscar a fila de músicas do Spotify
      if ( !currentQueue || !Array.isArray( currentQueue.queue ) ) {
        throw new SpotifyPlayerError( 'Spotify queue response is invalid' );
      }

      const currentQueueURIs = currentQueue?.queue?.map( ( queuedTrack: Music ) => queuedTrack.uri ) ?? []; // Buscar as URIs das músicas na fila

      // Verificar se a música já está na fila ou se está tocando no momento
      const isMusicAlreadyInQueue = currentQueueURIs.includes( musicURI ) ||
        currentQueue.currently_playing?.uri === musicURI;
      // Se a música já estiver na fila ou estiver tocando no momento, retornar um erro
      if ( isMusicAlreadyInQueue ) {
        await transaction.rollback();
        return { status: 'CONFLICT', data: { message: 'Music is already in queue or currently playing' } };
      }

      if ( track.queueOpen === false ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'Queue is closed' } };
      }

      // Verificar se o limite de músicas por DJ foi atingido
      const djMusicCount = await this.musicModel.count( { djId: dj.id, trackId, pointsApllied: false }, { transaction } );

      // Se o DJ já tiver o limite de músicas na fila que ainda não foram tocadas, retornar um erro
      if ( track.maxSongsPerDJ !== 0 && djMusicCount >= track.maxSongsPerDJ ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'DJ already has the maximum number of songs in the queue' } };
      }

      const addedToQueue = await SpotifyActions.addTrackToQueue( spotifyToken, musicURI ); // Adicionar a música à fila do Spotify

      // Se a música não for adicionada à fila, retornar um erro
      if ( !addedToQueue ) {
        await transaction.rollback();
        return { status: 'NOT_FOUND', data: { message: 'Player command failed: No active device found' } };
      }

      // Criar a música na fila
      const response = await this.musicModel.create( {
        cover,
        name,
        artists,
        musicURI,
        djId: dj.id as number,
        trackId: trackId,
      }, { transaction } );

      // Se a música não for criada, retornar um erro
      if ( !response ) {
        await transaction.rollback();
        return { status: 'Error', data: { message: 'An error occurred' } };
      }

      await this.trackModel.update( { updatedAt: new Date() }, { id: trackId }, { transaction } ); // Atualizar a pista

      await transaction.commit(); // Confirmar a transação

      try {
        const spotifyQueue = await SpotifyActions.getQueue( spotifyToken ); // Buscar a fila de músicas do Spotify atualizada
        if ( !spotifyQueue || !Array.isArray( spotifyQueue.queue ) ) {
          throw new Error( 'Spotify queue refresh failed after adding the track' );
        }

        const colaborecaQueue = await this.musicModel.findAll( { trackId } ); // Buscar a fila de músicas do Colaboreca atualizada
        const queue = PlaybackActions.getQueue( spotifyQueue, colaborecaQueue, track.djs, track.trackName, track.ownerDjId ); // Construir a fila completa

        const queueUpdatedEvent: QueueUpdatedSocketEvent = {
          queue,
          spotifyQueue: spotifyQueue.queue,
        };
        getSocket().to( socketRooms.track( trackId ) ).emit( 'queue updated', queueUpdatedEvent ); // Emitir um evento de atualização da fila
      } catch ( error ) {
        console.error( 'Track was added, but the queue update could not be published:', error );
      }

      return { status: 'OK', data: response }; // Retornar a música criada e o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, rollback a transação, exiba no console e retorne uma mensagem de erro
      await transaction.rollback();
      console.error( error );
      if ( error instanceof SpotifyPlayerError ) {
        const playerUnavailable = error.statusCode === 404 || error.statusCode === undefined;
        return {
          status: playerUnavailable ? 'SERVICE_UNAVAILABLE' : 'BAD_GATEWAY',
          data: {
            code: playerUnavailable ? 'SPOTIFY_PLAYER_INACTIVE' : 'SPOTIFY_REQUEST_FAILED',
            message: playerUnavailable
              ? 'Spotify player is inactive or unavailable'
              : 'Spotify request failed',
          },
        };
      }

      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }
}
