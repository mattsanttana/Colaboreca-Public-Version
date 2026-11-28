import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { Chats, Message } from '../../types/chat/Chat';
import type { DJ } from '../../types/djs/DJ';
import type {
  EditMessageResponse,
  ToggleMessageReactionResponse,
} from '../../interfaces/api/Chat';
import useMessage from './useMessage';
import socket from '../socket/socket';

type UseChatActionsOptions = {
  chats: Chats;
  dj: DJ | undefined;
  messageActions: ReturnType<typeof useMessage>;
  selectedChat: string | null;
  selectedDJChat: number | null;
  setChats: Dispatch<SetStateAction<Chats>>;
  setInputHeight: Dispatch<SetStateAction<number>>;
  setMessage: Dispatch<SetStateAction<string>>;
  setMessageError: Dispatch<SetStateAction<string>>;
  setMessageToReply: Dispatch<SetStateAction<Message | null>>;
  setSelectedChat: Dispatch<SetStateAction<string | null>>;
  token: string;
  trackId: string | undefined;
  chatContainerRef: MutableRefObject<HTMLDivElement | null>;
};

const useChatActions = ( {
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
}: UseChatActionsOptions ) => {
  const handleChangeMessageInput = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setMessage( event.target.value );
    setMessageError( '' );

    socket.emit( 'typing', {
      chatId: selectedChat,
      djId: dj?.id,
      trackId,
    } );

    if ( event.target.value === '' ) {
      setInputHeight( 0 );
    }
  };

  const handleSubmitMessage = async (
    targetDJId: string | null,
    content: string,
    reply: Message | null,
    textareaElement: HTMLTextAreaElement,
  ) => {
    setMessageError( '' );
    let response: Awaited<ReturnType<typeof messageActions.sendMessage>>;

    if ( selectedDJChat ) {
      response = await messageActions.sendMessage(
        selectedDJChat,
        content,
        reply,
        token,
      );

      if ( response?.status !== 201 ) {
        setMessageError(
          response?.status === 403
            ? 'Você está temporariamente impedido de enviar mensagens.'
            : 'Não foi possível enviar a mensagem.',
        );
        return;
      }
      setSelectedChat( String( response.data.chatId ) );
    } else if ( targetDJId === 'general' ) {
      response = await messageActions.sendMessage(
        null,
        content,
        reply,
        token,
      );
    } else {
      if ( !dj ) {return;}

      response = await messageActions.sendMessage(
        dj.id,
        content,
        reply,
        token,
      );
    }

    if ( response?.status !== 201 ) {
      setMessageError(
        response?.status === 403
          ? 'Você está temporariamente impedido de enviar mensagens.'
          : 'Não foi possível enviar a mensagem.',
      );
      return;
    }

    setMessage( '' );
    setMessageToReply( null );
    textareaElement.style.height = 'auto';

    if ( chatContainerRef.current ) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  };

  const handleMarkAsRead = async ( chatId: string ) => {
    const messages = chats[chatId] || [];
    const ownMessageIds = new Set(
      messages
        .filter( ( message ) => message.djId === dj?.id )
        .map( ( { id } ) => id ),
    );
    const unreadMessages =
      chatId === 'general'
        ? messages.filter(
          ( message ) =>
            !message.read
            && message.djId !== dj?.id
            && message.isReply
            && message.replyTo !== null
            && ownMessageIds.has( message.replyTo ),
        )
        : messages.filter(
          ( message ) =>
            !message.read
            && message.djId !== dj?.id
            && message.receiveDJId === dj?.id,
        );
    const unreadMessageIds = unreadMessages.map( ( { id } ) => id );
    const unreadReactionMessageIds =
      chatId === 'general'
        ? []
        : messages
          .filter(
            ( message ) =>
              message.djId === dj?.id
              && ( message.reactions || [] ).some(
                ( reaction ) => reaction.djId !== dj?.id && !reaction.read,
              ),
          )
          .map( ( { id } ) => id );

    let readMessageIds: number[] = [];
    if ( unreadMessageIds.length > 0 ) {
      const response = await messageActions.markMessagesAsRead(
        unreadMessageIds,
        token,
      );
      if ( response?.status !== 200 ) {
        console.error( 'Could not mark chat messages as read:', response?.data );
      } else {
        readMessageIds = unreadMessageIds;
      }
    }

    let readReactionMessageIds: number[] = [];
    if ( unreadReactionMessageIds.length > 0 ) {
      const response = await messageActions.markMessageReactionsAsRead(
        unreadReactionMessageIds,
        token,
      );
      if ( response?.status !== 200 ) {
        console.error( 'Could not mark message reactions as read:', response?.data );
      } else {
        readReactionMessageIds = unreadReactionMessageIds;
      }
    }

    setChats( ( previousChats ) => ( {
      ...previousChats,
      [chatId]: ( previousChats[chatId] || [] ).map( ( chatMessage ) => ( {
        ...chatMessage,
        read: readMessageIds.includes( chatMessage.id )
          ? true
          : chatMessage.read,
        reactions: chatMessage.reactions?.map( ( reaction ) =>
          readReactionMessageIds.includes( chatMessage.id )
            ? { ...reaction, read: true }
            : reaction,
        ),
      } ) ),
    } ) );
  };

  const handleReply = ( targetMessage: Message ) => {
    setMessageToReply( targetMessage );
  };

  const handleToggleReaction = async ( messageId: number, emoji: string ) => {
    if ( !dj ) {return;}

    const response = await messageActions.toggleMessageReaction(
      messageId,
      emoji,
      token,
    );

    if ( !response || response.status !== 200 ) {
      console.error( 'Could not update message reaction:', response?.data );
      return;
    }

    const { active, djId, createdAt } =
      response.data as ToggleMessageReactionResponse;

    setChats( ( previousChats ) => {
      const updatedChats = { ...previousChats };
      Object.keys( updatedChats ).forEach( ( chatId ) => {
        updatedChats[chatId] = updatedChats[chatId].map( ( chatMessage ) => {
          if ( chatMessage.id !== messageId ) {return chatMessage;}

          const reactions = chatMessage.reactions || [];
          const hasReaction = reactions.some(
            ( reaction ) => reaction.djId === djId && reaction.emoji === emoji,
          );
          return {
            ...chatMessage,
            reactions: active
              ? hasReaction
                ? reactions
                : [
                  ...reactions,
                  {
                    djId,
                    emoji,
                    createdAt: createdAt || new Date(),
                    read: false,
                  },
                ]
              : reactions.filter(
                ( reaction ) =>
                  reaction.djId !== djId || reaction.emoji !== emoji,
              ),
          };
        } );
      } );
      return updatedChats;
    } );
  };

  const handleEditMessage = async ( messageId: number, content: string ) => {
    const response = await messageActions.editMessage( messageId, content, token );
    if ( response?.status !== 200 ) {
      console.error( 'Could not edit message:', response?.data );
      return false;
    }

    const update = response.data as EditMessageResponse;
    setChats( ( previousChats ) => {
      const updatedChats = { ...previousChats };
      Object.keys( updatedChats ).forEach( ( chatId ) => {
        updatedChats[chatId] = updatedChats[chatId].map( ( chatMessage ) =>
          chatMessage.id === messageId
            ? {
              ...chatMessage,
              message: update.message,
              previousMessage: update.previousMessage,
              editedAt: update.editedAt,
            }
            : chatMessage,
        );
      } );
      return updatedChats;
    } );
    return true;
  };

  const handleDeleteMessage = async ( messageId: number ) => {
    const response = await messageActions.deleteMessage( messageId, token );
    if ( response?.status !== 200 ) {
      console.error( 'Could not delete message:', response?.data );
      return false;
    }
    return true;
  };

  const handleSetModerator = async ( djId: number, enabled: boolean ) => {
    const response = await messageActions.setModerator( djId, enabled, token );
    if ( response?.status !== 200 ) {
      console.error( 'Could not update moderator role:', response?.data );
      return false;
    }
    return true;
  };

  const handleTimeoutDJ = async (
    djId: number,
    type: 'chat' | 'queue',
    durationMs: number,
  ) => {
    const response = await messageActions.timeoutDJ(
      djId,
      type,
      durationMs,
      token,
    );
    if ( response?.status !== 200 ) {
      console.error( 'Could not apply timeout:', response?.data );
      return false;
    }
    return true;
  };

  const handleRemoveTimeoutDJ = async (
    djId: number,
    type: 'chat' | 'queue',
  ) => {
    const response = await messageActions.removeTimeoutDJ( djId, type, token );
    if ( response?.status !== 200 ) {
      console.error( 'Could not remove DJ timeout:', response?.data );
      return false;
    }
    return true;
  };

  return {
    handleChangeMessageInput,
    handleSubmitMessage,
    handleMarkAsRead,
    handleReply,
    handleToggleReaction,
    handleEditMessage,
    handleDeleteMessage,
    handleSetModerator,
    handleTimeoutDJ,
    handleRemoveTimeoutDJ,
  };
};

export default useChatActions;
