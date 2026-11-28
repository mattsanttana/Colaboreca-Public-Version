import axios from 'axios';
import { GetTopTracksInBrazilResponse, GetTrackBySearchResponse } from '../../interfaces/spotify_response/SpotifyResponse';

export default class SpotifyCatalogActions {
  static async getCurrentUser( token: string ) {
    try {
      // Requisição para pegar o usuário atual
      const response = await axios.get( 'https://api.spotify.com/v1/me', {
        headers: {
          Authorization: `Bearer ${token}`, // Token de acesso
        },
      } );

      return response.data; // Retornar os dados do usuário
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( 'Erro do matt: ', error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: `Erro ao tentar buscar o usuário: ${error.message}` } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  static async getTopTracksInBrazil( token: string ) {
    const primaryPlaylistUrl = 'https://api.spotify.com/v1/playlists/6MPUh2rB69qaT1guwSMOq7/tracks'; // URL da playlist principal
    const alternativePlaylistUrl = 'https://api.spotify.com/v1/playlists/2GC6fiCd3at4dq00nOAiF1/tracks'; // URL da playlist alternativa

    const fetchTracks = async ( url: string ) => {
      try {
        // Função para buscar as músicas mais tocadas
        const response = await axios.get<GetTopTracksInBrazilResponse>( url, {
          headers: {
            Authorization: `Bearer ${token}`, // Token de acesso
          },
        } );

        // Se a resposta não for 200, exibir o erro
        if ( response.status !== 200 ) {
          console.log( 'Error response from Spotify:', response.data );
          return null;
        }

        return response.data.items.map( ( item ) => item.track ); // Retornar as músicas
      } catch ( error ) {
        // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
        if ( axios.isAxiosError( error ) ) {
          console.log( 'Error fetching top tracks:', error.response?.data || error.message );

          // Verifica se o erro é um timeout do Spotify
          if ( error.response?.headers ) {
            const retryAfter = error.response.headers['retry-after']; // Pegar o cabeçalho Retry-After
            // Se o cabeçalho Retry-After existir, exibir a mensagem de erro
            if ( retryAfter ) {
              const retryAfterSeconds = parseInt( retryAfter, 10 ); // Converter o valor para inteiro
              const hours = Math.floor( retryAfterSeconds / 3600 ); // Calcular as horas
              const minutes = Math.floor( ( retryAfterSeconds % 3600 ) / 60 ); // Calcular os minutos
              const seconds = retryAfterSeconds % 60; // Calcular os segundos
              console.log( `Retry-After header value: ${retryAfter} seconds` ); // Exibir a mensagem de erro
              // Exibir o tempo de espera
              console.log(
                `You need to wait ${hours} hours, ${minutes} minutes, 
                and ${seconds} seconds before making new requests.`,
              );
            }
          }
        } else {
          console.log( 'Unexpected error:', error );
        }
        return null;
      }
    };

    // Tentar buscar a playlist principal
    let tracks = await fetchTracks( primaryPlaylistUrl );

    // Se a playlist principal estiver indisponível, tentar a playlist alternativa
    if ( !tracks ) {
      console.log( 'Primary playlist unavailable, trying alternative playlist...' );
      tracks = await fetchTracks( alternativePlaylistUrl );
    }

    return tracks; // Retornar as músicas
  }

  static async getTrackBySearch( token: string, query: string ) {
    try {
      // Requisição para buscar uma música por nome
      const response = await axios.get<GetTrackBySearchResponse>(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent( query )}&type=track&limit=50&market=BR`, {
          headers: {
            Authorization: `Bearer ${token}`, // Token de acesso
          },
        } );

      // Se a resposta não for 200, exibir o erro
      if ( response.status !== 200 ) {
        console.log( 'Error response from Spotify:', response.data );
        return;
      }

      return response.data.tracks.items; // Retornar as músicas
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
