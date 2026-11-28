import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import SequelizeDJ from '../../database/models/SequelizeDJ';
import JWT from '../auth/JWT';
import socketRooms from './socketRooms';
import {
  DJTypingSocketEvent,
  JoinTrackSocketEvent,
  LeaveTrackSocketEvent,
  TypingSocketEvent,
} from '../../interfaces/socket/SocketEvents';

let io: SocketIOServer; // Instância do Socket.io

// Inicializar o Socket.io
export const initSocket = ( server: HTTPServer, refreshTrack?: ( trackId: number ) => Promise<void> ) => {
  // Configurações do Socket.io
  io = new SocketIOServer( server, {
    cors: {
      origin: '*', // Permitir todas as origens
      methods: [ 'GET', 'POST' ], // Permitir apenas métodos GET e POST
    },
    transports: [ 'websocket', 'polling' ], // Permitir apenas WebSocket e Polling
  } );

  // Criação de eventos
  io.on( 'connection', ( socket ) => {
    socket.on( 'joinTrack', async ( data: JoinTrackSocketEvent ) => {
      const trackId = Number( data?.trackId );
      if ( !Number.isInteger( trackId ) || typeof data?.token !== 'string' ) return;

      const decoded = JWT.verify( data.token );
      if (
        typeof decoded === 'string' ||
        Number( decoded.trackId ) !== trackId ||
        !Number.isInteger( Number( decoded.id ) )
      ) {
        return;
      }

      const dj = await SequelizeDJ.findOne( {
        where: { id: Number( decoded.id ), trackId },
      } );
      if ( !dj || dj.id === undefined ) return;

      await socket.join( socketRooms.track( trackId ) );
      await socket.join( socketRooms.djPlayback( trackId, Number( decoded.id ) ) );
      await socket.join( socketRooms.generalChat( trackId ) );
      await socket.join( socketRooms.directChat( trackId, Number( decoded.id ) ) );

      if ( refreshTrack ) {
        void refreshTrack( trackId ).catch( ( error ) => {
          console.error( `Failed to refresh playback for track ${trackId}:`, error );
        } );
      }
    } );

    socket.on( 'leaveTrack', ( data: LeaveTrackSocketEvent ) => {
      const trackId = Number( data?.trackId );
      if ( !Number.isInteger( trackId ) || typeof data?.token !== 'string' ) return;

      const decoded = JWT.verify( data.token );
      if (
        typeof decoded === 'string' ||
        Number( decoded.trackId ) !== trackId ||
        !Number.isInteger( Number( decoded.id ) )
      ) {
        return;
      }

      void socket.leave( socketRooms.track( trackId ) );
      void socket.leave( socketRooms.djPlayback( trackId, Number( decoded.id ) ) );
      void socket.leave( socketRooms.generalChat( trackId ) );
      void socket.leave( socketRooms.directChat( trackId, Number( decoded.id ) ) );
    } );

    // Emissão de eventos de digitação
    socket.on( 'typing', async ( data: TypingSocketEvent ) => {
      const trackId = Number( data?.trackId );
      const djId = Number( data?.djId );
      if (
        !Number.isInteger( trackId )
        || !Number.isInteger( djId )
        || !socket.rooms.has( socketRooms.djPlayback( trackId, djId ) )
      ) return;

      const dj = await SequelizeDJ.findOne( { where: { id: djId, trackId } } );

      if ( !dj ) return;

      const typingEvent: DJTypingSocketEvent = {
        ...data,
        dj: dj.get(),
      };
      socket.to( socketRooms.track( trackId ) ).emit( 'dj typing', typingEvent );
    } );

    // Disconexão do cliente
    socket.on( 'disconnect', () => {
    } );
  } );

  return io; // Retornar a instância do Socket.io
};

// Obter a instância do Socket.io
export const getSocket = () => {
  if ( !io ) {
    throw new Error( 'Socket.io não foi inicializado' ); // Se o Socket.io não foi inicializado, lançar um erro
  }

  return io; // Retornar a instância do Socket.io
};
