import type React from 'react';
import type { Message } from '../chat/Chat';
import type { DJ } from '../djs/DJ';
import type useFetchChatData from '../../utils/chat/useFetchChatData';

type ChatData = ReturnType<typeof useFetchChatData>;

export type ChatProps = {
  token: string;
};

export type ChatConversationProps = Pick<
  ChatData,
  | 'selectedChat'
  | 'selectedDJChat'
  | 'setSelectedChat'
  | 'setSelectedDJChat'
  | 'djs'
  | 'chats'
  | 'djTyping'
  | 'selectedDJ'
  | 'getChatDJ'
  | 'chatContainerRef'
  | 'inputHeight'
  | 'messageToReply'
  | 'scrollToMessage'
  | 'truncateText'
  | 'setMessageToReply'
  | 'message'
  | 'messageError'
  | 'setMessage'
  | 'handleChangeMessageInput'
  | 'setInputHeight'
  | 'handleSubmitMessage'
  | 'isFirstMessageInSeries'
  | 'getDJMessageById'
  | 'messageRefs'
  | 'hoveredMessageId'
  | 'setHoveredMessageId'
  | 'handleReply'
  | 'handleToggleReaction'
  | 'handleEditMessage'
  | 'handleDeleteMessage'
  | 'handleSetModerator'
  | 'handleTimeoutDJ'
  | 'handleRemoveTimeoutDJ'
> & {
  trackName: string;
  trackId: string | undefined;
  dj: DJ | undefined;
  ownerDJId: number | null;
};

export type ChatConversationHeaderProps = Pick<
  ChatData,
  | 'selectedChat'
  | 'selectedDJChat'
  | 'setSelectedChat'
  | 'setSelectedDJChat'
  | 'chats'
  | 'djTyping'
  | 'selectedDJ'
  | 'getChatDJ'
> & {
  trackName: string;
  trackId: string | undefined;
};

export type ChatEmojiPickerProps = Pick<
  ChatData,
  'message' | 'setMessage' | 'setInputHeight'
> & {
  inputRef: React.RefObject<HTMLTextAreaElement>;
};

export type ChatListProps = Pick<
  ChatData,
  | 'search'
  | 'handleChange'
  | 'handleFocus'
  | 'showSuggestions'
  | 'setShowSuggestions'
  | 'availableDJs'
  | 'handleStartChat'
  | 'selectedChat'
  | 'selectedDJChat'
  | 'sortedChatIds'
  | 'chats'
  | 'djTyping'
  | 'lastGeneralMessage'
  | 'truncateText'
  | 'handleSelectChat'
  | 'getChatDJ'
  | 'getChatActivity'
  | 'unreadMessages'
> & {
  trackName: string;
  logo: string;
};

export type ChatMessageActionsProps = {
  message: Message;
  currentDJId: number | undefined;
  ownerDJId: number | null;
  isModerator: boolean;
  isGeneralChat: boolean;
  isHovered: boolean;
  isEmojiPickerOpen: boolean;
  onMenuOpenChange: ( isOpen: boolean ) => void;
  onReply: ( message: Message ) => void;
  onEdit: ( messageId: number, content: string ) => Promise<boolean>;
  onDelete: ( messageId: number ) => Promise<boolean>;
  onSetModerator: ( djId: number, enabled: boolean ) => Promise<boolean>;
  onTimeoutDJ: (
    djId: number,
    type: 'chat' | 'queue',
    durationMs: number
  ) => Promise<boolean>;
  onRemoveTimeoutDJ: ( djId: number, type: 'chat' | 'queue' ) => Promise<boolean>;
};

export type ChatMessageComposerProps = Pick<
  ChatData,
  | 'selectedChat'
  | 'messageToReply'
  | 'scrollToMessage'
  | 'truncateText'
  | 'setMessageToReply'
  | 'message'
  | 'messageError'
  | 'setMessage'
  | 'handleChangeMessageInput'
  | 'setInputHeight'
  | 'handleSubmitMessage'
> & {
  dj: DJ | undefined;
};

export type ChatMessageEditDialogProps = {
  draft: string;
  error: string;
  isSaving: boolean;
  onCancel: () => void;
  onDraftChange: ( draft: string ) => void;
  onSave: () => void;
};

export type ChatMessageHistoryDialogProps = {
  message: Message;
  onClose: () => void;
};

export type ChatMessageItemProps = Pick<
  ChatData,
  | 'selectedChat'
  | 'djs'
  | 'isFirstMessageInSeries'
  | 'getDJMessageById'
  | 'messageRefs'
  | 'hoveredMessageId'
  | 'setHoveredMessageId'
  | 'scrollToMessage'
  | 'truncateText'
  | 'handleReply'
  | 'handleToggleReaction'
  | 'handleEditMessage'
  | 'handleDeleteMessage'
  | 'handleSetModerator'
  | 'handleTimeoutDJ'
  | 'handleRemoveTimeoutDJ'
> & {
  message: Message;
  messages: Message[];
  index: number;
  messageCount: number;
  dj: DJ | undefined;
  ownerDJId: number | null;
  isReactionPickerOpen: boolean;
  isActionMenuOpen: boolean;
  onOpenMessageHistory: ( message: Message ) => void;
  onReactionPickerOpenChange: ( messageId: number, isOpen: boolean ) => void;
  onActionMenuOpenChange: ( messageId: number, isOpen: boolean ) => void;
};

export type ChatMessageListProps = Pick<
  ChatData,
  | 'selectedChat'
  | 'djs'
  | 'chats'
  | 'chatContainerRef'
  | 'messageToReply'
  | 'inputHeight'
  | 'isFirstMessageInSeries'
  | 'getDJMessageById'
  | 'messageRefs'
  | 'hoveredMessageId'
  | 'setHoveredMessageId'
  | 'scrollToMessage'
  | 'truncateText'
  | 'handleReply'
  | 'handleToggleReaction'
  | 'handleEditMessage'
  | 'handleDeleteMessage'
  | 'handleSetModerator'
  | 'handleTimeoutDJ'
  | 'handleRemoveTimeoutDJ'
> & {
  dj: DJ | undefined;
  ownerDJId: number | null;
};

export type ChatMessageReactionsProps = {
  message: Message;
  djs: DJ[];
  currentDJId: number | undefined;
  onToggleReaction: ( messageId: number, emoji: string ) => void;
  onPickerOpenChange: ( isOpen: boolean ) => void;
  isHovered: boolean;
  isActionMenuOpen: boolean;
  isSentByCurrentDJ: boolean;
};

export type ChatMessageTimeoutMenuProps = {
  type: 'chat' | 'queue';
  customMinutes: string;
  onCustomMinutesChange: ( minutes: string ) => void;
  onApply: ( minutes: number ) => void;
};

export type ReactionByDJ = {
  djId: number;
  emojis: string[];
  dj: DJ | undefined;
};

export type ChatReactionDetailsDialogProps = {
  currentDJId: number | undefined;
  message: Message;
  reactionsByDJ: ReactionByDJ[];
  onClose: () => void;
  onToggleReaction: ( messageId: number, emoji: string ) => void;
};

export type ChatReactionPickerProps = {
  message: Message;
  currentDJId: number | undefined;
  mode: 'closed' | 'quick' | 'full';
  isHovered: boolean;
  isActionMenuOpen: boolean;
  isSentByCurrentDJ: boolean;
  controlRef: React.RefObject<HTMLDivElement>;
  onModeChange: React.Dispatch<
    React.SetStateAction<'closed' | 'quick' | 'full'>
  >;
  onToggleReaction: ( messageId: number, emoji: string ) => void;
};
