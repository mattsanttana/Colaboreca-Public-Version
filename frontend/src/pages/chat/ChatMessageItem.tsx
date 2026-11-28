import type { ChatMessageItemProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageItem.css';
import '../../styles/chat/ChatMessageReply.css';
import React from 'react';
import { Image } from 'react-bootstrap';
import ChatMessageActions from './ChatMessageActions';
import ChatMessageReactions from './ChatMessageReactions';

const ChatMessageItem: React.FC<ChatMessageItemProps> = ( {
  message,
  messages,
  index,
  messageCount,
  selectedChat,
  djs,
  isFirstMessageInSeries,
  getDJMessageById,
  messageRefs,
  hoveredMessageId,
  setHoveredMessageId,
  scrollToMessage,
  truncateText,
  handleReply,
  handleToggleReaction,
  handleEditMessage,
  handleDeleteMessage,
  handleSetModerator,
  handleTimeoutDJ,
  handleRemoveTimeoutDJ,
  dj,
  ownerDJId,
  isReactionPickerOpen,
  isActionMenuOpen,
  onOpenMessageHistory,
  onReactionPickerOpenChange,
  onActionMenuOpenChange,
} ) => {
  const isSentByCurrentDJ = message.djId === dj?.id;
  const isMessageHovered = hoveredMessageId === message.id;
  const canShowModerationMenu =
    !message.deletedAt &&
    ( isSentByCurrentDJ ||
      ( selectedChat === 'general' &&
        ( dj?.id === ownerDJId || dj?.isModerator ) ) );
  const isFirstInSeries = isFirstMessageInSeries( messages, index );
  const replyMessage = message.isReply
    ? getDJMessageById( message.replyTo )
    : null;

  return (
    <div
      className='message chat-message'
      style={ {
        flexDirection: isSentByCurrentDJ ? 'row-reverse' : 'row',
        alignItems: isSentByCurrentDJ ? 'flex-end' : 'flex-start',
      } }
    >
      { !isSentByCurrentDJ && (
        <div className='chat-wrapper-8'>
          { selectedChat === 'general' && isFirstInSeries && (
            <Image
              className='chat-image-5'
              src={ message.dj?.characterPath || '' }
              alt={ message.dj?.djName || '' }
              roundedCircle
            />
          ) }
        </div>
      ) }
      <div
        className={ `chat-wrapper-9 ${
          isSentByCurrentDJ ? 'chat-wrapper-9-sent' : ''
        } ${
          ( isMessageHovered || isReactionPickerOpen || isActionMenuOpen ) &&
          !message.deletedAt
            ? 'chat-wrapper-9-hovered'
            : ''
        } ${
          ( isMessageHovered || isReactionPickerOpen || isActionMenuOpen ) &&
          canShowModerationMenu
            ? 'chat-wrapper-9-menu-actions'
            : ''
        }` }
        onMouseEnter={ () => setHoveredMessageId( message.id ) }
        onMouseLeave={ () => setHoveredMessageId( null ) }
        style={ {
          alignItems: isSentByCurrentDJ ? 'flex-end' : 'flex-start',
        } }
      >
        <div
          className={ `chat-message-text message-text rank-${
            message.dj?.ranking ?? ''
          } bi bi-chat-dots ${isSentByCurrentDJ ? 'msg-right' : ''}` }
          style={ {
            margin: isFirstInSeries ? '20px 0 0' : '0.3% 0 0',
            marginLeft:
              selectedChat !== 'general' && !isSentByCurrentDJ ? '-50px' : '0',
          } }
        >
          { replyMessage && (
            <div
              className='text-light chat-wrapper-10'
              onClick={ () => scrollToMessage( message.replyTo ) }
            >
              <strong>
                { Number( replyMessage.djId ) === Number( dj?.id )
                  ? 'você'
                  : replyMessage.dj?.djName || '' }
              </strong>
              <p>{ truncateText( replyMessage.message || '', 62 ) }</p>
            </div>
          ) }
          <p
            id='chat-text-3'
            className={ `message-text rank-${message.dj?.ranking ?? ''} ${
              message.deletedAt ? 'chat-message-deleted-text' : ''
            }` }
            ref={ ( element ) => {
              messageRefs.current[message.id] = element;
            } }
          >
            { selectedChat === 'general' && !isSentByCurrentDJ && (
              <>
                <strong>
                  { message.dj?.djName || '' }
                  { message.dj?.ranking === 1
                    ? '🥇'
                    : message.dj?.ranking === 2
                      ? '🥈'
                      : message.dj?.ranking === 3
                        ? '🥉'
                        : '' }
                  { message.dj?.id === ownerDJId && (
                    <small className='chat-role-badge'>DONO</small>
                  ) }
                  { message.dj?.isModerator && (
                    <small className='chat-role-badge'>MOD</small>
                  ) }
                </strong>
                <br />
              </>
            ) }
            { message.message }
          </p>
          { message.deletedAt && (
            <small className='chat-message-deleted-label'>
              { message.deletedByModeration
                ? 'Mensagem apagada pela moderação'
                : 'Mensagem apagada pelo DJ' }
            </small>
          ) }
          { message.editedAt && !message.deletedAt && (
            <button
              type='button'
              className='chat-message-edited-label'
              aria-label='Ver mensagem editada'
              onClick={ () => onOpenMessageHistory( message ) }
            >
              editada
            </button>
          ) }
        </div>
        { !message.deletedAt && (
          <ChatMessageReactions
            message={ message }
            djs={ djs }
            currentDJId={ dj?.id }
            onToggleReaction={ handleToggleReaction }
            onPickerOpenChange={ ( isOpen ) =>
              onReactionPickerOpenChange( message.id, isOpen )
            }
            isHovered={ isMessageHovered }
            isActionMenuOpen={ isActionMenuOpen }
            isSentByCurrentDJ={ isSentByCurrentDJ }
          />
        ) }
        <ChatMessageActions
          message={ message }
          currentDJId={ dj?.id }
          ownerDJId={ ownerDJId }
          isModerator={ Boolean( dj?.isModerator ) }
          isGeneralChat={ selectedChat === 'general' }
          isHovered={ isMessageHovered }
          isEmojiPickerOpen={ isReactionPickerOpen }
          onMenuOpenChange={ ( isOpen ) =>
            onActionMenuOpenChange( message.id, isOpen )
          }
          onReply={ handleReply }
          onEdit={ handleEditMessage }
          onDelete={ handleDeleteMessage }
          onSetModerator={ handleSetModerator }
          onTimeoutDJ={ handleTimeoutDJ }
          onRemoveTimeoutDJ={ handleRemoveTimeoutDJ }
        />
        { isSentByCurrentDJ &&
          message.read &&
          index === messageCount - 1 &&
          selectedChat !== 'general' && <small className='chat-small'>visto</small> }
      </div>
    </div>
  );
};

export default ChatMessageItem;
