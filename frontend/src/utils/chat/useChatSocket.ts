import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { Chats } from '../../types/chat/Chat';
import type { DJ } from '../../types/djs/DJ';
import useMessage from './useMessage';
import useChatMessageEvents from './useChatMessageEvents';
import useChatReactionEvents from './useChatReactionEvents';
import useChatTypingEvents from './useChatTypingEvents';
import { getUnreadMessages, mapMessagesToChats } from './chatSocketHelpers';
import type { UnreadMessages } from './chatSocketTypes';

type UseChatSocketOptions = {
  token: string;
  dj: DJ | undefined;
  ownerDJId: number | null;
  selectedChat: string | null;
  chats: Chats;
  setChats: Dispatch<SetStateAction<Chats>>;
  messageActions: ReturnType<typeof useMessage>;
  setInputHeight: Dispatch<SetStateAction<number>>;
};

const useChatSocket = ( {
  token,
  dj,
  ownerDJId,
  selectedChat,
  chats,
  setChats,
  messageActions,
  setInputHeight,
}: UseChatSocketOptions ) => {
  const [ unreadMessages, setUnreadMessages ] = useState<UnreadMessages>( {} );
  const [ messagesLoaded, setMessagesLoaded ] = useState( false );
  const chatsRef = useRef( chats );
  chatsRef.current = chats;
  const { djTyping, typingTimeoutRef } = useChatTypingEvents();

  useEffect( () => {
    const fetchMessages = async () => {
      try {
        const djMessages = await messageActions.getAllMessagesForThisDJ( token );

        if ( djMessages?.status === 200 ) {
          setChats( mapMessagesToChats( djMessages.data ) );
          setMessagesLoaded( true );
        }
      } catch ( error ) {
        console.error( 'Error fetching messages:', error );
      }
    };

    void fetchMessages();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [] );

  useEffect( () => {
    if ( !messagesLoaded ) {return;}
    setUnreadMessages( getUnreadMessages( chats, dj?.id ) );
  }, [ chats, messagesLoaded, dj?.id ] );

  const sharedOptions = {
    token,
    dj,
    ownerDJId,
    chatsRef,
    setChats,
    messageActions,
  };

  useChatMessageEvents( {
    ...sharedOptions,
    selectedChat,
    setUnreadMessages,
    setInputHeight,
  } );
  useChatReactionEvents( { ...sharedOptions, selectedChat } );

  return { unreadMessages, djTyping, setUnreadMessages, typingTimeoutRef };
};

export default useChatSocket;
