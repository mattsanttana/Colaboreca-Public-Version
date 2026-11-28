import axios from 'axios';

export default class SpotifyAuthActions {
  private static accessTokenCache = new Map<string, { token: string; expiresAt: number }>();

  static invalidateAccessToken( refreshToken: string ) {
    this.accessTokenCache.delete( refreshToken );
  }

  static async getAccessToken( code: string ) {
    try {
      const clientId = process.env.COLABORECA_API_CLIENT_ID; // ID do cliente
      const clientSecret = process.env.COLABORECA_API_CLIENT_SECRET; // Chave secreta

      // Configurações do corpo da requisição
      const bodySettings = {
        grant_type: 'authorization_code', // Tipo de concessão
        code, // Código de autorização
        redirect_uri: 'http://127.0.0.1:5173/login', // URL de redirecionamento
      };

      const body = new URLSearchParams( Object.entries( bodySettings ) ).toString(); // Transformar o corpo em uma string

      // Requisição para pegar o token de acesso
      const response = await axios.post( 'https://accounts.spotify.com/api/token', body, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded', // Tipo de conteúdo
          Authorization: `Basic ${btoa( clientId + ':' + clientSecret )}`, // Credenciais de autenticação
        },
      } );

      // Se a resposta não for 200, exibir o erro
      if ( response.status !== 200 ) {
        console.log( 'Error response from Spotify:', response.status );
        return;
      }

      return response.data.refresh_token; // Retornar o token de acesso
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

  static async refreshAccessToken( refreshToken: string ): Promise<string> {
    try {
      const cachedToken = this.accessTokenCache.get( refreshToken );
      if ( cachedToken && cachedToken.expiresAt > Date.now() ) {
        return cachedToken.token;
      }

      const clientId = process.env.COLABORECA_API_CLIENT_ID; // ID do cliente
      const clientSecret = process.env.COLABORECA_API_CLIENT_SECRET; // Chave secreta

      // Configurações do corpo da requisição
      const bodySettings = {
        grant_type: 'refresh_token', // Tipo de concessão
        refresh_token: refreshToken, // Token de atualização
      };

      const body = new URLSearchParams( Object.entries( bodySettings ) ).toString(); // Transformar o corpo em uma string

      // Requisição para atualizar o token de acesso
      const response = await axios.post( 'https://accounts.spotify.com/api/token', body, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded', // Tipo de conteúdo
          Authorization: `Basic ${btoa( clientId + ':' + clientSecret )}`, // Credenciais de autenticação
        },
      } );

      // Se a resposta não for 200, exibir o erro
      if ( response.status !== 200 ) {
        throw new Error( `Spotify token refresh failed with status ${response.status}` );
      }

      const accessToken = response.data.access_token;
      const expiresIn = Number( response.data.expires_in );

      if ( typeof accessToken !== 'string' ) {
        throw new Error( 'Spotify did not return an access token' );
      }

      if ( Number.isFinite( expiresIn ) && expiresIn > 0 ) {
        this.accessTokenCache.set( refreshToken, {
          token: accessToken,
          expiresAt: Date.now() + Math.max( expiresIn - 60, 1 ) * 1000,
        } );
      }

      return accessToken; // Retornar o token de acesso
    } catch ( error ) {
      console.error( error );
      throw error instanceof Error ? error : new Error( 'Unknown Spotify token refresh error' );
    }
  }
}
