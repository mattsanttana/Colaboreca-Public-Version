import { Op, Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import ChatModel from '../../models/chat/ChatModel';
import MessageModel from '../../models/chat/MessageModel';
import JWT from '../../utils/auth/JWT';
import { getSocket } from '../../utils/socket/socketIO';
import socketRooms from '../../utils/socket/socketRooms';
import SequelizeMessage from '../../database/models/SequelizeMessage';
import SequelizeDJ from '../../database/models/SequelizeDJ';
import SequelizeTrack from '../../database/models/SequelizeTrack';
import { SendMessageData } from '../../types/chat/Chat';
import { ChatMessageEditedSocketEvent } from '../../interfaces/socket/SocketEvents';

// essa é classe que contém toda a lógica de negócio para o chat
export default class ChatService {
  constructor(
    // Injetar as dependências necessárias
    private sequelize: Sequelize = new Sequelize( config ),
    private chatModel: ChatModel = new ChatModel(),
    private messageModel: MessageModel = new MessageModel(),
  ) { }

  // Método para enviar mensagens
  async sendMessage( data: SendMessageData, authorization: string ) {
    const transaction = await this.sequelize.transaction(); // Iniciar uma transação
    const io = getSocket(); // Obtenha a instância do Socket.IO
    const { djId, message } = data; // Receber os dados da mensagem

    try {
      // Verificar se o token é válido
      const token = authorization.split( ' ' )[1];
      const decoded = JWT.verify( token );

      // Se o token for inválido, retornar uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const trackId = decoded.trackId; // Pegar o ID da pista
      const sender = await SequelizeDJ.findOne( {
        where: { id: decoded.id, trackId },
      } );
      if ( !sender ) {
        await transaction.rollback();
        return { status: 'UNAUTHORIZED', data: { message: 'DJ not found' } };
      }
      if ( sender.chatTimeoutUntil && sender.chatTimeoutUntil.getTime() > Date.now() ) {
        await transaction.rollback();
        return {
          status: 'FORBIDDEN',
          data: {
            message: 'You are timed out from sending chat messages',
            timeoutUntil: sender.chatTimeoutUntil,
          },
        };
      }

      let chatId: number | null = null; // Inicializar o ID do chat como nulo

      // Verificar se o chat já existe
      if ( djId ) {
        // Se o DJ ID for fornecido, verifique se o chat já existe
        const existingChat = await this.messageModel.findOne( {
          where: {
            [Op.or]: [
              { djId: djId, receiveDJId: decoded.id },
              { djId: decoded.id, receiveDJId: djId },
            ],
          },
        }, { transaction } );

        // Se o chat não existir, crie um novo
        if ( !existingChat ) {
          const newChat = await this.chatModel.create( trackId, { transaction } );

          // Se o chat não for criado, retorne uma mensagem de erro
          if ( !newChat ) {
            await transaction.rollback();
            return { status: 'ERROR', data: { message: 'An error occurred' } };
          }

          chatId = newChat.id ?? null; // Pegar o ID do chat recém-criado ou null se undefined
        } else {
          chatId = existingChat.chatId ?? null; // Se o chat existir, pegue o ID do chat existente ou null se undefined
        }
      }

      // Cria a mensagem e associa ao chatId
      const newMessage = await this.messageModel.create( {
        chatId,
        trackId,
        djId: decoded.id,
        receiveDJId: djId || null,
        message,
        createdAt: new Date(),
        isReply: data.messageToReply ? true : false,
        replyTo: data.messageToReply?.id ?? null,
      }, { transaction } );

      // Se a mensagem não for criada, retorne uma mensagem de erro
      if ( !newMessage ) {
        await transaction.rollback();
        return { status: 'ERROR', data: { message: 'An error occurred' } };
      }

      // Emitir um evento para todos os clientes conectados de que uma nova mensagem foi enviada
      if ( djId ) {
        io.to( socketRooms.directChat( trackId, djId ) ).emit( 'chat message', newMessage );
        io.to( socketRooms.directChat( trackId, decoded.id ) ).emit( 'chat message', newMessage );
      } else {
        io.to( socketRooms.generalChat( trackId ) ).emit( 'chat message', newMessage ); // Emitir um evento para o chat geral de que uma nova mensagem foi enviada
      }

      await transaction.commit(); // Commitar a transação 

      return { status: 'CREATED', data: newMessage }; // Retornar a mensagem criada com o status correspondente     
    } catch ( error ) {
      // Se ocorrer um erro, rollback a transação, exiba no console e retorne uma mensagem de erro
      await transaction.rollback();
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  async editMessage( messageId: number, content: string, authorization: string ) {
    const token = authorization.split( ' ' )[1];
    const decoded = JWT.verify( token );

    if ( typeof decoded === 'string' ) {
      return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
    }

    const transaction = await this.sequelize.transaction();
    let transactionCommitted = false;

    try {
      const message = await SequelizeMessage.findOne( {
        where: { id: messageId, trackId: decoded.trackId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      } );

      if ( !message ) {
        await transaction.rollback();
        return { status: 'NOT_FOUND', data: { message: 'Message not found' } };
      }
      if ( message.djId !== decoded.id ) {
        await transaction.rollback();
        return { status: 'FORBIDDEN', data: { message: 'Only the sender can edit this message' } };
      }
      if ( message.deletedAt ) {
        await transaction.rollback();
        return { status: 'FORBIDDEN', data: { message: 'Deleted messages cannot be edited' } };
      }
      if ( message.message === content ) {
        await transaction.rollback();
        return {
          status: 'OK',
          data: {
            messageId,
            message: message.message,
            previousMessage: message.previousMessage,
            editedAt: message.editedAt,
          },
        };
      }

      const previousMessage = message.message;
      const editedAt = new Date();
      await message.update(
        { message: content, previousMessage, editedAt },
        { transaction },
      );
      await transaction.commit();
      transactionCommitted = true;

      const update: ChatMessageEditedSocketEvent = { messageId, message: content, previousMessage, editedAt };
      const io = getSocket();
      if ( message.chatId === null ) {
        io.to( socketRooms.generalChat( message.trackId ) ).emit( 'chat message edited', update );
      } else if ( message.receiveDJId ) {
        io.to( socketRooms.directChat( message.trackId, message.djId ) )
          .to( socketRooms.directChat( message.trackId, message.receiveDJId ) )
          .emit( 'chat message edited', update );
      }

      return { status: 'OK', data: update };
    } catch ( error ) {
      if ( !transactionCommitted ) await transaction.rollback();
      console.error( error );
      return {
        status: 'ERROR',
        data: { message: error instanceof Error ? error.message : 'An unknown error occurred' },
      };
    }
  }

  // Método para buscar todas as mensagens para um DJ específico
  async findAllMessagesForThisDJ( authorization: string ) {
    try {
      // Verificar se o token é válido
      const token = authorization.split( ' ' )[1];
      const decoded = JWT.verify( token );

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const trackId = decoded.trackId; // Pegar o ID da pista
      const [ requester, track ] = await Promise.all( [
        SequelizeDJ.findOne( { where: { id: decoded.id, trackId } } ),
        SequelizeTrack.findByPk( trackId ),
      ] );
      if ( !requester || !track ) {
        return { status: 'UNAUTHORIZED', data: { message: 'DJ or track not found' } };
      }
      const canReadDeletedContent = requester.isModerator || track.ownerDjId === requester.id;

      // Buscar todas as mensagens para o DJ em questão
      const messages = await this.messageModel.findAll( {
        where: {
          trackId, // Filtrar mensagens pelo trackId
          [Op.or]: [
            { djId: decoded.id },
            { receiveDJId: decoded.id },
            { chatId: null }, // Incluir mensagens gerais
          ],
        },
        order: [ [ 'createdAt', 'ASC' ] ], // Ordenar as mensagens por data de criação
      }, undefined, true );

      const visibleMessages = messages.map( ( message ) => {
        if ( !message.deletedAt || canReadDeletedContent ) return message;
        return {
          ...message,
          message: message.deletedByModeration
            ? 'Essa mensagem foi apagada pela moderação'
            : 'Essa mensagem foi apagada pelo DJ',
          previousMessage: null,
          reactions: [],
        };
      } );

      return { status: 'OK', data: visibleMessages }; // Retornar as mensagens com o status correspondente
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
