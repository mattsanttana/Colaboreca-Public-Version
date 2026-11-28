import type { ChatMessageListProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageList.css';
import React from 'react';
import { Message } from '../../types/chat/Chat';
import ChatMessageHistoryDialog from './ChatMessageHistoryDialog';
import ChatMessageItem from './ChatMessageItem';

const ChatMessageList: React.FC<ChatMessageListProps> = ( {
  selectedChat,
  djs,
  chats,
  chatContainerRef,
  messageToReply,
  inputHeight,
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
} ) => {
  const [ openReactionPickerMessageId, setOpenReactionPickerMessageId ] =
    React.useState<number | null>( null );
  const [ openActionMenuMessageId, setOpenActionMenuMessageId ] =
    React.useState<number | null>( null );
  const [ messageHistory, setMessageHistory ] = React.useState<Message | null>( null );
  const messages = selectedChat ? chats[selectedChat] || [] : [];

  return (
    <div
      ref={ chatContainerRef }
      className='chat-container chat-chat-container'
      style={ {
        paddingBottom: messageToReply
          ? `${inputHeight + 60}px`
          : `${inputHeight}px`,
      } }
    >
      <div className='messages'>
        { selectedChat &&
          messages.map( ( message, index ) => (
            <ChatMessageItem
              key={ message.id }
              message={ message }
              messages={ messages }
              index={ index }
              messageCount={ messages.length }
              selectedChat={ selectedChat }
              djs={ djs }
              isFirstMessageInSeries={ isFirstMessageInSeries }
              getDJMessageById={ getDJMessageById }
              messageRefs={ messageRefs }
              hoveredMessageId={ hoveredMessageId }
              setHoveredMessageId={ setHoveredMessageId }
              scrollToMessage={ scrollToMessage }
              truncateText={ truncateText }
              handleReply={ handleReply }
              handleToggleReaction={ handleToggleReaction }
              handleEditMessage={ handleEditMessage }
              handleDeleteMessage={ handleDeleteMessage }
              handleSetModerator={ handleSetModerator }
              handleTimeoutDJ={ handleTimeoutDJ }
              handleRemoveTimeoutDJ={ handleRemoveTimeoutDJ }
              dj={ dj }
              ownerDJId={ ownerDJId }
              isReactionPickerOpen={ openReactionPickerMessageId === message.id }
              isActionMenuOpen={ openActionMenuMessageId === message.id }
              onOpenMessageHistory={ setMessageHistory }
              onReactionPickerOpenChange={ ( messageId, isOpen ) =>
                setOpenReactionPickerMessageId( ( currentId ) =>
                  isOpen
                    ? messageId
                    : currentId === messageId
                      ? null
                      : currentId,
                )
              }
              onActionMenuOpenChange={ ( messageId, isOpen ) =>
                setOpenActionMenuMessageId( ( currentId ) =>
                  isOpen
                    ? messageId
                    : currentId === messageId
                      ? null
                      : currentId,
                )
              }
            />
          ) ) }
        { messageHistory && (
          <ChatMessageHistoryDialog
            message={ messageHistory }
            onClose={ () => setMessageHistory( null ) }
          />
        ) }
      </div>
    </div>
  );
};

export default ChatMessageList;
