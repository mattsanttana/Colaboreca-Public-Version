import { Op, Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import JWT from '../../utils/auth/JWT';
import { getSocket } from '../../utils/socket/socketIO';
import SequelizeMessage from '../../database/models/SequelizeMessage';
import socketRooms from '../../utils/socket/socketRooms';
import { MessageIdsData } from '../../types/chat/Chat';
import { MessageIdsSocketEvent } from '../../interfaces/socket/SocketEvents';

export default class ChatReadService {
  constructor( private sequelize: Sequelize = new Sequelize( config ) ) { }

  async markMessagesAsRead(
    data: MessageIdsData,
    authorization: string,
  ) {
    const transaction = await this.sequelize.transaction();
    const { messageIds } = data;
    let transactionCommitted = false;

    try {
      const token = authorization.split( ' ' )[1];
      const decoded = JWT.verify( token );
      if ( typeof decoded === 'string' ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const candidateMessages = await SequelizeMessage.findAll( {
        where: {
          id: { [Op.in]: messageIds },
          trackId: decoded.trackId,
          read: false,
          djId: { [Op.ne]: decoded.id },
        },
        transaction,
      } );

      const privateMessages = candidateMessages.filter(
        ( message ) =>
          message.chatId !== null && message.receiveDJId === decoded.id,
      );
      const generalReplies = candidateMessages.filter(
        ( message ) =>
          message.chatId === null
          && message.isReply
          && typeof message.replyTo === 'number',
      );
      const repliedToMessages = generalReplies.length
        ? await SequelizeMessage.findAll( {
          where: {
            id: { [Op.in]: generalReplies.map( ( message ) => message.replyTo! ) },
            trackId: decoded.trackId,
            chatId: null,
            djId: decoded.id,
          },
          transaction,
        } )
        : [];
      const ownedReplyIds = new Set( repliedToMessages.map( ( message ) => message.id ) );
      const validGeneralReplies = generalReplies.filter(
        ( message ) => typeof message.replyTo === 'number' && ownedReplyIds.has( message.replyTo ),
      );
      const messagesToMark = [ ...privateMessages, ...validGeneralReplies ];
      const validMessageIds = messagesToMark.flatMap( ( message ) =>
        message.id === undefined ? [] : [ message.id ],
      );

      if ( validMessageIds.length > 0 ) {
        await SequelizeMessage.update(
          { read: true },
          {
            where: { id: { [Op.in]: validMessageIds }, trackId: decoded.trackId },
            transaction,
          },
        );
      }

      await transaction.commit();
      transactionCommitted = true;

      const io = getSocket();
      const senderDJIds = new Set( messagesToMark.map( ( message ) => message.djId ) );
      const readEvent: MessageIdsSocketEvent = {
        messageIds: validMessageIds,
      };
      io.to( socketRooms.directChat( decoded.trackId, decoded.id ) ).emit( 'messages marked as read', readEvent );
      senderDJIds.forEach( ( senderDJId ) => {
        const senderReadEvent: MessageIdsSocketEvent = {
          messageIds: messagesToMark
            .filter( ( message ) => message.djId === senderDJId )
            .flatMap( ( message ) =>
              message.id === undefined ? [] : [ message.id ],
            ),
        };
        io.to( socketRooms.directChat( decoded.trackId, senderDJId ) ).emit( 'messages marked as read', senderReadEvent );
      } );

      return { status: 'OK', data: { message: 'Messages marked as read' } };
    } catch ( error ) {
      if ( !transactionCommitted ) await transaction.rollback();
      console.error( error );
      return {
        status: 'ERROR',
        data: {
          message: error instanceof Error ? error.message : 'An unknown error occurred',
        },
      };
    }
  }

}
