import { useEffect, type Dispatch, type SetStateAction } from 'react';
import type { Chats, Message } from '../../types/chat/Chat';
import type {
  ChatMessageDeletedSocketEvent,
  ChatMessageEditedSocketEvent,
  MessageIdsSocketEvent,
} from '../../interfaces/socket/Chat';
import type { DJUpdatedSocketEvent } from '../../interfaces/socket/Track';
import type { ChatSocketBaseOptions, UnreadMessages } from './chatSocketTypes';
import { mapMessagesToChats } from './chatSocketHelpers';
import socket from '../socket/socket';

type UseChatMessageEventsOptions = ChatSocketBaseOptions & {
  selectedChat: string | null;
  setUnreadMessages: Dispatch<SetStateAction<UnreadMessages>>;
  setInputHeight: Dispatch<SetStateAction<number>>;
};

const useChatMessageEvents = ( {
  token,
  dj,
  ownerDJId,
  selectedChat,
  chatsRef,
  setChats,
  setUnreadMessages,
  setInputHeight,
  messageActions,
}: UseChatMessageEventsOptions ) => {
  useEffect( () => {
    const handleChatMessage = async ( message: Message ) => {
      const isChatOpen =
        message.chatId == null
          ? selectedChat === 'general'
          : Number( selectedChat ) === Number( message.chatId );
      const isRecipient = Number( message.receiveDJId ) === Number( dj?.id );
      const isReplyToCurrentDJMessage =
        message.chatId == null
        && message.isReply
        && message.replyTo != null
        && chatsRef.current.general?.some(
          ( existingMessage ) =>
            existingMessage.id === message.replyTo
            && existingMessage.djId === dj?.id,
        );

      if ( isChatOpen && ( isRecipient || isReplyToCurrentDJMessage ) ) {
        await messageActions.markMessagesAsRead( [ message.id ], token );
        setUnreadMessages( ( previousUnreadMessages ) => {
          const updatedUnreadMessages = { ...previousUnreadMessages };
          delete updatedUnreadMessages[message.chatId || 'general'];
          return updatedUnreadMessages;
        } );
      }

      setChats( ( previousChats ) => {
        const chatId = message.chatId || 'general';
        return {
          ...previousChats,
          [chatId]: [
            ...( previousChats[chatId] || [] ),
            {
              id: message.id,
              chatId: message.chatId ? String( message.chatId ) : undefined,
              djId: message.djId,
              receiveDJId: message.receiveDJId,
              message: message.message,
              previousMessage: message.previousMessage,
              editedAt: message.editedAt,
              dj: message.dj,
              receiveDJ: message.receiveDJ,
              createdAt: message.createdAt,
              read: isChatOpen && ( isRecipient || isReplyToCurrentDJMessage ),
              isReply: message.isReply,
              replyTo: message.replyTo,
              reactions: message.reactions || [],
              deletedAt: message.deletedAt,
              deletedByDJId: message.deletedByDJId,
              deletedByModeration: message.deletedByModeration,
            },
          ],
        };
      } );
    };

    const handleMessagesMarkedAsRead = ( data: MessageIdsSocketEvent ) => {
      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) =>
            data.messageIds.includes( message.id )
              ? { ...message, read: true }
              : message,
          );
        } );
        setInputHeight( 0 );
        return updatedChats;
      } );
    };

    const handleChatMessageEdited = ( update: ChatMessageEditedSocketEvent ) => {
      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) =>
            message.id === update.messageId
              ? {
                ...message,
                message: update.message,
                previousMessage: update.previousMessage,
                editedAt: update.editedAt,
              }
              : message,
          );
        } );
        return updatedChats;
      } );
    };

    const handleDJUpdated = ( updatedDJ: DJUpdatedSocketEvent ) => {
      if ( ! ( 'id' in updatedDJ ) ) {return;}

      const currentDJRoleChanged =
        updatedDJ.id === dj?.id
        && Boolean( updatedDJ.isModerator ) !== Boolean( dj.isModerator );

      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) => ( {
            ...message,
            dj: message.dj?.id === updatedDJ.id ? updatedDJ : message.dj,
            receiveDJ:
              message.receiveDJ?.id === updatedDJ.id
                ? updatedDJ
                : message.receiveDJ,
          } ) );
        } );
        return updatedChats;
      } );

      if ( currentDJRoleChanged ) {
        void messageActions.getAllMessagesForThisDJ( token ).then( ( response ) => {
          if ( response?.status === 200 ) {
            setChats( mapMessagesToChats( response.data ) );
          }
        } );
      }
    };

    const handleChatMessageDeleted = async (
      deletion: ChatMessageDeletedSocketEvent,
    ) => {
      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) => {
            if ( message.id !== deletion.messageId ) {return message;}
            return {
              ...message,
              message: deletion.deletedByModeration
                ? 'Essa mensagem foi apagada pela moderação'
                : 'Essa mensagem foi apagada pelo DJ',
              previousMessage: null,
              deletedAt: deletion.deletedAt,
              deletedByModeration: deletion.deletedByModeration,
              reactions: [],
            };
          } );
        } );
        return updatedChats;
      } );

      if ( dj?.isModerator || dj?.id === ownerDJId ) {
        const response = await messageActions.getAllMessagesForThisDJ( token );
        if ( response?.status !== 200 || !Array.isArray( response.data ) ) {return;}
        const authorizedMessage = response.data.find(
          ( message ) => message.id === deletion.messageId,
        );
        if ( !authorizedMessage ) {return;}

        setChats( ( previousChats ) => {
          const updatedChats: Chats = {};
          Object.keys( previousChats ).forEach( ( chatId ) => {
            updatedChats[chatId] = previousChats[chatId].map( ( message ) =>
              message.id === deletion.messageId
                ? { ...message, ...authorizedMessage }
                : message,
            );
          } );
          return updatedChats;
        } );
      }
    };

    socket.on( 'chat message', handleChatMessage );
    socket.on( 'messages marked as read', handleMessagesMarkedAsRead );
    socket.on( 'chat message edited', handleChatMessageEdited );
    socket.on( 'dj updated', handleDJUpdated );
    socket.on( 'chat message deleted', handleChatMessageDeleted );

    return () => {
      socket.off( 'chat message', handleChatMessage );
      socket.off( 'messages marked as read', handleMessagesMarkedAsRead );
      socket.off( 'chat message edited', handleChatMessageEdited );
      socket.off( 'dj updated', handleDJUpdated );
      socket.off( 'chat message deleted', handleChatMessageDeleted );
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ dj, selectedChat ] );
};

export default useChatMessageEvents;
