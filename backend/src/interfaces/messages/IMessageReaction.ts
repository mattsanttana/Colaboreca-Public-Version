import type { Identifiable } from '../../types/shared/Common';

export interface IMessageReaction extends Identifiable {
  messageId: number;
  djId: number;
  emoji: string;
  createdAt: Date;
  read: boolean;
}
