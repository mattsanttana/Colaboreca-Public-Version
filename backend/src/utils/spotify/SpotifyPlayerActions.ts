import axios from 'axios';

export class SpotifyPlayerError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super( message );
    this.name = 'SpotifyPlayerError';
  }
}

export default class SpotifyPlayerActions {
  static async getPlaybackState( token: string ) {
    try {
      // Requisição para pegar o estado de reprodução
      const response = await axios.get( 'https://api.spotify.com/v1/me/player', {
        headers: {
          Authorization: `Bearer ${token}`, // Token de acesso
        },
      } );

      // Se a resposta não for 200 ou 204, exibir o erro
      if ( response.status !== 200 && response.status !== 204 ) {
        console.log( 'Error response from Spotify:', response.data );
        return;
      }

      return response; // Retornar o estado de reprodução
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      if ( axios.isAxiosError( error ) ) {
        // Verifica se o erro é um timeout do Spotify
        if ( error.response && error.response.status === 429 ) {
          const retryAfter = error.response.headers['retry-after']; // Pegar o cabeçalho Retry-After
          console.log( `Too many requests. Retry after ${retryAfter} seconds.` ); // Exibir a mensagem de erro
        } else {
          console.log( 'Axios error:', error.message );
        }
      } else {
        console.log( 'Unexpected error:', error );
      }
    }
  }

  static async getQueue( token: string ) {
    try {
      // Requisição para pegar a fila de reprodução
      const response = await axios.get( 'https://api.spotify.com/v1/me/player/queue', {
        headers: {
          Authorization: `Bearer ${token}`, // Token de acesso
        },
      } );

      // Se a resposta não for 200, exibir o erro
      if ( response.status !== 200 ) {
        console.log( 'Error response from Spotify:', response.data );
        return;
      }

      return response.data; // Retornar a fila de reprodução
    } catch ( error ) {
      const message = error instanceof Error ? error.message : 'Unknown Spotify queue error';
      const statusCode = axios.isAxiosError( error ) ? error.response?.status : undefined;
      throw new SpotifyPlayerError( message, statusCode );
    }
  }

  static async addTrackToQueue( token: string, trackURI: string ): Promise<boolean> {
    try {
      // Requisição para adicionar uma música à fila
      const response = await axios.post( 'https://api.spotify.com/v1/me/player/queue', null, {
        params: {
          uri: trackURI, // URI da música
        },
        headers: {
          Authorization: `Bearer ${token}`, // Token de acesso
        },
      } );

      return response.status >= 200 && response.status < 300;
    } catch ( error ) {
      const message = error instanceof Error ? error.message : 'Unknown Spotify queue error';
      const statusCode = axios.isAxiosError( error ) ? error.response?.status : undefined;
      throw new SpotifyPlayerError( message, statusCode );
    }
  }

  static async skipTrack( token: string ) {
    try {
      const response = await axios.put( 'https://api.spotify.com/v1/me/player/next', null, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      } );

      if ( response.status !== 204 ) {
        console.log( 'Error response from Spotify:', response.data );
        return;
      }

      return response;
    } catch ( error ) {
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }
}
