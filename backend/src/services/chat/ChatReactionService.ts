import { Op, Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import JWT from '../../utils/auth/JWT';
import { getSocket } from '../../utils/socket/socketIO';
import SequelizeMessage from '../../database/models/SequelizeMessage';
import SequelizeMessageReaction from '../../database/models/SequelizeMessageReaction';
import socketRooms from '../../utils/socket/socketRooms';
import { MessageReactionData, ReactionMessageIdsData } from '../../types/chat/Chat';
import {
  MessageIdsSocketEvent,
  MessageReactionUpdatedSocketEvent,
} from '../../interfaces/socket/SocketEvents';

export default class ChatReactionService {
  constructor( private sequelize: Sequelize = new Sequelize( config ) ) { }

  async toggleMessageReaction( data: MessageReactionData, authorization: string ) {
    const token = authorization.split( ' ' )[1];
    const decoded = JWT.verify( token );

    if ( typeof decoded === 'string' ) {
      return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
    }

    const transaction = await this.sequelize.transaction();

    try {
      const message = await SequelizeMessage.findOne( {
        where: { id: data.messageId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      } );

      if ( !message || message.trackId !== decoded.trackId ) {
        await transaction.rollback();
        return { status: 'NOT_FOUND', data: { message: 'Message not found' } };
      }
      if ( message.deletedAt ) {
        await transaction.rollback();
        return { status: 'FORBIDDEN', data: { message: 'Deleted messages cannot receive reactions' } };
      }

      if (
        message.chatId !== null
        && message.djId !== decoded.id
        && message.receiveDJId !== decoded.id
      ) {
        await transaction.rollback();
        return { status: 'FORBIDDEN', data: { message: 'Not allowed to react to this message' } };
      }

      const existingReaction = await SequelizeMessageReaction.findOne( {
        where: {
          messageId: data.messageId,
          djId: decoded.id,
          emoji: data.emoji,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      } );

      const active = !existingReaction;
      const createdAt = new Date();

      if ( existingReaction ) {
        await existingReaction.destroy( { transaction } );
      } else {
        await SequelizeMessageReaction.create(
          {
            messageId: data.messageId,
            djId: decoded.id,
            emoji: data.emoji,
            createdAt,
            read: false,
          },
          { transaction },
        );
      }

      await transaction.commit();

      const reactionEvent: MessageReactionUpdatedSocketEvent = {
        messageId: data.messageId,
        emoji: data.emoji,
        djId: decoded.id,
        active,
        createdAt: active ? createdAt : null,
      };
      const io = getSocket();

      if ( message.chatId === null ) {
        io.to( socketRooms.generalChat( message.trackId ) ).emit(
          'message reaction updated',
          reactionEvent,
        );
      } else if ( message.receiveDJId ) {
        io.to( socketRooms.directChat( message.trackId, message.djId ) )
          .to( socketRooms.directChat( message.trackId, message.receiveDJId ) )
          .emit( 'message reaction updated', reactionEvent );
      }

      return { status: 'OK', data: reactionEvent };
    } catch ( error ) {
      await transaction.rollback();
      console.error( error );
      return {
        status: 'ERROR',
        data: {
          message: error instanceof Error ? error.message : 'An unknown error occurred',
        },
      };
    }
  }

  async markMessageReactionsAsRead(
    data: ReactionMessageIdsData,
    authorization: string,
  ) {
    const token = authorization.split( ' ' )[1];
    const decoded = JWT.verify( token );

    if ( typeof decoded === 'string' ) {
      return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
    }

    const transaction = await this.sequelize.transaction();
    let transactionCommitted = false;
    try {
      const ownMessages = await SequelizeMessage.findAll( {
        where: {
          id: { [Op.in]: data.messageIds },
          trackId: decoded.trackId,
          djId: decoded.id,
          chatId: { [Op.ne]: null },
          deletedAt: null,
        },
        attributes: [ 'id' ],
        transaction,
      } );
      const messageIds = ownMessages.flatMap( ( message ) =>
        message.id === undefined ? [] : [ message.id ],
      );

      if ( messageIds.length > 0 ) {
        await SequelizeMessageReaction.update(
          { read: true },
          {
            where: {
              messageId: { [Op.in]: messageIds },
              djId: { [Op.ne]: decoded.id },
              read: false,
            },
            transaction,
          },
        );
      }

      await transaction.commit();
      transactionCommitted = true;
      const reactionsReadEvent: MessageIdsSocketEvent = { messageIds };
      getSocket()
        .to( socketRooms.directChat( decoded.trackId, decoded.id ) )
        .emit( 'message reactions marked as read', reactionsReadEvent );
      return { status: 'OK', data: { message: 'Reactions marked as read' } };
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
