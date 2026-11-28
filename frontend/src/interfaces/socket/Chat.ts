import type { DJ } from '../../types/djs/DJ';

export interface MessageIdsSocketEvent {
  messageIds: number[];
}

export interface MessageReactionUpdatedSocketEvent {
  messageId: number;
  emoji: string;
  djId: number;
  active: boolean;
  createdAt?: string | Date | null;
}

export interface ChatMessageEditedSocketEvent {
  messageId: number;
  message: string;
  previousMessage: string;
  editedAt: string;
}

export interface ChatMessageDeletedSocketEvent {
  messageId: number;
  deletedAt: string;
  deletedByModeration: boolean;
}

export interface DJTypingSocketEvent {
  chatId: string | null;
  djId?: number;
  trackId?: string;
  dj: DJ;
}
