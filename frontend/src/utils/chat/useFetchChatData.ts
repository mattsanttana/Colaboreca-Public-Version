import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Chats, Message } from '../../types/chat/Chat';
import type { DJ } from '../../types/djs/DJ';
import useMessage from './useMessage';
import useChatSocket from './useChatSocket';
import useChatActions from './useChatActions';
import useChatDirectory from './useChatDirectory';

const useFetchChatData = (
  token: string,
  dj: DJ | undefined,
  djs: DJ[],
  trackId: string | undefined,
  ownerDJId: number | null,
) => {
  const { djChat } = useParams();
  const [ search, setSearch ] = useState( '' );
  const [ showSuggestions, setShowSuggestions ] = useState( false );
  const [ selectedChat, setSelectedChat ] = useState<string | null>( null );
  const [ selectedDJChat, setSelectedDJChat ] = useState<number | null>( null );
  const [ chats, setChats ] = useState<Chats>( {} );
  const [ message, setMessage ] = useState( '' );
  const [ messageError, setMessageError ] = useState( '' );
  const [ hoveredMessageId, setHoveredMessageId ] = useState<number | null>( null );
  const [ messageToReply, setMessageToReply ] = useState<Message | null>( null );
  const [ inputHeight, setInputHeight ] = useState( 0 );

  const messageActions = useMessage();
  const navigate = useNavigate();
  const messageRefs = useRef<{ [key: number]: HTMLDivElement | null }>( {} );
  const chatContainerRef = useRef<HTMLDivElement>( null );
  const { unreadMessages, djTyping, typingTimeoutRef } = useChatSocket( {
    token,
    dj,
    ownerDJId,
    selectedChat,
    chats,
    setChats,
    messageActions,
    setInputHeight,
  } );

  const chatDirectory = useChatDirectory( {
    chats,
    dj,
    djs,
    search,
    selectedDJChat,
  } );
  const chatActions = useChatActions( {
    chats,
    dj,
    messageActions,
    selectedChat,
    selectedDJChat,
    setChats,
    setInputHeight,
    setMessage,
    setMessageError,
    setMessageToReply,
    setSelectedChat,
    token,
    trackId,
    chatContainerRef,
  } );

  useEffect( () => {
    if ( djChat && !selectedChat ) {
      let chatFound = false;
      for ( const chatId in chats ) {
        if ( chatId === 'general' ) {continue;}
        const chat = chats[chatId];
        for ( const chatMessage of chat ) {
          if (
            Number( chatMessage.djId ) === Number( djChat )
            || Number( chatMessage.receiveDJId ) === Number( djChat )
          ) {
            setSelectedChat( chatId );
            setSelectedDJChat( Number( djChat ) );
            chatFound = true;
            break;
          }
        }
        if ( chatFound ) {break;}
      }
      if ( !chatFound ) {
        setSelectedChat( null );
        setSelectedDJChat( Number( djChat ) );
      }
    }
  }, [ chats, djChat, selectedChat ] );

  const handleFocus = () => {
    setShowSuggestions( true );
  };

  const handleChange = ( event: React.ChangeEvent<HTMLInputElement> ) => {
    setSearch( event.target.value );
  };

  const scrollToMessage = ( messageId: number ) => {
    const messageElement = messageRefs.current[messageId];
    if ( messageElement && chatContainerRef.current ) {
      const containerTop = chatContainerRef.current.getBoundingClientRect().top;
      const elementTop = messageElement.getBoundingClientRect().top;
      const offset =
        elementTop - containerTop + chatContainerRef.current.scrollTop;
      chatContainerRef.current.scrollTop = offset;
      messageElement.classList.add( 'blink' );
      setTimeout( () => {
        messageElement.classList.remove( 'blink' );
      }, 3000 );
    }
  };

  const truncateText = ( text: string, maxLength: number ) => {
    if ( !text ) {return '';}
    return text.length > maxLength
      ? `${text.substring( 0, maxLength )}...`
      : text;
  };

  const isFirstMessageInSeries = ( messages: Message[], index: number ) => {
    if ( index === 0 ) {return true;}
    return messages[index - 1].djId !== messages[index].djId;
  };

  const handleViewProfile = ( djId: string ) => {
    navigate( `/track/profile/${trackId}/${djId}` );
  };

  const handleStartChat = ( djId: number ) => {
    setSelectedChat( null );
    setSelectedDJChat( djId );
  };

  const handleSelectChat = ( chatId: string ) => {
    const messages = chats[chatId] || [];
    const lastMessage = messages[messages.length - 1];

    setSelectedChat( chatId );
    setSelectedDJChat(
      chatId === 'general' || !lastMessage
        ? null
        : chatDirectory.getChatDJ( lastMessage )?.id ?? null,
    );
    void chatActions.handleMarkAsRead( chatId );
  };

  return {
    djs,
    search,
    setSearch,
    showSuggestions,
    setShowSuggestions,
    selectedChat,
    setSelectedChat,
    selectedDJChat,
    setSelectedDJChat,
    chats,
    setChats,
    message,
    setMessage,
    messageError,
    unreadMessages,
    djTyping,
    hoveredMessageId,
    setHoveredMessageId,
    messageToReply,
    setMessageToReply,
    inputHeight,
    setInputHeight,
    messageActions,
    navigate,
    typingTimeoutRef,
    messageRefs,
    chatContainerRef,
    handleFocus,
    handleChange,
    ...chatActions,
    scrollToMessage,
    ...chatDirectory,
    truncateText,
    isFirstMessageInSeries,
    handleViewProfile,
    handleStartChat,
    handleSelectChat,
  };
};

export default useFetchChatData;
