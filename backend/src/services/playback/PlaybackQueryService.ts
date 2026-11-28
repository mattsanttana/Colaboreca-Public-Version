import MusicModel from '../../models/tracks/MusicModel';
import TrackModel from '../../models/tracks/TrackModel';
import PlaybackActions from '../../utils/playback/PlaybackActions';
import SpotifyActions from '../../utils/spotify/SpotifyActions';

export default class PlaybackQueryService {
  constructor(
    private musicModel: MusicModel = new MusicModel(),
    private trackModel: TrackModel = new TrackModel(),
  ) { }

  // Método para buscar o estado de reprodução atual
  async findPlaybackState( id: number ) {
    try {
      const track = await this.trackModel.findOne( { id } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      const token = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      // Se o token não for válido, retornar um erro
      if ( !token ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      const response = await SpotifyActions.getPlaybackState( token ); // Buscar o estado de reprodução atual

      // Se ocorrer um erro, retornar um erro
      if ( !response ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      return { status: 'OK', data: response.data }; // Retornar o estado de reprodução atual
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

  // Método para buscar as músicas populares no Brasil
  async findTopTracksInBrazil( trackId: number ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      const response = await SpotifyActions.getTopTracksInBrazil( spotifyToken ); // Buscar as músicas populares no Brasil

      // Se ocorrer um erro, retornar um erro
      if ( !response ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      return { status: 'OK', data: response }; // Retornar as músicas populares no Brasil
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

  // Método para buscar uma músicas pelo nome
  async findTrackBySearch( trackId: number, search: string ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      const response = await SpotifyActions.getTrackBySearch( spotifyToken, search ); // Buscar as músicas pelo nome

      // Se ocorrer um erro, retornar um erro
      if ( !response ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      return { status: 'OK', data: response }; // Retornar as músicas encontradas pelo nome informado na busca e o status correspondente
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

  // Método para buscar a fila de músicas do Colaboreca
  async findQueue( trackId: number ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar os dados da pist

      // Se os dados da pista não forem encontrados, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      // Se a fila do Spotify não for encontrada, retornar um erro
      if ( !spotifyToken ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      const spotifyQueue = await SpotifyActions.getQueue( spotifyToken ); // Buscar a fila de músicas do Spotify

      const completeQueue = PlaybackActions.getQueue( spotifyQueue, track.colaborecaQueue, track.djs, track.trackName, track.ownerDjId ); // Construir a fila completa associando DJs e músicas do Spotify

      return { status: 'OK', data: completeQueue }; // Retornar a fila completa e o status correspondente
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

  // Método pra buscar a fila de músicas do Spotify
  async findSpotifyQueue( trackId: number ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify

      const response = await SpotifyActions.getQueue( spotifyToken ); // Buscar a fila de músicas do Spotify

      // Se ocorrer um erro, retornar um erro
      if ( !response ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      return { status: 'OK', data: response.queue }; // Retornar a fila de músicas do Spotify e o status correspondente 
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

  // Método para buscar as músicas adicionadas por um DJ
  async findAddedMusicsByDJ( djId: number, trackId: number ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar os dados da pista

      // Se os dados da pista não forem encontrados, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ or Track not found' } };
      }

      const musicsAddedByDJ = await this.musicModel.findAll( { djId, trackId } );

      const musics = PlaybackActions.wasPlayed( musicsAddedByDJ ); // Separar as múiscas por tocadas ou não

      return { status: 'OK', data: musics }; // Retornar a fila completa e o status correspondente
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

  // Método para buscar a música adicionada pelo DJ que está tocando no momento
  async findDJAddedCurrentMusic( trackId: number ) {
    try {
      const track = await this.trackModel.findOne( { id: trackId } ); // Buscar os dados da pista

      // Se os dados da pista não forem encontrados, retornar um erro
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track or DJs not found' } };
      }

      const spotifyToken = await SpotifyActions.refreshAccessToken( track.spotifyToken ); // Atualizar o token do Spotify
      const spotifyQueue = await SpotifyActions.getQueue( spotifyToken ); // Buscar a fila de músicas do Spotify

      // Se a fila do Spotify não for encontrada, retornar um erro
      if ( !spotifyQueue ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid Spotify token' } };
      }

      const data = PlaybackActions.getDJAddedCurrentMusic( spotifyQueue, track.colaborecaQueue, track.djs, track.ownerDjId ); // Pegar todas as informações do DJ que adicionou a música

      return { status: 'OK', data }; // Retornar as informações da música que está tocando no momento e o status correspondente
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
}
