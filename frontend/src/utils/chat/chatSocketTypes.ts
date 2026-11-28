import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { Chats } from '../../types/chat/Chat';
import type { DJ } from '../../types/djs/DJ';
import type useMessage from './useMessage';

export type TypingStatus = Record<
  string,
  { isTyping: boolean; typingDJ: DJ | null }
>;

export type UnreadMessages = Record<string, number>;

export type ChatSocketBaseOptions = {
  token: string;
  dj: DJ | undefined;
  ownerDJId: number | null;
  chatsRef: MutableRefObject<Chats>;
  setChats: Dispatch<SetStateAction<Chats>>;
  messageActions: ReturnType<typeof useMessage>;
};
