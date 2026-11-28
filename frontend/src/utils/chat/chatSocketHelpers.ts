import type { Chats, Message } from '../../types/chat/Chat';
import type { UnreadMessages } from './chatSocketTypes';

export const mapMessagesToChats = ( messages: Message[] ): Chats =>
  messages.reduce( ( acc: Chats, message: Message ) => {
    const chatId = message.chatId || 'general';
    acc[chatId] = [
      ...( acc[chatId] || [] ),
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
        createdAt: new Date( message.createdAt ),
        read: message.read,
        isReply: message.isReply,
        replyTo: message.replyTo,
        reactions: message.reactions || [],
        deletedAt: message.deletedAt,
        deletedByDJId: message.deletedByDJId,
        deletedByModeration: message.deletedByModeration,
      },
    ];
    return acc;
  }, {} );

export const getUnreadMessages = (
  chats: Chats,
  currentDJId: number | undefined,
): UnreadMessages =>
  Object.keys( chats ).reduce( ( acc, chatId ) => {
    const messages = chats[chatId];
    let unreadCount = 0;
    if ( chatId === 'general' ) {
      const ownMessageIds = new Set(
        messages
          .filter( ( message ) => message.djId === currentDJId )
          .map( ( { id } ) => id ),
      );
      unreadCount = messages.filter(
        ( message ) =>
          !message.read
          && message.djId !== currentDJId
          && message.isReply
          && message.replyTo !== null
          && ownMessageIds.has( message.replyTo ),
      ).length;
    } else {
      unreadCount = messages.reduce( ( count, message ) => {
        const unreadIncoming =
          !message.read && message.receiveDJId === currentDJId;
        const unreadReactions =
          message.djId === currentDJId
            ? ( message.reactions || [] ).filter(
              ( reaction ) =>
                reaction.djId !== currentDJId && !reaction.read,
            ).length
            : 0;
        return count + Number( unreadIncoming ) + unreadReactions;
      }, 0 );
    }

    if ( unreadCount > 0 ) {
      acc[chatId] = unreadCount;
    }
    return acc;
  }, {} as UnreadMessages );
