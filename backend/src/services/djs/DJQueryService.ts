import DJModel from '../../models/djs/DJModel';
import JWT from '../../utils/auth/JWT';

export default class DJQueryService {
  constructor( private djModel: DJModel = new DJModel() ) { }

  async findDJData( authorization: string ) {
    try {
      const token = authorization.split( ' ' )[1];
      const decoded = JWT.verify( token );

      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const djs = await this.djModel.findAll( { trackId: decoded.trackId } );
      const dj = djs.find( ( candidate ) => candidate.id === decoded.id );

      return { status: 'OK', data: { dj, djs } };
    } catch ( error ) {
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      }
      return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
    }
  }

  async findAllDJsForTrack( trackId: number ) {
    try {
      const djs = await this.djModel.findAll( { trackId } );

      if ( !djs ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      return { status: 'OK', data: djs };
    } catch ( error ) {
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      }
      return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
    }
  }

  async findDJById( djId: number, trackId: number ) {
    try {
      const dj = await this.djModel.findOne( { id: djId, trackId } );

      if ( !dj ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      return { status: 'OK', data: dj };
    } catch ( error ) {
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      }
      return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
    }
  }

  async verifyIfTheDJIsTheProfileOwner( id: number, authorization: string ) {
    try {
      const token = authorization.split( ' ' )[1];
      const decoded = JWT.verify( token );

      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      if ( id !== decoded.id ) {
        return {
          status: 'UNAUTHORIZED',
          data: { message: 'This DJ is not the owner of this profile' },
        };
      }

      const dj = await this.djModel.findOne( { id: decoded.id } );

      if ( !dj ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      return { status: 'OK', data: { message: 'This DJ is the owner this profile' } };
    } catch ( error ) {
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      }
      return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
    }
  }
}
