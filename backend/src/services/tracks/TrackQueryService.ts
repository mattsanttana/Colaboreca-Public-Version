import TrackModel from '../../models/tracks/TrackModel';
import JWT from '../../utils/auth/JWT';

export default class TrackQueryService {
  constructor( private trackModel: TrackModel = new TrackModel() ) { }

  // Método para buscar uma pista pelo ID
  async findTrackById( id: number ) {
    try {
      const response = await this.trackModel.findOne( { id } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retorne uma mensagem de erro
      if ( !response ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      return { status: 'OK', data: response }; // Retornar a pista com o status correspondente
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

  // Método parar verificar se o dispositivo já tem uma pista criada
  async verifyIfTrackAlreadyBeenCreated( authorization: string ) {
    try {
      const token = authorization.split( ' ' )[1]; // Obter o token do cabeçalho de autorização
      const decoded = JWT.verify( token ); // Verificar se o token é válido

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const track = await this.trackModel.findOne( { id: decoded.trackId } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retorne uma mensagem de pista não encontrada
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      return { status: 'OK', data: track.id };  // Retornar o ID da pista com o status correspondente
    } catch ( error ) {
      console.error( error );
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  // Método para verificar o acesso à pista
  async verifyTrackAccess( id: number, authorization: string ) {
    try {
      const token = authorization.split( ' ' )[1]; // Obter o token do cabeçalho de autorização
      const decoded = JWT.verify( token ); // Verificar se o token é válido

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      // Se o ID do token for diferente do ID da pista, retorne uma mensagem de erro
      if ( decoded.trackId !== id ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Unauthorized' } };
      }

      return { status: 'OK', data: { message: 'Authorized' } }; // Retornar uma mensagem de sucesso com o status correspondente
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
