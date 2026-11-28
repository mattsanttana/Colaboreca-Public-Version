import { useEffect } from 'react';
import type { Chats, MessageReaction } from '../../types/chat/Chat';
import type { ChatSocketBaseOptions } from './chatSocketTypes';
import type {
  MessageIdsSocketEvent,
  MessageReactionUpdatedSocketEvent,
} from '../../interfaces/socket/Chat';
import socket from '../socket/socket';

const useChatReactionEvents = ( {
  token,
  dj,
  selectedChat,
  chatsRef,
  setChats,
  messageActions,
}: ChatSocketBaseOptions & { selectedChat: string | null } ) => {
  useEffect( () => {
    const handleReactionsMarkedAsRead = ( data: MessageIdsSocketEvent ) => {
      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) =>
            data.messageIds.includes( message.id )
              ? {
                ...message,
                reactions: message.reactions?.map( ( reaction ) => ( {
                  ...reaction,
                  read: true,
                } ) ),
              }
              : message,
          );
        } );
        return updatedChats;
      } );
    };

    const handleMessageReactionUpdated = (
      reactionUpdate: MessageReactionUpdatedSocketEvent,
    ) => {
      const reactionMessage = Object.values( chatsRef.current )
        .flat()
        .find( ( message ) => message.id === reactionUpdate.messageId );
      const reactionChatId = Object.keys( chatsRef.current ).find( ( chatId ) =>
        chatsRef.current[chatId].some(
          ( message ) => message.id === reactionUpdate.messageId,
        ),
      );
      const shouldMarkReactionRead =
        reactionUpdate.active
        && reactionUpdate.djId !== dj?.id
        && reactionMessage?.djId === dj?.id
        && reactionChatId !== 'general'
        && reactionChatId === selectedChat;

      if ( shouldMarkReactionRead ) {
        void messageActions
          .markMessageReactionsAsRead( [ reactionUpdate.messageId ], token )
          .then( ( response ) => {
            if ( response?.status !== 200 ) {
              console.error( 'Could not mark message reactions as read:', response?.data );
            } else {
              setChats( ( previousChats ) => {
                const updatedChats: Chats = {};
                Object.keys( previousChats ).forEach( ( chatId ) => {
                  updatedChats[chatId] = previousChats[chatId].map( ( message ) =>
                    message.id === reactionUpdate.messageId
                      ? {
                        ...message,
                        reactions: message.reactions?.map( ( reaction ) => ( {
                          ...reaction,
                          read: true,
                        } ) ),
                      }
                      : message,
                  );
                } );
                return updatedChats;
              } );
            }
          } );
      }

      setChats( ( previousChats ) => {
        const updatedChats: Chats = {};
        Object.keys( previousChats ).forEach( ( chatId ) => {
          updatedChats[chatId] = previousChats[chatId].map( ( message ) => {
            if ( message.id !== reactionUpdate.messageId ) {return message;}

            const reactions = message.reactions || [];
            const alreadyApplied = reactions.some(
              ( reaction ) =>
                reaction.djId === reactionUpdate.djId
                && reaction.emoji === reactionUpdate.emoji,
            );
            const addedReaction: MessageReaction = {
              djId: reactionUpdate.djId,
              emoji: reactionUpdate.emoji,
              createdAt: reactionUpdate.createdAt || new Date(),
              read: false,
            };
            return {
              ...message,
              reactions: reactionUpdate.active
                ? alreadyApplied
                  ? reactions
                  : [ ...reactions, addedReaction ]
                : reactions.filter(
                  ( reaction ) =>
                    reaction.djId !== reactionUpdate.djId
                    || reaction.emoji !== reactionUpdate.emoji,
                ),
            };
          } );
        } );
        return updatedChats;
      } );
    };

    socket.on( 'message reactions marked as read', handleReactionsMarkedAsRead );
    socket.on( 'message reaction updated', handleMessageReactionUpdated );

    return () => {
      socket.off( 'message reactions marked as read', handleReactionsMarkedAsRead );
      socket.off( 'message reaction updated', handleMessageReactionUpdated );
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ dj, selectedChat ] );
};

export default useChatReactionEvents;
