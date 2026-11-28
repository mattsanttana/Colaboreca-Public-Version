import { useEffect, useRef, useState } from 'react';
import type { DJTypingSocketEvent } from '../../interfaces/socket/Chat';
import type { TypingStatus } from './chatSocketTypes';
import socket from '../socket/socket';

const useChatTypingEvents = () => {
  const [ djTyping, setDJTyping ] = useState<TypingStatus>( {} );
  const typingTimeoutRef = useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >( {} );

  useEffect( () => {
    const handleDJTyping = ( data: DJTypingSocketEvent ) => {
      const chatId = String( data.chatId );
      setDJTyping( ( previousTyping ) => ( {
        ...previousTyping,
        [chatId]: {
          isTyping: true,
          typingDJ: data.dj,
        },
      } ) );

      if ( typingTimeoutRef.current[chatId] ) {
        clearTimeout( typingTimeoutRef.current[chatId] );
      }

      typingTimeoutRef.current[chatId] = setTimeout( () => {
        setDJTyping( ( previousTyping ) => ( {
          ...previousTyping,
          [chatId]: {
            isTyping: false,
            typingDJ: null,
          },
        } ) );
        delete typingTimeoutRef.current[chatId];
      }, 1000 );
    };

    socket.on( 'dj typing', handleDJTyping );

    return () => {
      socket.off( 'dj typing', handleDJTyping );
      Object.values( typingTimeoutRef.current ).forEach( clearTimeout );
      typingTimeoutRef.current = {};
    };
  }, [] );

  return { djTyping, typingTimeoutRef };
};

export default useChatTypingEvents;
