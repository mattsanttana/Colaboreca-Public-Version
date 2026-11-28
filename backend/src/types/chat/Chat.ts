import type { IMessage } from '../../interfaces/messages/IMessage';

export interface SendMessageData {
  djId: number;
  message: string;
  messageToReply: IMessage | null;
}

export interface CreateMessageData {
  chatId: number | null;
  trackId: number;
  djId: number;
  receiveDJId: number | null;
  message: string;
  createdAt: Date;
  isReply?: boolean;
  replyTo?: number | null;
}

export interface MessageReactionData {
  messageId: number;
  emoji: string;
}

export interface MessageIdsData {
  messageIds: Array<number | string>;
}

export interface ReactionMessageIdsData {
  messageIds: Array<number | string>;
}
