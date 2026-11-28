import { useCallback, useMemo } from 'react';
import type { Chats, Message } from '../../types/chat/Chat';
import type { DJ } from '../../types/djs/DJ';

type UseChatDirectoryOptions = {
  chats: Chats;
  dj: DJ | undefined;
  djs: DJ[];
  search: string;
  selectedDJChat: number | null;
};

const useChatDirectory = ( {
  chats,
  dj,
  djs,
  search,
  selectedDJChat,
}: UseChatDirectoryOptions ) => {
  const filteredDJs = useMemo(
    () => djs.filter(
      ( djItem ) =>
        djItem.id !== dj?.id
        && djItem.djName.toLowerCase().includes( search.toLowerCase() ),
    ),
    [ djs, dj, search ],
  );

  const getChatDJ = useCallback(
    ( message: Message ) =>
      message.dj?.id === dj?.id ? message.receiveDJ : message.dj,
    [ dj?.id ],
  );

  const existingChatDJIds = useMemo(
    () =>
      Object.keys( chats ).reduce( ( acc, chatId ) => {
        if ( chatId === 'general' ) {return acc;}

        const chat = chats[chatId];
        const lastMessage = chat[chat.length - 1];
        const otherDJId = lastMessage ? getChatDJ( lastMessage )?.id : undefined;
        acc.add( String( otherDJId ) );
        return acc;
      }, new Set<string>() ),
    [ chats, getChatDJ ],
  );

  const availableDJs = useMemo(
    () => filteredDJs.filter(
      ( djItem ) => !existingChatDJIds.has( String( djItem.id ) ),
    ),
    [ filteredDJs, existingChatDJIds ],
  );

  const selectedDJ = useMemo(
    () => djs.find( ( djItem ) => djItem.id === selectedDJChat ),
    [ djs, selectedDJChat ],
  );

  const getDJMessageById = useCallback(
    ( messageId: number ) => {
      for ( const chatId in chats ) {
        const message = chats[chatId].find( ( item ) => item.id === messageId );
        if ( message ) {return message;}
      }
      return null;
    },
    [ chats ],
  );

  const getChatActivity = useCallback(
    ( messages: Message[] ) => {
      const lastMessage = messages[messages.length - 1];
      let latestReaction: { createdAt: number; djName: string } | null = null;

      for ( const message of messages ) {
        if ( message.djId !== dj?.id ) {continue;}
        for ( const reaction of message.reactions || [] ) {
          if ( reaction.djId === dj?.id || !reaction.createdAt ) {continue;}
          const createdAt = new Date( reaction.createdAt ).getTime();
          if ( !Number.isFinite( createdAt ) ) {continue;}
          if ( !latestReaction || createdAt > latestReaction.createdAt ) {
            latestReaction = {
              createdAt,
              djName:
                djs.find( ( candidate ) => candidate.id === reaction.djId )?.djName
                || 'Alguém',
            };
          }
        }
      }

      const lastMessageTime = lastMessage
        ? new Date( lastMessage.createdAt ).getTime()
        : 0;
      if ( latestReaction && latestReaction.createdAt > lastMessageTime ) {
        return {
          timestamp: latestReaction.createdAt,
          preview: `${latestReaction.djName} reagiu a sua mensagem`,
          kind: 'reaction' as const,
        };
      }

      return {
        timestamp: lastMessageTime,
        preview: lastMessage?.message || '',
        kind: 'message' as const,
      };
    },
    [ dj?.id, djs ],
  );

  const sortedChatIds = useMemo(
    () =>
      Object.keys( chats )
        .filter( ( chatId ) => chatId !== 'general' )
        .sort(
          ( firstChatId, secondChatId ) =>
            getChatActivity( chats[secondChatId] ).timestamp
            - getChatActivity( chats[firstChatId] ).timestamp,
        ),
    [ chats, getChatActivity ],
  );

  const lastGeneralMessage = useMemo( () => {
    const generalMessages = chats.general || [];
    const message = generalMessages[generalMessages.length - 1];
    const activity = getChatActivity( generalMessages );
    const authorName =
      message?.djId === dj?.id ? 'Você' : message?.dj?.djName || '';

    return {
      djId: message?.djId || '',
      message: message || '',
      preview:
        activity.kind === 'reaction'
          ? activity.preview
          : `${authorName}${activity.preview ? `: ${activity.preview}` : ''}`,
    };
  }, [ chats, dj?.id, getChatActivity ] );

  return {
    filteredDJs,
    existingChatDJIds,
    availableDJs,
    getChatDJ,
    selectedDJ,
    getDJMessageById,
    getChatActivity,
    sortedChatIds,
    lastGeneralMessage,
  };
};

export default useChatDirectory;
