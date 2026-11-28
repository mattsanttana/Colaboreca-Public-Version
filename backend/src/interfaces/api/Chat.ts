import type { IMessage } from '../messages/IMessage';

export interface SendMessageRequest {
  djId: number;
  message: string;
  messageToReply: IMessage | null;
}

export interface ToggleMessageReactionRequest {
  messageId: number;
  emoji: string;
}

export interface MessageIdsRequest {
  messageIds: Array<number | string>;
}

export interface ReactionMessageIdsRequest {
  messageIds: Array<number | string>;
}

export interface EditMessageRequest {
  message: string;
}
